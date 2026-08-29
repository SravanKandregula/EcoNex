import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  Flame, 
  Wind, 
  Thermometer, 
  Droplets, 
  TrendingUp, 
  AlertTriangle, 
  Sparkles, 
  Satellite, 
  Clock, 
  ShieldCheck, 
  Zap, 
  Layers, 
  RefreshCw,
  Info
} from 'lucide-react';
import { LocationData, HistoricalPoint, AIAnalysisResult } from '../types';
import { getAQIColor, getAQICategory, getAQIBadgeBg } from '../data/delhiLocations';

interface LocationDetailsPanelProps {
  location: LocationData;
  onClose?: () => void;
}

export const LocationDetailsPanel: React.FC<LocationDetailsPanelProps> = ({
  location,
  onClose,
}) => {
  const [historyRange, setHistoryRange] = useState<'7d' | '14d' | '30d'>('14d');
  const [chartMetric, setChartMetric] = useState<'aqi_pm' | 'satellite_aod' | 'multi_pollutant'>('aqi_pm');
  const [isDiagnosingAI, setIsDiagnosingAI] = useState<boolean>(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);

  const aqiColor = getAQIColor(location.aqi);
  const aqiCat = getAQICategory(location.aqi);
  const isSevere = location.aqi > 400;

  // Filter historical data points based on selected range
  const daysCount = historyRange === '7d' ? 7 : historyRange === '14d' ? 14 : 30;
  const historyData = location.historicalTrends.slice(-daysCount);

  // Request AI Deep Spike & Source Diagnosis
  const handleRequestAIDiagnosis = async () => {
    setIsDiagnosingAI(true);
    try {
      const response = await fetch('/api/gemini/source-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: location.name,
          aqi: location.aqi,
          pm25: location.pollutants.pm25,
          pm10: location.pollutants.pm10,
          no2: location.pollutants.no2,
          so2: location.pollutants.so2,
          co: location.pollutants.co,
          windSpeed: `${location.weather.windSpeed} km/h`,
          windDirection: location.weather.windDirection,
          satelliteAod: location.satelliteMetrics.insat3dAod,
          fireCount: location.satelliteMetrics.viirsActiveFires50km * 12,
        }),
      });

      const resJson = await response.json();
      if (resJson.data) {
        setAiAnalysis(resJson.data);
      }
    } catch (err) {
      console.error('Failed to fetch AI diagnosis:', err);
    } finally {
      setIsDiagnosingAI(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      
      {/* Station Header with Clean Minimalist Accent */}
      <div className="relative bg-slate-900 text-white p-5 sm:p-6 border-b border-slate-800">
        {/* Top subtle tricolor micro-line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#FF7722] via-white to-[#0E7A0D]" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#FF7722]/20 text-[#FF7722] border border-[#FF7722]/30">
                {location.zone}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                {location.state}
              </span>
              {location.isHotspot && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-950/80 text-red-400 border border-red-800 animate-pulse">
                  <Flame className="w-2.5 h-2.5 text-red-400" />
                  Priority Hotspot #{location.priorityRank}
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <span>{location.name}</span>
              {location.hindiName && (
                <span className="text-xs sm:text-sm font-normal text-slate-400">({location.hindiName})</span>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
              <span>Lat: {location.coordinates.lat.toFixed(4)}° N, Lng: {location.coordinates.lng.toFixed(4)}° E</span>
              <span>•</span>
              <span className="text-emerald-400 font-medium">{location.lastUpdated}</span>
            </p>
          </div>

          {/* AQI Score Hero Card */}
          <div className="flex items-center gap-3 bg-slate-800/90 border border-slate-700/80 rounded-xl p-3 sm:px-4">
            <div className="flex flex-col text-right">
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Air Quality Index</span>
              <span className="text-3xl sm:text-4xl font-black text-white">{location.aqi}</span>
            </div>
            <div 
              className="px-3 py-2 rounded-lg text-white font-extrabold text-center shadow-xs min-w-[95px]"
              style={{ backgroundColor: aqiColor }}
            >
              <div className="text-[10px] uppercase tracking-wider opacity-90">Status</div>
              <div className="text-xs font-black">{aqiCat}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="p-5 sm:p-6 space-y-6">

        {/* 1. Pollutants & Environmental Telemetry Gauges */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#000080]" />
            Real-Time Pollutant Concentrations & Meteorology
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {/* PM2.5 */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-slate-500 block uppercase">PM2.5 (Fine)</span>
              <span className="text-lg font-black text-slate-900">{location.pollutants.pm25}</span>
              <span className="text-[10px] text-slate-500 ml-1">µg/m³</span>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                <div 
                  className="h-full bg-red-600 rounded-full" 
                  style={{ width: `${Math.min(100, (location.pollutants.pm25 / 350) * 100)}%` }}
                />
              </div>
            </div>

            {/* PM10 */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-slate-500 block uppercase">PM10 (Coarse)</span>
              <span className="text-lg font-black text-slate-900">{location.pollutants.pm10}</span>
              <span className="text-[10px] text-slate-500 ml-1">µg/m³</span>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                <div 
                  className="h-full bg-amber-600 rounded-full" 
                  style={{ width: `${Math.min(100, (location.pollutants.pm10 / 500) * 100)}%` }}
                />
              </div>
            </div>

            {/* NO2 */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-slate-500 block uppercase">NO2 (Vehicular)</span>
              <span className="text-lg font-black text-slate-900">{location.pollutants.no2 != null ? location.pollutants.no2 : 'N/A'}</span>
              <span className="text-[10px] text-slate-500 ml-1">µg/m³</span>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                <div 
                  className="h-full bg-purple-600 rounded-full" 
                  style={{ width: `${Math.min(100, ((location.pollutants.no2 || 0) / 100) * 100)}%` }}
                />
              </div>
            </div>

            {/* SO2 */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-slate-500 block uppercase">SO2 (Industry)</span>
              <span className="text-lg font-black text-slate-900">{location.pollutants.so2 != null ? location.pollutants.so2 : 'N/A'}</span>
              <span className="text-[10px] text-slate-500 ml-1">µg/m³</span>
              <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                <div 
                  className="h-full bg-orange-600 rounded-full" 
                  style={{ width: `${Math.min(100, ((location.pollutants.so2 || 0) / 60) * 100)}%` }}
                />
              </div>
            </div>

            {/* Wind Vector */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-slate-500 block uppercase flex items-center gap-1">
                <Wind className="w-3 h-3 text-sky-600" /> Wind Flow
              </span>
              <span className="text-sm font-black text-slate-900 truncate">{location.weather.windDirection}</span>
              <span className="text-[10px] text-slate-500 block">{location.weather.windSpeed} km/h</span>
            </div>

            {/* Inversion Height (PBL) */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-slate-500 block uppercase flex items-center gap-1">
                <Thermometer className="w-3 h-3 text-red-500" /> Inversion Ht
              </span>
              <span className="text-lg font-black text-slate-900">{location.weather.inversionHeight}</span>
              <span className="text-[10px] text-slate-500 ml-1">meters</span>
            </div>

            {/* Satellite AOD */}
            <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-2.5">
              <span className="text-[10px] font-bold text-slate-500 block uppercase flex items-center gap-1">
                <Satellite className="w-3 h-3 text-[#0E7A0D]" /> INSAT AOD
              </span>
              <span className="text-lg font-black text-[#0E7A0D]">{location.satelliteMetrics.insat3dAod}</span>
              <span className="text-[10px] text-slate-500 block">Optical Depth</span>
            </div>
          </div>
        </div>

        {/* 2. REASON FOR AQI SPIKES & ENVIRONMENTAL FACTORS CARD */}
        <div className="bg-slate-50 border border-amber-200/80 rounded-2xl p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#FF7722] text-white flex items-center justify-center shadow-xs">
                <Flame className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Causal Analysis: Why Did AQI Spike at {location.name}?
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Environmental Factors, Meteorological Trapping & Upwind Biomass Influx
                </p>
              </div>
            </div>

            {/* AI Diagnosis Action Button */}
            <button
              onClick={handleRequestAIDiagnosis}
              disabled={isDiagnosingAI}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#000080] hover:bg-blue-900 text-white shadow-xs transition-all self-start sm:self-auto disabled:opacity-75"
            >
              {isDiagnosingAI ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                  <span>Analyzing with AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Run Live AI Diagnosis</span>
                </>
              )}
            </button>
          </div>

          {/* Environmental Spike Factors List */}
          <div className="space-y-2 mt-3">
            {location.spikeReasons.map((reason, idx) => (
              <div key={idx} className="flex items-start gap-2.5 bg-white border border-slate-200/80 rounded-xl p-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#FF7722]/10 text-[#FF7722] font-bold text-xs flex items-center justify-center mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs text-slate-800 font-medium leading-relaxed">
                  {reason}
                </p>
              </div>
            ))}
          </div>

          {/* Dynamic AI Diagnosis Panel (When Generated) */}
          {aiAnalysis && (
            <div className="mt-4 p-4 rounded-xl bg-slate-900 text-white border border-slate-700 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    AI Atmospheric Assessment
                  </span>
                </div>
                <span className="text-[11px] text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  Confidence: {aiAnalysis.confidenceScore}%
                </span>
              </div>

              <div className="text-xs text-slate-200 leading-relaxed">
                <strong className="text-amber-400">Scientific Finding: </strong>
                {aiAnalysis.spikeReasoning}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-800/80 p-2.5 rounded-lg border border-slate-700">
                  <span className="text-slate-400 font-bold block text-[10px] uppercase">Satellite Verification</span>
                  <span className="text-slate-300 font-medium">{aiAnalysis.satelliteVerification}</span>
                </div>
                <div className="bg-slate-800/80 p-2.5 rounded-lg border border-slate-700">
                  <span className="text-slate-400 font-bold block text-[10px] uppercase">Meteorological Trapping</span>
                  <span className="text-slate-300 font-medium">{aiAnalysis.meteorologicalTrapping}</span>
                </div>
              </div>

              <div className="bg-emerald-950/40 border border-emerald-800/60 p-2.5 rounded-lg text-xs text-emerald-300 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-emerald-200">Recommended GRAP Enforcement: </strong>
                  {aiAnalysis.immediatePolicyAction}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. INTERACTIVE HISTORICAL DATA TRENDS LINE CHART */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#000080]" />
                Historical Pollution Trends for {location.name}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Correlating Surface AQI, Particulate Matter (PM2.5/PM10) and Satellite AOD
              </p>
            </div>

            {/* Time Range & Metric Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Metric Type */}
              <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
                <button
                  onClick={() => setChartMetric('aqi_pm')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                    chartMetric === 'aqi_pm' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  AQI & PM2.5
                </button>
                <button
                  onClick={() => setChartMetric('satellite_aod')}
                  className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                    chartMetric === 'satellite_aod' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Satellite AOD & Fires
                </button>
              </div>

              {/* Range Toggle */}
              <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
                {(['7d', '14d', '30d'] as const).map(range => (
                  <button
                    key={range}
                    onClick={() => setHistoryRange(range)}
                    className={`px-2 py-1 rounded-md font-bold transition-all ${
                      historyRange === range ? 'bg-[#FF7722] text-white shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {range === '7d' ? '7 Days' : range === '14d' ? '14 Days' : '30 Days'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recharts Interactive Line Chart */}
          <div className="w-full h-72 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              {chartMetric === 'aqi_pm' ? (
                <LineChart data={historyData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0, 500]} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155', 
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '12px'
                    }} 
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Line 
                    type="monotone" 
                    dataKey="aqi" 
                    name="AQI (Air Quality Index)" 
                    stroke="#dc2626" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#dc2626' }}
                    activeDot={{ r: 7 }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="pm25" 
                    name="PM2.5 (µg/m³)" 
                    stroke="#f59e0b" 
                    strokeWidth={2} 
                    dot={{ r: 3 }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="pm10" 
                    name="PM10 (µg/m³)" 
                    stroke="#64748b" 
                    strokeWidth={1.5} 
                    strokeDasharray="4 4" 
                    dot={false} 
                  />
                </LineChart>
              ) : (
                <AreaChart data={historyData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0, 'auto']} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155', 
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '12px'
                    }} 
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Area 
                    type="monotone" 
                    dataKey="satelliteAod" 
                    name="INSAT-3D Optical Depth (AOD x100)" 
                    stroke="#0E7A0D" 
                    fill="#0E7A0D" 
                    fillOpacity={0.25} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="modisFires" 
                    name="MODIS Upwind Farm Fire Count" 
                    stroke="#FF7722" 
                    strokeWidth={2.5} 
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
            <span className="flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-[#000080]" />
              Historical spikes correlate with periods of high MODIS thermal fire detections and low planetary boundary layer heights.
            </span>
            <span className="font-semibold text-slate-700">Source: CPCB Continuous Monitoring & ISRO INSAT-3D</span>
          </div>
        </div>

        {/* 4. 48-HOUR LOCALIZED PREDICTIVE TRAJECTORY */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0E7A0D]" />
                48-Hour Air Quality Forecast Curve for {location.name}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Physics-Informed Deep Learning Forecast with Diurnal Inversion Cycles
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#0E7A0D] border border-emerald-200">
              High Accuracy Model
            </span>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={location.forecast48h} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="forecastAqiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#dc2626" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="timeLabel" tick={{ fontSize: 10, fill: '#64748b' }} interval={2} />
                <YAxis domain={[100, 500]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    borderColor: '#334155', 
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '12px'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="aqi" 
                  name="Projected AQI" 
                  stroke="#dc2626" 
                  strokeWidth={2.5} 
                  fill="url(#forecastAqiGrad)" 
                />
                <Line 
                  type="monotone" 
                  dataKey="pm25" 
                  name="PM2.5 (µg/m³)" 
                  stroke="#f59e0b" 
                  strokeWidth={1.5} 
                  dot={false} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
