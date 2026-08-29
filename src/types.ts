export type AQICategory = 
  | 'Good'          // 0-50 (Green)
  | 'Satisfactory'  // 51-100 (Light Green)
  | 'Moderate'      // 101-200 (Yellow/Amber)
  | 'Poor'          // 201-300 (Orange)
  | 'Very Poor'     // 301-400 (Red)
  | 'Severe'        // 401-450 (Dark Red / Maroon)
  | 'Hazardous';    // 451-500+ (Deep Purple / Maroon)

export type NCRState = 'Delhi' | 'Haryana' | 'Uttar Pradesh';

export interface SourceShare {
  source: string;
  percentage: number;
  details: string;
  iconName?: string;
  color?: string;
}

export interface HistoricalPoint {
  date: string;
  timestamp: number;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  satelliteAod: number; // Aerosol Optical Depth 0.0 - 1.5
  modisFires: number; // Thermal active fire pixel count
  notes?: string;
}

export interface ForecastPoint {
  hourIndex: number;
  timeLabel: string; // e.g. "Today 6 PM", "Tomorrow 4 AM"
  timestamp: string;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  windSpeed: number; // km/h
  windDir: string; // "NW", "W", "CALM", "SE"
  temp: number; // °C
  humidity: number; // %
  inversionRisk: 'Low' | 'Medium' | 'High' | 'Severe';
  category: AQICategory;
  confidence: number; // %
}

export interface LocationData {
  id: string;
  name: string;
  hindiName?: string;
  zone: 'North Delhi' | 'South Delhi' | 'East Delhi' | 'West Delhi' | 'Central Delhi' | 'North West Delhi' | 'South West Delhi' | 'South East Delhi' | 'North East Delhi' | 'Noida/Greater Noida' | 'Gurugram' | 'Faridabad' | 'Ghaziabad' | 'Sonipat';
  state: NCRState;
  coordinates: {
    lat: number;
    lng: number;
  };
  // Map positioning percentages for SVG overlay
  mapX: number; // 0 to 100%
  mapY: number; // 0 to 100%
  aqi: number;
  category: AQICategory;
  pollutants: {
    pm25: number; // µg/m³
    pm10: number; // µg/m³
    no2: number;  // ppb
    so2: number;  // ppb
    co: number;   // mg/m³
    o3: number;   // ppb
    nh3?: number; // µg/m³
  };
  weather: {
    temp: number;
    humidity: number;
    windSpeed: number; // km/h
    windDirection: string;
    inversionHeight: number; // meters (PBL)
    ventilationIndex: number; // m²/s
  };
  satelliteMetrics: {
    sentinel5pNo2Column: number; // 10^15 molec/cm²
    insat3dAod: number; // 0.0 to 1.5
    viirsActiveFires50km: number; // count
    lastSatellitePass: string;
  };
  primarySource: string;
  sourceBreakdown: SourceShare[];
  spikeReasons: string[];
  historicalTrends: HistoricalPoint[];
  forecast48h: ForecastPoint[];
  grapStage: 'Stage I' | 'Stage II' | 'Stage III' | 'Stage IV';
  isHotspot: boolean;
  priorityRank: number;
  lastUpdated: string;
}

export type MapVisualLayer = 
  | 'heat_aqi'           // Real-time AQI Heat Signatures
  | 'sentinel_no2'       // Sentinel-5P TROPOMI NO2 Column
  | 'modis_fires'        // MODIS/VIIRS Active Stubble Thermal Anomalies
  | 'insat_aod'          // INSAT-3D Optical Depth
  | 'wind_vectors';      // Wind Flow Vectors & Dispersion

export interface PolicyIntervention {
  id: string;
  title: string;
  category: 'Transport' | 'Industry' | 'Construction' | 'Agriculture' | 'Emergency';
  description: string;
  aqiReductionPct: number;
  grapStage: 'Stage I' | 'Stage II' | 'Stage III' | 'Stage IV';
  enacted: boolean;
  feasibility: 'High' | 'Medium' | 'Complex';
  costImpact: 'Low' | 'Moderate' | 'High';
  targetZones: string[];
}

export interface HazardAlert {
  id: string;
  severity: 'Critical' | 'Severe' | 'Warning' | 'Advisory';
  title: string;
  location: string;
  currentAqi: number;
  timestamp: string;
  message: string;
  actionRequired: string;
  affectedPopulation: string;
  grapLevel: string;
}

export interface AIAnalysisResult {
  primarySource: string;
  confidenceScore: number;
  sourceBreakdown: { source: string; percentage: number; details: string }[];
  spikeReasoning: string;
  satelliteVerification: string;
  meteorologicalTrapping: string;
  immediatePolicyAction: string;
}

export interface AIForecastResult {
  trajectorySummary: string;
  peakHazardWindow: string;
  meteorologicalDrivers: { factor: string; impact: string }[];
  grapStageRecommendation: string;
  healthAdvisory: string;
}

export type NavigationTab = 
  | 'map' 
  | 'source_ai' 
  | 'forecast' 
  | 'satellite' 
  | 'policy' 
  | 'analytics' 
  | 'alerts' 
  | 'sources' 
  | 'about';

export type UserRole = 'citizen' | 'official';

export interface SystemServiceStatus {
  serviceName: string;
  category: 'Ground Sensor' | 'Weather API' | 'Satellite' | 'AI/ML Model' | 'Database';
  status: 'Connected' | 'Running' | 'Degraded' | 'Offline';
  lastCheck: string;
  latencyMs: number;
  details: string;
}
