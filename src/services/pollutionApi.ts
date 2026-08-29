/**
 * Centralized Pollution & Atmospheric Telemetry Service Layer for EcoNex (Delhi-NCR)
 * 
 * Supported Data Sources:
 * 1. OpenWeather Air Pollution & Current Weather API (Requires OPENWEATHER_API_KEY / VITE_OPENWEATHER_API_KEY)
 * 2. Open-Meteo Air Quality & Meteorology API (Free, zero keys required)
 * 
 * FIELD MAPPING DOCUMENTATION:
 * ========================================================================================
 * API Field                      | EcoNex Internal Field        | Unit / Conversion
 * -------------------------------|------------------------------|--------------------------
 * components.pm2_5               | pollutants.pm25              | µg/m³ (Direct)
 * components.pm10                | pollutants.pm10              | µg/m³ (Direct)
 * components.no2                 | pollutants.no2               | µg/m³ (Direct)
 * components.so2                 | pollutants.so2               | µg/m³ (Direct)
 * components.co / 1000           | pollutants.co                | mg/m³ (Converted from µg)
 * components.o3                  | pollutants.o3                | µg/m³ (Direct)
 * main.temp / temperature_2m     | weather.temp                 | °C (Direct)
 * main.humidity / relative_hum   | weather.humidity             | % (Direct)
 * wind.speed * 3.6 / wind_speed | weather.windSpeed            | km/h (Converted from m/s)
 * wind.deg / wind_direction_10m  | weather.windDirection        | Cardinal String ("N/NW")
 * ========================================================================================
 */

import { LocationData, AQICategory } from '../types';

export interface NormalizedPollutionData {
  locationId: string;
  name: string;
  coordinates: { lat: number; lng: number };
  aqi: number | null;
  category: AQICategory;
  aqiStandard: 'CPCB (Indian National Air Quality Index)';
  pollutants: {
    pm25: number | null; // µg/m³
    pm10: number | null; // µg/m³
    no2: number | null;  // µg/m³
    so2: number | null;  // µg/m³
    co: number | null;   // mg/m³
    o3: number | null;   // µg/m³
  };
  weather: {
    temp: number | null;       // °C
    humidity: number | null;   // %
    windSpeed: number | null;  // km/h
    windDirection: string;
  };
  sourceAttributionStatus: 'Source attribution pending' | 'AI Model Verified';
  timestamp: string;
  lastUpdatedText: string;
  dataSourceLabel: string;
}

/**
 * Calculates Indian CPCB Sub-Index and Final AQI Score
 * Based on Central Pollution Control Board (CPCB), Ministry of Environment, Forest and Climate Change, Govt. of India.
 * Breakpoints (µg/m³):
 * - PM2.5: 0-30 (Good), 31-60 (Satisfactory), 61-90 (Moderate), 91-120 (Poor), 121-250 (Very Poor), 250+ (Severe)
 * - PM10: 0-50 (Good), 51-100 (Satisfactory), 101-250 (Moderate), 251-350 (Poor), 351-430 (Very Poor), 430+ (Severe)
 */
export function calculateIndianCPCB_AQI(pm25: number | null, pm10: number | null): { aqi: number; category: AQICategory } {
  if (pm25 === null && pm10 === null) {
    return { aqi: 0, category: 'Good' };
  }

  const p25 = pm25 ?? 0;
  const p10 = pm10 ?? 0;

  // PM2.5 Sub-index Calculation
  let pm25Sub = 0;
  if (p25 <= 30) pm25Sub = (50 / 30) * p25;
  else if (p25 <= 60) pm25Sub = 50 + ((100 - 51) / (60 - 31)) * (p25 - 30);
  else if (p25 <= 90) pm25Sub = 100 + ((200 - 101) / (90 - 61)) * (p25 - 60);
  else if (p25 <= 120) pm25Sub = 200 + ((300 - 201) / (120 - 91)) * (p25 - 90);
  else if (p25 <= 250) pm25Sub = 300 + ((400 - 301) / (250 - 121)) * (p25 - 120);
  else pm25Sub = 400 + ((500 - 401) / (380 - 251)) * (p25 - 250);

  // PM10 Sub-index Calculation
  let pm10Sub = 0;
  if (p10 <= 50) pm10Sub = (50 / 50) * p10;
  else if (p10 <= 100) pm10Sub = 50 + ((100 - 51) / (100 - 51)) * (p10 - 50);
  else if (p10 <= 250) pm10Sub = 100 + ((200 - 101) / (250 - 101)) * (p10 - 100);
  else if (p10 <= 350) pm10Sub = 200 + ((300 - 201) / (350 - 251)) * (p10 - 250);
  else if (p10 <= 430) pm10Sub = 300 + ((400 - 301) / (430 - 351)) * (p10 - 350);
  else pm10Sub = 400 + ((500 - 401) / (510 - 431)) * (p10 - 430);

  const aqi = Math.max(10, Math.min(500, Math.round(Math.max(pm25Sub, pm10Sub))));

  let category: AQICategory = 'Good';
  if (aqi > 450) category = 'Hazardous';
  else if (aqi > 400) category = 'Severe';
  else if (aqi > 300) category = 'Very Poor';
  else if (aqi > 200) category = 'Poor';
  else if (aqi > 100) category = 'Moderate';
  else if (aqi > 50) category = 'Satisfactory';

  return { aqi, category };
}

/**
 * Converts wind direction degrees (0 - 360) into cardinal direction
 */
export function getWindCardinalDirection(deg: number | null): string {
  if (deg === null || deg === undefined) return 'N/A';
  if (deg > 337.5 || deg <= 22.5) return 'N';
  if (deg > 22.5 && deg <= 67.5) return 'NE';
  if (deg > 67.5 && deg <= 112.5) return 'E';
  if (deg > 112.5 && deg <= 157.5) return 'SE';
  if (deg > 157.5 && deg <= 202.5) return 'S';
  if (deg > 202.5 && deg <= 247.5) return 'SW';
  if (deg > 247.5 && deg <= 292.5) return 'W';
  return 'NW';
}

/**
 * Normalizes live raw API responses into internal LocationData format
 */
export function normalizeStationData(
  existingLoc: LocationData,
  rawAirComponents: any,
  rawWeatherData: any,
  sourceLabel: string
): LocationData {
  const pm25 = rawAirComponents?.pm2_5 != null ? Math.round(rawAirComponents.pm2_5) : null;
  const pm10 = rawAirComponents?.pm10 != null ? Math.round(rawAirComponents.pm10) : null;
  const no2 = rawAirComponents?.no2 != null ? Math.round(rawAirComponents.no2) : null;
  const so2 = rawAirComponents?.so2 != null ? Math.round(rawAirComponents.so2) : null;
  const co = rawAirComponents?.co != null ? Number((rawAirComponents.co / 1000).toFixed(1)) : null;
  const o3 = rawAirComponents?.o3 != null ? Math.round(rawAirComponents.o3) : null;

  const temp = rawWeatherData?.temp != null ? Math.round(rawWeatherData.temp) : null;
  const humidity = rawWeatherData?.humidity != null ? Math.round(rawWeatherData.humidity) : null;
  const windSpeed = rawWeatherData?.windSpeed != null ? Number(rawWeatherData.windSpeed.toFixed(1)) : null;
  const windDirection = rawWeatherData?.windDirection || getWindCardinalDirection(rawWeatherData?.windDeg);

  const cpcb = calculateIndianCPCB_AQI(pm25, pm10);

  return {
    ...existingLoc,
    aqi: cpcb.aqi,
    category: cpcb.category,
    pollutants: {
      ...existingLoc.pollutants,
      pm25: pm25 ?? existingLoc.pollutants.pm25,
      pm10: pm10 ?? existingLoc.pollutants.pm10,
      no2: no2 ?? existingLoc.pollutants.no2,
      so2: so2 ?? existingLoc.pollutants.so2,
      co: co ?? existingLoc.pollutants.co,
      o3: o3 ?? existingLoc.pollutants.o3,
    },
    weather: {
      ...existingLoc.weather,
      temp: temp ?? existingLoc.weather.temp,
      humidity: humidity ?? existingLoc.weather.humidity,
      windSpeed: windSpeed ?? existingLoc.weather.windSpeed,
      windDirection: windDirection || existingLoc.weather.windDirection,
    },
    primarySource: 'Source attribution pending',
    lastUpdated: sourceLabel,
  };
}
