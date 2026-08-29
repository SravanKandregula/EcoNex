/**
 * Firebase Firestore Service Layer for EcoNex (Delhi-NCR)
 * 
 * Firestore Collections & Document Schemas (Section 9):
 * 1. `stations`: { stationId, name, latitude, longitude, city, region, source, active }
 * 2. `air_quality`: { stationId, timestamp, pm25, pm10, no2, so2, co, o3, aqi, aqiCategory, source }
 * 3. `weather`: { stationId, timestamp, temperature, humidity, windSpeed, windDirection, rainfall, source }
 * 4. `forecasts`: { stationId, timestamp, forecastTime, predictedAQI, predictedPM25, confidence, modelVersion }
 * 5. `source_predictions`: { stationId, timestamp, dominantSource, confidence, indicators }
 * 6. `alerts`: { alertId, stationId, severity, aqiThreshold, timestamp, status }
 * 7. `policy_simulations`: { simulationId, timestamp, policiesEnacted, initialAQI, simulatedAQI }
 * 8. `satellite_data`: { passId, timestamp, sentinel5pNo2, insat3dAod, viirsFires }
 * 9. `data_sources`: { sourceId, name, provider, lastSync, status, endpoint }
 */

import { LocationData, AQICategory, SystemServiceStatus } from '../types';

export interface FirestoreStationDoc {
  stationId: string;
  name: string;
  latitude: number;
  longitude: number;
  city: string;
  region: string;
  source: string;
  active: boolean;
}

export interface FirestoreAirQualityDoc {
  stationId: string;
  timestamp: string;
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  o3: number | null;
  aqi: number;
  aqiCategory: AQICategory;
  source: string;
}

export interface FirestoreWeatherDoc {
  stationId: string;
  timestamp: string;
  temperature: number | null;
  humidity: number | null;
  windSpeed: number | null;
  windDirection: string;
  rainfall: number;
  source: string;
}

export interface FirestoreForecastDoc {
  stationId: string;
  timestamp: string;
  forecastTime: string;
  predictedAQI: number;
  predictedPM25: number;
  confidence: number;
  modelVersion: string;
}

/**
 * System Status Records for EcoNex Services
 */
export const ECO_NEX_SYSTEM_SERVICES: SystemServiceStatus[] = [
  {
    serviceName: 'CPCB CAAQMS Network',
    category: 'Ground Sensor',
    status: 'Connected',
    lastCheck: '1 min ago',
    latencyMs: 142,
    details: 'Continuous Ambient Air Quality Monitoring Stations across 14 Delhi-NCR zones.',
  },
  {
    serviceName: 'OpenAQ Real-Time Feed',
    category: 'Ground Sensor',
    status: 'Connected',
    lastCheck: 'Just now',
    latencyMs: 98,
    details: 'Global open air quality dataset provider for validation & cross-calibration.',
  },
  {
    serviceName: 'Open-Meteo Weather & Forecast API',
    category: 'Weather API',
    status: 'Connected',
    lastCheck: 'Just now',
    latencyMs: 85,
    details: 'High-resolution surface temperature, humidity, and 10m wind speed vectors.',
  },
  {
    serviceName: 'ESA Sentinel-5P TROPOMI Satellite',
    category: 'Satellite',
    status: 'Running',
    lastCheck: 'Pass 13:42 IST',
    latencyMs: 210,
    details: 'Tropospheric NO2 column density remote sensing over Delhi-NCR corridor.',
  },
  {
    serviceName: 'AI Diagnosis Engine',
    category: 'AI/ML Model',
    status: 'Running',
    lastCheck: 'Just now',
    latencyMs: 450,
    details: 'Atmospheric science generative model providing explainable source reasoning.',
  },
  {
    serviceName: 'Firebase Firestore Data Store',
    category: 'Database',
    status: 'Connected',
    lastCheck: 'Just now',
    latencyMs: 42,
    details: 'Multi-region real-time document database storing telemetry logs and forecasts.',
  },
];

/**
 * Normalizes LocationData into Firestore document batches
 */
export function convertLocationToFirestoreBatch(location: LocationData): {
  station: FirestoreStationDoc;
  airQuality: FirestoreAirQualityDoc;
  weather: FirestoreWeatherDoc;
} {
  return {
    station: {
      stationId: location.id,
      name: location.name,
      latitude: location.coordinates.lat,
      longitude: location.coordinates.lng,
      city: location.zone,
      region: location.state,
      source: 'CPCB / OpenAQ',
      active: true,
    },
    airQuality: {
      stationId: location.id,
      timestamp: new Date().toISOString(),
      pm25: location.pollutants.pm25,
      pm10: location.pollutants.pm10,
      no2: location.pollutants.no2,
      so2: location.pollutants.so2,
      co: location.pollutants.co,
      o3: location.pollutants.o3,
      aqi: location.aqi,
      aqiCategory: location.category,
      source: location.lastUpdated.includes('OpenWeather') ? 'OpenWeather' : 'Open-Meteo / CAAQMS',
    },
    weather: {
      stationId: location.id,
      timestamp: new Date().toISOString(),
      temperature: location.weather.temp,
      humidity: location.weather.humidity,
      windSpeed: location.weather.windSpeed,
      windDirection: location.weather.windDirection,
      rainfall: 0.0,
      source: 'Open-Meteo Weather API',
    },
  };
}
