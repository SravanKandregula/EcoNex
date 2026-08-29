import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend, 
  ScatterChart, 
  Scatter, 
  ZAxis 
} from 'recharts';
import { 
  BarChart3, 
  Filter, 
  Layers, 
  TrendingUp, 
  Wind, 
  Thermometer, 
  Droplets, 
  MapPin, 
  Calendar, 
  Download,
  Info
} from 'lucide-react';
import { LocationData, AQICategory } from '../types';
import { getAQIColor, getAQICategory } from '../data/delhiLocations';

interface AnalyticsViewProps {
  locations: LocationData[];
  selectedLocation: LocationData;
  onSelectLocation: (loc: LocationData) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  locations,
  selectedLocation,
  onSelectLocation,
}) => {
  const [selectedStationId, setSelectedStationId] = useState<string>(selectedLocation.id);
  const [selectedPollutant, setSelectedPollutant] = useState<'aqi' | 'pm25' | 'pm10' | 'no2' | 'so2' | 'co'>('aqi');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [dateRange, setDateRange] = useState<'7d' | '14d' | '30d'>('14d');

  // Active Station
  const activeStation = locations.find(l => l.id === selectedStationId) || selectedLocation;

  // Filter locations by selected region
  const filteredLocations = locations.filter(loc => {
    if (selectedRegion === 'delhi') return loc.state === 'Delhi';
    if (selectedRegion === 'ncr') return loc.state !== 'Delhi';
    return true;
  });

  // Historical Trends Data
  const daysCount = dateRange === '7d' ? 7 : dateRange === '14d' ? 14 : 30;
  const historyData = activeStation.historicalTrends.slice(-daysCount);

  // Comparative Station Rankings Data
  const stationComparisonData = filteredLocations
    .map(loc => ({
      name: loc.name,
      aqi: loc.aqi,
      pm25: loc.pollutants.pm25,
      pm10: loc.pollutants.pm10,
      no2: loc.pollutants.no2,
      color: getAQIColor(loc.aqi),
    }))
    .sort((a, b) => b.aqi - a.aqi);

  // Weather vs AQI Scatter Data
  const weatherCorrelationData = locations.map(loc => ({
    name: loc.name,
    aqi: loc.aqi,
    windSpeed: loc.weather.windSpeed,
    humidity: loc.weather.humidity,
    temp: loc.weather.temp,
  }));

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Analytics Header & Controls */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-5 h-5 text-[#000080]" />
            <h2 className="text-xl font-extrabold text-slate-900">
              Delhi-NCR Environmental Analytics & Cross-Station Comparison
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Multi-pollutant time-series, station severity rankings, and meteorology correlation matrix.
          </p>
        </div>

        {/* Global Analytics Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          
          {/* Station Selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            <MapPin className="w-3.5 h-3.5 text-[#000080]" />
            <select
              value={selectedStationId}
              onChange={(e) => {
                setSelectedStationId(e.target.value);
                const loc = locations.find(l => l.id === e.target.value);
                if (loc) onSelectLocation(loc);
              }}
              className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
            >
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} (AQI {loc.aqi})
                </option>
              ))}
            </select>
          </div>

          {/* Pollutant Filter */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            <Layers className="w-3.5 h-3.5 text-[#FF7722]" />
            <select
              value={selectedPollutant}
              onChange={(e: any) => setSelectedPollutant(e.target.value)}
              className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="aqi">AQI Score</option>
              <option value="pm25">PM2.5 (Fine)</option>
              <option value="pm10">PM10 (Coarse)</option>
              <option value="no2">NO2 (Vehicular)</option>
              <option value="so2">SO2 (Industry)</option>
              <option value="co">CO (Biomass)</option>
            </select>
          </div>

          {/* NCR Region Filter */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            <Filter className="w-3.5 h-3.5 text-[#0E7A0D]" />
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="all">All NCR Stations ({locations.length})</option>
              <option value="delhi">Delhi NCT Only</option>
              <option value="ncr">NCR Outer Belt (Noida/Gurugram/GZB)</option>
            </select>
          </div>

          {/* Date Range Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            {(['7d', '14d', '30d'] as const).map(range => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-2.5 py-1 rounded-lg font-extrabold transition-all ${
                  dateRange === range ? 'bg-[#000080] text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                {range === '7d' ? '7D' : range === '14d' ? '14D' : '30D'}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Row 1: Station Severity Comparison & Selected Station Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart A: Multi-Station AQI Severity Ranking */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#FF7722]" />
                Station AQI Comparative Rankings
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Live sensor readings across Delhi-NCR monitoring stations
              </p>
            </div>
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
              Sorted High to Low
            </span>
          </div>

          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stationComparisonData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" domain={[0, 500]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} width={110} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    borderColor: '#334155', 
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '12px'
                  }} 
                />
                <Bar dataKey="aqi" name="AQI Score" radius={[0, 8, 8, 0]} fill="#dc2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: Selected Station Multi-Pollutant Time-Series */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#000080]" />
                {activeStation.name}: Historical {selectedPollutant.toUpperCase()} Trend
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {dateRange === '7d' ? '7-Day' : dateRange === '14d' ? '14-Day' : '30-Day'} verified continuous monitoring trajectory
              </p>
            </div>
            <span className="text-xs font-black text-white px-2.5 py-1 rounded-lg" style={{ backgroundColor: getAQIColor(activeStation.aqi) }}>
              AQI {activeStation.aqi}
            </span>
          </div>

          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historyData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis domain={[0, 500]} tick={{ fontSize: 10, fill: '#64748b' }} />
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
                  name="AQI Score" 
                  stroke="#dc2626" 
                  strokeWidth={3} 
                  dot={{ r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="pm25" 
                  name="PM2.5 (µg/m³)" 
                  stroke="#f59e0b" 
                  strokeWidth={2} 
                  dot={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="pm10" 
                  name="PM10 (µg/m³)" 
                  stroke="#64748b" 
                  strokeWidth={1.5} 
                  strokeDasharray="3 3"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Row 2: Weather vs AQI Correlation Matrix & Summary Cards */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Wind className="w-4 h-4 text-sky-600" />
              Meteorology vs Pollution Dispersion Correlation
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Correlating wind speed (km/h) and relative humidity (%) against ground AQI
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
              High Wind $\rightarrow$ Rapid Dispersion
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              Calm Wind $\rightarrow$ Smog Trapping
            </span>
          </div>
        </div>

        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="windSpeed" name="Wind Speed" unit=" km/h" type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis dataKey="aqi" name="AQI" type="number" domain={[0, 500]} tick={{ fontSize: 11, fill: '#64748b' }} />
              <ZAxis dataKey="humidity" range={[60, 250]} name="Humidity" unit="%" />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3' }} 
                contentStyle={{ 
                  backgroundColor: '#0f172a', 
                  borderColor: '#334155', 
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontSize: '12px'
                }} 
              />
              <Scatter name="NCR Stations" data={weatherCorrelationData} fill="#000080" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
          <Info className="w-4 h-4 text-[#000080] flex-shrink-0 mt-0.5" />
          <span>
            <strong>Atmospheric Dispersion Rule:</strong> Surface wind speeds below 5.0 km/h combined with humidity above 75% correlate with severe nocturnal thermal inversion, causing rapid ground-level particulate accumulation across NCR basins.
          </span>
        </div>
      </div>

    </div>
  );
};
