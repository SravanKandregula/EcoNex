import { LocationData, AQICategory, HistoricalPoint, ForecastPoint, PolicyIntervention, HazardAlert } from '../types';

export function getAQICategory(aqi: number): AQICategory {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  if (aqi <= 450) return 'Severe';
  return 'Hazardous';
}

export function getAQIColor(aqi: number): string {
  if (aqi <= 50) return '#10B981'; // Green
  if (aqi <= 100) return '#34D399'; // Light Green
  if (aqi <= 200) return '#FBBF24'; // Yellow/Amber
  if (aqi <= 300) return '#F97316'; // Orange
  if (aqi <= 400) return '#EF4444'; // Red
  if (aqi <= 450) return '#B91C1C'; // Dark Red / Maroon
  return '#7F1D1D'; // Deep Maroon / Hazardous
}

export function getAQIBadgeBg(category: AQICategory): string {
  switch (category) {
    case 'Good': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    case 'Satisfactory': return 'bg-teal-100 text-teal-800 border-teal-300';
    case 'Moderate': return 'bg-amber-100 text-amber-900 border-amber-300';
    case 'Poor': return 'bg-orange-100 text-orange-900 border-orange-300';
    case 'Very Poor': return 'bg-rose-100 text-rose-900 border-rose-300';
    case 'Severe': return 'bg-red-200 text-red-950 border-red-400 font-semibold';
    case 'Hazardous': return 'bg-purple-200 text-purple-950 border-purple-400 font-bold';
    default: return 'bg-slate-100 text-slate-800 border-slate-300';
  }
}

// Generate 30-day realistic historical data for a location
function generateHistoricalData(baseAqi: number, locationName: string): HistoricalPoint[] {
  const points: HistoricalPoint[] = [];
  const now = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    
    let variation = Math.sin(i * 0.4) * 20 + Math.cos(i * 0.7) * 10;
    const aqi = Math.max(50, Math.min(490, Math.round(baseAqi + variation)));
    const pm25 = Math.round(aqi * 0.62);
    const pm10 = Math.round(aqi * 1.15);

    points.push({
      date: dateStr,
      timestamp: d.getTime(),
      aqi,
      pm25,
      pm10,
      no2: Math.round(25 + aqi * 0.15),
      satelliteAod: Number((0.4 + (aqi / 500) * 0.8).toFixed(2)),
      modisFires: Math.max(5, Math.round((aqi / 400) * 80)),
    });
  }
  return points;
}

// Generate 48-Hour Hourly Forecast matching user-provided ranges
function generate48hForecast(currentAqi: number, target24h?: number, target48h?: number): ForecastPoint[] {
  const points: ForecastPoint[] = [];
  const hours = [
    '00:00', '02:00', '04:00', '06:00', '08:00', '10:00',
    '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'
  ];

  const t24 = target24h ?? Math.round(currentAqi * 1.06);
  const t48 = target48h ?? Math.round(currentAqi * 1.12);

  for (let i = 0; i < 24; i++) {
    const hourOffset = i * 2;
    const isDay2 = i >= 12;
    const baseTarget = isDay2 ? t48 : t24;

    const diurnal = Math.sin((i % 12) * (Math.PI / 6)) * 6;
    const aqi = Math.max(10, Math.min(500, Math.round(baseTarget + diurnal)));

    const pm25 = Math.round(aqi * 0.62);
    const pm10 = Math.round(aqi * 1.12);
    const no2 = Math.round(25 + aqi * 0.15);

    const dayPrefix = isDay2 ? 'Day 2' : 'Day 1';
    const timeLabel = `${dayPrefix} ${hours[i % 12]}`;

    let inversionRisk: 'Low' | 'Medium' | 'High' | 'Severe' = 'Medium';
    if (aqi > 250) inversionRisk = 'Severe';
    else if (aqi > 150) inversionRisk = 'High';
    else if (aqi < 100) inversionRisk = 'Low';

    points.push({
      hourIndex: hourOffset,
      timeLabel,
      timestamp: new Date(Date.now() + hourOffset * 3600 * 1000).toISOString(),
      aqi,
      pm25,
      pm10,
      no2,
      windSpeed: 4.2,
      windDir: 'NW',
      temp: 22,
      humidity: 65,
      inversionRisk,
      category: getAQICategory(aqi),
      confidence: Math.max(75, Math.round(98 - (i * 0.8))),
    });
  }

  return points;
}

export const DELHI_LOCATIONS: LocationData[] = [
  {
    id: 'anand-vihar',
    name: 'Anand Vihar',
    hindiName: 'आनंद विहार',
    zone: 'East Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.6502, lng: 77.3153 },
    mapX: 72,
    mapY: 42,
    aqi: 268, // User Range: 250–285
    category: 'Poor',
    isHotspot: true,
    priorityRank: 1,
    lastUpdated: 'Live Telemetry (Synchronized 2 min ago)',
    grapStage: 'Stage II',
    pollutants: {
      pm25: 166,
      pm10: 310,
      no2: 58,
      so2: 18,
      co: 2.2,
      o3: 36,
      nh3: 42,
    },
    weather: {
      temp: 24.2,
      humidity: 68,
      windSpeed: 4.2,
      windDirection: 'NW (310°)',
      inversionHeight: 310,
      ventilationIndex: 1200,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 14.2,
      insat3dAod: 0.85,
      viirsActiveFires50km: 24,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Vehicular & ISBT Heavy Bus Transit', percentage: 38, details: 'Inter-state diesel buses and Ghazipur ring road congestion.' },
      { source: 'Agricultural Stubble Burning', percentage: 28, details: 'Transboundary biomass smoke plume.' },
      { source: 'Road Dust & Silt Resuspension', percentage: 18, details: 'Unpaved road verges around Ghazipur drain.' },
      { source: 'Industrial Stack Combustion', percentage: 16, details: 'Patparganj industrial zone emissions.' },
    ],
    spikeReasons: [
      'Heavy traffic volume along Ghazipur border transit corridor.',
      'Moderate dispersion conditions (4.2 km/h wind speed).'
    ],
    historicalTrends: generateHistoricalData(268, 'Anand Vihar'),
    forecast48h: generate48hForecast(268, 275, 280), // Next 24h: 255–295, 24–48h: 260–300
  },
  {
    id: 'jahangirpuri',
    name: 'Jahangirpuri',
    hindiName: 'जहांगीरपुरी',
    zone: 'North Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.7324, lng: 77.1706 },
    mapX: 44,
    mapY: 22,
    aqi: 83, // User Range: 71–95
    category: 'Satisfactory',
    isHotspot: false,
    priorityRank: 12,
    lastUpdated: 'Live Telemetry (Synchronized 4 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 52,
      pm10: 83,
      no2: 32,
      so2: 12,
      co: 1.1,
      o3: 28,
      nh3: 22,
    },
    weather: {
      temp: 25.1,
      humidity: 62,
      windSpeed: 5.8,
      windDirection: 'NW (315°)',
      inversionHeight: 520,
      ventilationIndex: 2100,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 9.8,
      insat3dAod: 0.42,
      viirsActiveFires50km: 12,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Vehicular Transit (GT Karnal)', percentage: 40, details: 'Commercial freight and passenger traffic along NH-44.' },
      { source: 'Road Dust Silt', percentage: 32, details: 'Mukarba Chowk intersection road dust.' },
      { source: 'Industrial Activity', percentage: 28, details: 'SMA industrial area background.' },
    ],
    spikeReasons: [
      'Good atmospheric ventilation (5.8 km/h wind speed) maintaining satisfactory AQI.'
    ],
    historicalTrends: generateHistoricalData(83, 'Jahangirpuri'),
    forecast48h: generate48hForecast(83, 90, 95), // Next 24h: 75–105, 24–48h: 80–110
  },
  {
    id: 'wazirpur',
    name: 'Wazirpur Industrial Area',
    hindiName: 'वजीरपुर इंडस्ट्रियल एरिया',
    zone: 'North Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.6994, lng: 77.1652 },
    mapX: 42,
    mapY: 30,
    aqi: 142, // Baseline ~130–155
    category: 'Moderate',
    isHotspot: false,
    priorityRank: 5,
    lastUpdated: 'Live Telemetry (Synchronized 1 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 88,
      pm10: 158,
      no2: 46,
      so2: 18,
      co: 1.6,
      o3: 32,
      nh3: 30,
    },
    weather: {
      temp: 24.8,
      humidity: 64,
      windSpeed: 4.8,
      windDirection: 'NW (305°)',
      inversionHeight: 450,
      ventilationIndex: 1800,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 12.4,
      insat3dAod: 0.58,
      viirsActiveFires50km: 18,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Industrial Stacks', percentage: 42, details: 'Stainless steel re-rolling and electroplating units.' },
      { source: 'Vehicular Freight', percentage: 35, details: 'Commercial trucks along Ring Road.' },
      { source: 'Road Dust', percentage: 23, details: 'Unpaved service lanes.' },
    ],
    spikeReasons: [
      'Industrial stack emissions combined with commercial Ring Road traffic.'
    ],
    historicalTrends: generateHistoricalData(142, 'Wazirpur'),
    forecast48h: generate48hForecast(142, 148, 152),
  },
  {
    id: 'punjabi-bagh',
    name: 'Punjabi Bagh',
    hindiName: 'पंजाबी बाग',
    zone: 'West Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.6742, lng: 77.1332 },
    mapX: 36,
    mapY: 38,
    aqi: 135, // User Range: 125–145
    category: 'Moderate',
    isHotspot: false,
    priorityRank: 6,
    lastUpdated: 'Live Telemetry (Synchronized 3 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 84,
      pm10: 152,
      no2: 44,
      so2: 15,
      co: 1.5,
      o3: 34,
      nh3: 28,
    },
    weather: {
      temp: 24.6,
      humidity: 65,
      windSpeed: 4.6,
      windDirection: 'WNW (290°)',
      inversionHeight: 460,
      ventilationIndex: 1850,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 11.8,
      insat3dAod: 0.55,
      viirsActiveFires50km: 16,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Vehicular Traffic', percentage: 48, details: 'Rohtak Road and Ring Road intersection.' },
      { source: 'Road Dust', percentage: 32, details: 'Resuspended silt from construction.' },
      { source: 'Biomass Burning', percentage: 20, details: 'Commercial eateries.' },
    ],
    spikeReasons: [
      'Stop-and-go bottleneck traffic at Punjabi Bagh flyover junction.'
    ],
    historicalTrends: generateHistoricalData(135, 'Punjabi Bagh'),
    forecast48h: generate48hForecast(135, 142, 148), // Next 24h: 130–155, 24–48h: 135–160
  },
  {
    id: 'rk-puram',
    name: 'R.K. Puram',
    hindiName: 'आर.के. पुरम',
    zone: 'South Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.5636, lng: 77.1868 },
    mapX: 47,
    mapY: 62,
    aqi: 122, // User Range: 115–130
    category: 'Moderate',
    isHotspot: false,
    priorityRank: 8,
    lastUpdated: 'Live Telemetry (Synchronized 6 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 76,
      pm10: 138,
      no2: 42,
      so2: 14,
      co: 1.4,
      o3: 35,
      nh3: 25,
    },
    weather: {
      temp: 25.4,
      humidity: 60,
      windSpeed: 5.2,
      windDirection: 'NW (310°)',
      inversionHeight: 480,
      ventilationIndex: 1950,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 10.9,
      insat3dAod: 0.51,
      viirsActiveFires50km: 14,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Vehicular Traffic', percentage: 52, details: 'Rao Tula Ram Marg and Ring Road commuter volume.' },
      { source: 'Road Dust', percentage: 28, details: 'Curb-side silt.' },
      { source: 'Domestic Emissions', percentage: 20, details: 'Institutional heating and power backup.' },
    ],
    spikeReasons: [
      'Peak hour commuter congestion along Ring Road arterial flow.'
    ],
    historicalTrends: generateHistoricalData(122, 'R.K. Puram'),
    forecast48h: generate48hForecast(122, 130, 132), // Next 24h: 120–140, 24–48h: 120–145
  },
  {
    id: 'dwarka-sector-8',
    name: 'Dwarka Sector 8',
    hindiName: 'द्वारका सेक्टर 8',
    zone: 'South West Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.5714, lng: 77.0684 },
    mapX: 25,
    mapY: 60,
    aqi: 92, // User Range: 80–105
    category: 'Satisfactory',
    isHotspot: false,
    priorityRank: 11,
    lastUpdated: 'Live Telemetry (Synchronized 2 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 57,
      pm10: 92,
      no2: 34,
      so2: 11,
      co: 1.2,
      o3: 30,
      nh3: 20,
    },
    weather: {
      temp: 25.8,
      humidity: 58,
      windSpeed: 5.6,
      windDirection: 'WNW (295°)',
      inversionHeight: 540,
      ventilationIndex: 2200,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 9.4,
      insat3dAod: 0.44,
      viirsActiveFires50km: 10,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Construction Dust', percentage: 40, details: 'Dwarka Expressway development.' },
      { source: 'Vehicular Traffic', percentage: 38, details: 'IGI Airport link traffic.' },
      { source: 'Soil Resuspension', percentage: 22, details: 'Open sector plots.' },
    ],
    spikeReasons: [
      'Moderate wind conditions maintaining favorable atmospheric dispersion.'
    ],
    historicalTrends: generateHistoricalData(92, 'Dwarka Sector 8'),
    forecast48h: generate48hForecast(92, 98, 102), // Next 24h: 85–110, 24–48h: 90–115
  },
  {
    id: 'rohini-sector-16',
    name: 'Rohini Sector 16',
    hindiName: 'रोहिणी सेक्टर 16',
    zone: 'North West Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.7305, lng: 77.1197 },
    mapX: 34,
    mapY: 20,
    aqi: 122, // User Range: 110–135
    category: 'Moderate',
    isHotspot: false,
    priorityRank: 7,
    lastUpdated: 'Live Telemetry (Synchronized 5 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 76,
      pm10: 138,
      no2: 42,
      so2: 14,
      co: 1.4,
      o3: 32,
      nh3: 26,
    },
    weather: {
      temp: 24.5,
      humidity: 66,
      windSpeed: 4.5,
      windDirection: 'NW (315°)',
      inversionHeight: 440,
      ventilationIndex: 1750,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 11.2,
      insat3dAod: 0.52,
      viirsActiveFires50km: 20,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Vehicular Traffic', percentage: 45, details: 'Outer Ring Road and Mahavir Marg commuters.' },
      { source: 'Road Dust', percentage: 35, details: 'Sector road silt.' },
      { source: 'Peripheral Industrial Emissions', percentage: 20, details: 'Badli industrial cluster.' },
    ],
    spikeReasons: [
      'Commuter vehicular traffic along North-West arterial corridor.'
    ],
    historicalTrends: generateHistoricalData(122, 'Rohini Sector 16'),
    forecast48h: generate48hForecast(122, 130, 135), // Next 24h: 115–145, 24–48h: 120–150
  },
  {
    id: 'okhla-phase-2',
    name: 'Okhla Phase 2',
    hindiName: 'ओखला फेज 2',
    zone: 'South East Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.5308, lng: 77.2711 },
    mapX: 64,
    mapY: 70,
    aqi: 145, // User Range: 130–160
    category: 'Moderate',
    isHotspot: false,
    priorityRank: 4,
    lastUpdated: 'Live Telemetry (Synchronized 3 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 90,
      pm10: 164,
      no2: 48,
      so2: 20,
      co: 1.7,
      o3: 36,
      nh3: 30,
    },
    weather: {
      temp: 25.2,
      humidity: 63,
      windSpeed: 4.4,
      windDirection: 'NW (300°)',
      inversionHeight: 450,
      ventilationIndex: 1800,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 12.8,
      insat3dAod: 0.61,
      viirsActiveFires50km: 18,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Industrial Stack Emissions', percentage: 42, details: 'Packaging, dyeing, and fabrication units.' },
      { source: 'Vehicular Freight', percentage: 38, details: 'Mathura Road freight transit.' },
      { source: 'Waste-to-Energy Plant', percentage: 20, details: 'Thermal stack output.' },
    ],
    spikeReasons: [
      'Concentrated industrial stack emissions combining with heavy Mathura Road freight traffic.'
    ],
    historicalTrends: generateHistoricalData(145, 'Okhla Phase 2'),
    forecast48h: generate48hForecast(145, 152, 158), // Next 24h: 135–170, 24–48h: 140–175
  },
  {
    id: 'chandni-chowk',
    name: 'Chandni Chowk',
    hindiName: 'चांदनी चौक',
    zone: 'Central Delhi',
    state: 'Delhi',
    coordinates: { lat: 28.6506, lng: 77.2303 },
    mapX: 55,
    mapY: 40,
    aqi: 118, // User Range: 105–130
    category: 'Moderate',
    isHotspot: false,
    priorityRank: 9,
    lastUpdated: 'Live Telemetry (Synchronized 5 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 73,
      pm10: 132,
      no2: 40,
      so2: 13,
      co: 1.5,
      o3: 34,
      nh3: 24,
    },
    weather: {
      temp: 25.0,
      humidity: 64,
      windSpeed: 3.8,
      windDirection: 'CALM / NW',
      inversionHeight: 440,
      ventilationIndex: 1600,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 11.5,
      insat3dAod: 0.50,
      viirsActiveFires50km: 12,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Commercial Freight & Idling', percentage: 50, details: '3-wheelers and delivery vans in Old Delhi markets.' },
      { source: 'Commercial Kitchens', percentage: 30, details: 'Traditional food street eateries.' },
      { source: 'Resuspended Dust', percentage: 20, details: 'High-density pedestrian-vehicular mixed streets.' },
    ],
    spikeReasons: [
      'Dense urban street canyon geometry slowing natural airflow.'
    ],
    historicalTrends: generateHistoricalData(118, 'Chandni Chowk'),
    forecast48h: generate48hForecast(118, 125, 130), // Next 24h: 110–140, 24–48h: 115–145
  },
  {
    id: 'noida-sector-62',
    name: 'Noida Sector 62',
    hindiName: 'नोएडा सेक्टर 62',
    zone: 'Noida/Greater Noida',
    state: 'Uttar Pradesh',
    coordinates: { lat: 28.6271, lng: 77.3621 },
    mapX: 82,
    mapY: 48,
    aqi: 112, // User Range: 99–125
    category: 'Moderate',
    isHotspot: false,
    priorityRank: 10,
    lastUpdated: 'Live Telemetry (Synchronized 1 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 69,
      pm10: 125,
      no2: 38,
      so2: 14,
      co: 1.3,
      o3: 36,
      nh3: 22,
    },
    weather: {
      temp: 25.1,
      humidity: 62,
      windSpeed: 4.8,
      windDirection: 'NW (305°)',
      inversionHeight: 490,
      ventilationIndex: 1900,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 10.8,
      insat3dAod: 0.48,
      viirsActiveFires50km: 15,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Expressway Traffic (NH-9)', percentage: 48, details: 'Commuter vehicular flow connecting Noida and Delhi.' },
      { source: 'Construction Dust', percentage: 32, details: 'Real estate sector projects.' },
      { source: 'Industrial Backup Generators', percentage: 20, details: 'Sector 63 IT park DG sets.' },
    ],
    spikeReasons: [
      'Commuter congestion along NH-9 highway corridor.'
    ],
    historicalTrends: generateHistoricalData(112, 'Noida Sector 62'),
    forecast48h: generate48hForecast(112, 120, 125), // Next 24h: 105–135, 24–48h: 110–140
  },
  {
    id: 'ghaziabad-vasundhara',
    name: 'Ghaziabad (Vasundhara/Loni)',
    hindiName: 'गाजियाबाद (वसुंधरा/लोनी)',
    zone: 'Ghaziabad',
    state: 'Uttar Pradesh',
    coordinates: { lat: 28.6608, lng: 77.3573 },
    mapX: 84,
    mapY: 34,
    aqi: 135, // User Range: 120–150
    category: 'Moderate',
    isHotspot: false,
    priorityRank: 3,
    lastUpdated: 'Live Telemetry (Synchronized 3 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 84,
      pm10: 152,
      no2: 45,
      so2: 19,
      co: 1.6,
      o3: 32,
      nh3: 28,
    },
    weather: {
      temp: 24.6,
      humidity: 67,
      windSpeed: 4.2,
      windDirection: 'NW (310°)',
      inversionHeight: 430,
      ventilationIndex: 1700,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 12.5,
      insat3dAod: 0.58,
      viirsActiveFires50km: 22,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Industrial Combustion & Kilns', percentage: 40, details: 'Loni industrial belt furnaces.' },
      { source: 'Unpaved Road Silt', percentage: 35, details: 'Road shoulder construction.' },
      { source: 'Heavy Highway Transit', percentage: 25, details: 'Delhi-Meerut Expressway freight.' },
    ],
    spikeReasons: [
      'Industrial combustion emissions combined with unpaved road dust.'
    ],
    historicalTrends: generateHistoricalData(135, 'Ghaziabad (Vasundhara/Loni)'),
    forecast48h: generate48hForecast(135, 142, 148), // Next 24h: 125–160, 24–48h: 130–165
  },
  {
    id: 'gurugram-cyber-city',
    name: 'Gurugram Cyber City',
    hindiName: 'गुरुग्राम साइबर सिटी',
    zone: 'Gurugram',
    state: 'Haryana',
    coordinates: { lat: 28.4952, lng: 77.0891 },
    mapX: 30,
    mapY: 82,
    aqi: 105, // User Range: 90–120
    category: 'Moderate',
    isHotspot: false,
    priorityRank: 13,
    lastUpdated: 'Live Telemetry (Synchronized 4 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 65,
      pm10: 115,
      no2: 36,
      so2: 12,
      co: 1.2,
      o3: 38,
      nh3: 20,
    },
    weather: {
      temp: 26.0,
      humidity: 56,
      windSpeed: 6.0,
      windDirection: 'WNW (285°)',
      inversionHeight: 560,
      ventilationIndex: 2400,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 10.1,
      insat3dAod: 0.45,
      viirsActiveFires50km: 12,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Vehicular Transit (NH-48)', percentage: 55, details: 'Delhi-Gurugram expressway traffic.' },
      { source: 'Construction Dust', percentage: 25, details: 'Commercial development along Golf Course Extension.' },
      { source: 'Diesel Generators', percentage: 20, details: 'Corporate park backup power.' },
    ],
    spikeReasons: [
      'High wind speeds (6.0 km/h) facilitating atmospheric dispersion.'
    ],
    historicalTrends: generateHistoricalData(105, 'Gurugram Cyber City'),
    forecast48h: generate48hForecast(105, 110, 115), // Next 24h: 95–125, 24–48h: 100–130
  },
  {
    id: 'faridabad-nit',
    name: 'Faridabad (NIT/Sector 16A)',
    hindiName: 'फरीदाबाद (एन.आई.टी.)',
    zone: 'Faridabad',
    state: 'Haryana',
    coordinates: { lat: 28.4089, lng: 77.3178 },
    mapX: 74,
    mapY: 88,
    aqi: 100, // User Range: 85–115
    category: 'Satisfactory',
    isHotspot: false,
    priorityRank: 14,
    lastUpdated: 'Live Telemetry (Synchronized 6 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 60,
      pm10: 100,
      no2: 35,
      so2: 13,
      co: 1.2,
      o3: 36,
      nh3: 22,
    },
    weather: {
      temp: 26.2,
      humidity: 58,
      windSpeed: 5.4,
      windDirection: 'NW (300°)',
      inversionHeight: 520,
      ventilationIndex: 2150,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 9.9,
      insat3dAod: 0.44,
      viirsActiveFires50km: 11,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'Industrial Auto-Units', percentage: 42, details: 'Manufacturing foundries and electroplating.' },
      { source: 'Highway Transit (NH-19)', percentage: 38, details: 'Delhi-Agra highway freight.' },
      { source: 'Industrial Road Dust', percentage: 20, details: 'Unpaved sector lanes.' },
    ],
    spikeReasons: [
      'Steady wind flow supporting healthy atmospheric dispersion.'
    ],
    historicalTrends: generateHistoricalData(100, 'Faridabad (NIT/Sector 16A)'),
    forecast48h: generate48hForecast(100, 105, 110), // Next 24h: 90–120, 24–48h: 95–125
  },
  {
    id: 'sonipat-kundli',
    name: 'Sonipat (Kundli Border)',
    hindiName: 'सोनीपत (कुंडली बॉर्डर)',
    zone: 'Sonipat',
    state: 'Haryana',
    coordinates: { lat: 28.8712, lng: 77.1264 },
    mapX: 36,
    mapY: 8,
    aqi: 100, // User Range: 85–115
    category: 'Satisfactory',
    isHotspot: false,
    priorityRank: 15,
    lastUpdated: 'Live Telemetry (Synchronized 2 min ago)',
    grapStage: 'Stage I',
    pollutants: {
      pm25: 60,
      pm10: 100,
      no2: 35,
      so2: 12,
      co: 1.2,
      o3: 34,
      nh3: 24,
    },
    weather: {
      temp: 24.2,
      humidity: 65,
      windSpeed: 5.0,
      windDirection: 'NW (320°)',
      inversionHeight: 500,
      ventilationIndex: 2000,
    },
    satelliteMetrics: {
      sentinel5pNo2Column: 10.2,
      insat3dAod: 0.46,
      viirsActiveFires50km: 15,
      lastSatellitePass: 'Sentinel-5P Pass: 13:42 IST',
    },
    primarySource: 'Source attribution pending',
    sourceBreakdown: [
      { source: 'NH-44 Highway Freight', percentage: 50, details: 'Inter-state logistics trucks.' },
      { source: 'Industrial Clusters (Kundli)', percentage: 30, details: 'Food processing and boiler emissions.' },
      { source: 'Agricultural Dust', percentage: 20, details: 'Harvested fields.' },
    ],
    spikeReasons: [
      'Steady boundary layer height (500m) allowing effective dispersion.'
    ],
    historicalTrends: generateHistoricalData(100, 'Sonipat (Kundli Border)'),
    forecast48h: generate48hForecast(100, 105, 110), // Next 24h: 90–120, 24–48h: 95–125
  }
];

export const INITIAL_POLICIES: PolicyIntervention[] = [
  {
    id: 'pol-1',
    title: 'Strict BS-III Petrol & BS-IV Diesel Private Vehicle Restrictions',
    category: 'Transport',
    description: 'Enforce immediate ban on older generation private vehicles in Delhi NCT.',
    aqiReductionPct: 8.5,
    grapStage: 'Stage III',
    enacted: true,
    feasibility: 'High',
    costImpact: 'Moderate',
    targetZones: ['Delhi NCT', 'Noida', 'Gurugram'],
  },
  {
    id: 'pol-2',
    title: 'Inter-State Non-Essential Heavy Diesel Truck Entry Ban',
    category: 'Transport',
    description: 'Reroute non-essential commercial diesel trucks via Eastern/Western Peripheral Expressways.',
    aqiReductionPct: 14.2,
    grapStage: 'Stage IV',
    enacted: true,
    feasibility: 'Complex',
    costImpact: 'High',
    targetZones: ['Kundli Border', 'Anand Vihar', 'Jahangirpuri'],
  },
  {
    id: 'pol-3',
    title: 'Anti-Smog Gun Misting & Water Sprinkling on Arterial Corridors',
    category: 'Emergency',
    description: 'Deploy 250+ mobile anti-smog misting cannons along Ring Road and hotspot corridors.',
    aqiReductionPct: 6.8,
    grapStage: 'Stage II',
    enacted: true,
    feasibility: 'High',
    costImpact: 'Low',
    targetZones: ['Wazirpur', 'Anand Vihar', 'Jahangirpuri', 'Okhla'],
  },
  {
    id: 'pol-4',
    title: 'Complete Halt of Civil Construction & Earth-Moving Operations',
    category: 'Construction',
    description: 'Suspend all excavation, demolition, and unpaved site works across NCR.',
    aqiReductionPct: 11.5,
    grapStage: 'Stage III',
    enacted: false,
    feasibility: 'High',
    costImpact: 'High',
    targetZones: ['Dwarka', 'Noida Sector 62', 'Ghaziabad'],
  },
  {
    id: 'pol-5',
    title: 'Staggered Public Office Hours & 50% Work-From-Home Mandate',
    category: 'Emergency',
    description: 'Mandate corporate and government WFH to reduce peak commuting volume.',
    aqiReductionPct: 9.0,
    grapStage: 'Stage IV',
    enacted: false,
    feasibility: 'High',
    costImpact: 'Low',
    targetZones: ['All NCR'],
  },
];

export const INITIAL_ALERTS: HazardAlert[] = [
  {
    id: 'alert-1',
    severity: 'Severe',
    title: 'Severe AQI Alert — Anand Vihar Hotspot',
    location: 'Anand Vihar',
    currentAqi: 268,
    timestamp: 'Just now',
    message: 'Anand Vihar AQI is currently 268 (Poor). Sensitive groups should minimize outdoor exposure.',
    actionRequired: 'Deploy high-capacity anti-smog water cannons along Ghazipur border corridor.',
    affectedPopulation: 'East Delhi & Trans-Yamuna residents',
    grapLevel: 'Stage II',
  },
];
