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
  Area,
  ReferenceLine 
} from 'recharts';
import { 
  Clock, 
  TrendingUp, 
  Thermometer, 
  Wind, 
  Droplets, 
  Sparkles, 
  AlertTriangle, 
  ShieldAlert, 
  RefreshCw, 
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { LocationData, ForecastPoint, AIForecastResult } from '../types';
import { getAQIColor, getAQICategory } from '../data/delhiLocations';

interface Forecast48HoursProps {
  locations: LocationData[];
  selectedLocation: LocationData;
  onSelectLocation: (loc: LocationData) => void;
}

export const Forecast48Hours: React.FC<Forecast48HoursProps> = ({
  locations,
  selectedLocation,
  onSelectLocation,
}) => {
  const [selectedHourIdx, setSelectedHourIdx] = useState<number>(0);
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [aiForecast, setAiForecast] = useState<AIForecastResult | null>(null);

  const forecastData = selectedLocation.forecast48h;
  const currentSelectedPoint = forecastData[Math.min(forecastData.length - 1, Math.floor(selectedHourIdx / 2))];

  // Request AI 48h Meteorological Synopsis
  const handleGenerateAIForecast = async () => {
    setIsGeneratingAI(true);
    try {
      const response = await fetch('/api/gemini/forecast-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: selectedLocation.name,
          currentAqi: selectedLocation.aqi,
          forecastTrajectory: forecastData.slice(0, 8).map(f => ({ time: f.timeLabel, aqi: f.aqi })),
        }),
      });
      const data = await response.json();
      if (data.data) {
        setAiForecast(data.data);
      }
    } catch (err) {
      console.error('Failed to generate forecast insights:', err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Top Banner with Clean Minimalist Styling */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-xs relative overflow-hidden">
        {/* Subtle top tricolor micro-line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#FF7722] via-white to-[#0E7A0D]" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-teal-600 text-white">
                48-Hour Predictive Model
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Diurnal Inversion Integration
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              48-Hour Air Quality Forecasting Engine
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              High-resolution numerical weather prediction (NWP) combined with atmospheric chemical transport models to project Delhi-NCR pollutant trajectories.
            </p>
          </div>

          {/* Station Selection */}
          <div className="flex flex-col gap-1.5 self-start md:self-auto bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/80">
            <span className="text-[9px] uppercase font-bold text-slate-400">Target Station</span>
            <select
              value={selectedLocation.id}
              onChange={(e) => {
                const loc = locations.find(l => l.id === e.target.value);
                if (loc) onSelectLocation(loc);
              }}
              aria-label="Select Target Station for 48-Hour Forecast"
              className="text-xs font-bold bg-slate-900 text-teal-400 border border-slate-700 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"
            >
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} (AQI {loc.aqi})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Interactive 48-Hour Timeline Slider Hero */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#000080]" />
              Interactive 48-Hour Timeline Explorer
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Scrub across hours to simulate diurnal pollution spikes and nocturnal thermal inversion.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-xl">
            <div className="flex flex-col text-right">
              <span className="text-[10px] text-slate-500 font-bold uppercase">{currentSelectedPoint.timeLabel}</span>
              <span className="text-lg font-black text-slate-900">AQI {currentSelectedPoint.aqi}</span>
            </div>
            <div 
              className="w-3.5 h-3.5 rounded-full"
              style={{ backgroundColor: getAQIColor(currentSelectedPoint.aqi) }}
            />
          </div>
        </div>

        {/* Range Slider */}
        <div className="space-y-2 py-2">
          <input
            type="range"
            min={0}
            max={46}
            step={2}
            value={selectedHourIdx}
            onChange={(e) => setSelectedHourIdx(Number(e.target.value))}
            aria-label="48-hour forecast timeline slider"
            className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#000080]"
          />
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
            <span>Now (0h)</span>
            <span>+12h (Night)</span>
            <span>+24h (Tomorrow Midday)</span>
            <span>+36h (Tomorrow Night)</span>
            <span>+48h (Day 2 End)</span>
          </div>
        </div>

        {/* Selected Hour Telemetry Details Box */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-500 font-bold block text-[10px] uppercase">Category</span>
            <span className="font-extrabold text-slate-900">{currentSelectedPoint.category}</span>
          </div>
          <div>
            <span className="text-slate-500 font-bold block text-[10px] uppercase">Predicted PM2.5</span>
            <span className="font-extrabold text-red-600">{currentSelectedPoint.pm25} µg/m³</span>
          </div>
          <div>
            <span className="text-slate-500 font-bold block text-[10px] uppercase">Wind Trajectory</span>
            <span className="font-extrabold text-slate-900">{currentSelectedPoint.windDir} • {currentSelectedPoint.windSpeed} km/h</span>
          </div>
          <div>
            <span className="text-slate-500 font-bold block text-[10px] uppercase">Thermal Inversion Risk</span>
            <span className={`font-extrabold ${currentSelectedPoint.inversionRisk === 'Severe' ? 'text-red-700 font-black' : currentSelectedPoint.inversionRisk === 'High' ? 'text-orange-600' : 'text-emerald-700'}`}>
              {currentSelectedPoint.inversionRisk}
            </span>
          </div>
          <div>
            <span className="text-slate-500 font-bold block text-[10px] uppercase">Forecast Confidence</span>
            <span className="font-extrabold text-[#0E7A0D]">{currentSelectedPoint.confidence}%</span>
          </div>
        </div>
      </div>

      {/* Interactive Line Chart for 48h Trajectory */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#0E7A0D]" />
              Multi-Pollutant 48-Hour Trajectory Curve
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Hover over points to inspect specific hourly estimates for {selectedLocation.name}
            </p>
          </div>

          {/* AI Synopsis Generator Button */}
          <button
            onClick={handleGenerateAIForecast}
            disabled={isGeneratingAI}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#000080] hover:bg-blue-900 text-white shadow-xs transition-all disabled:opacity-75"
          >
            {isGeneratingAI ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                <span>Simulating Atmosphere with AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Generate AI Meteorological Briefing</span>
              </>
            )}
          </button>
        </div>

        <div className="w-full h-80 sm:h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecastData} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}>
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
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <ReferenceLine y={400} stroke="#dc2626" strokeDasharray="3 3" label={{ value: 'Severe Threshold (400)', fill: '#dc2626', fontSize: 10 }} />
              <ReferenceLine y={300} stroke="#f97316" strokeDasharray="3 3" label={{ value: 'Very Poor Threshold (300)', fill: '#f97316', fontSize: 10 }} />
              <Line 
                type="monotone" 
                dataKey="aqi" 
                name="Projected AQI" 
                stroke="#dc2626" 
                strokeWidth={3.5} 
                dot={{ r: 3, fill: '#dc2626' }}
                activeDot={{ r: 7 }} 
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
                dataKey="no2" 
                name="NO2 (ppb)" 
                stroke="#9333ea" 
                strokeWidth={1.5} 
                strokeDasharray="4 4" 
                dot={false} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Meteorological Insights Card (When Generated) */}
      {aiForecast && (
        <div className="bg-slate-900 rounded-2xl border-2 border-teal-400 p-6 text-white shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-400 text-slate-950 flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  AI 48-Hour Meteorological Briefing
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  CAQM Early Warning System Synopsis
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-black bg-red-950 text-red-400 border border-red-800">
              {aiForecast.grapStageRecommendation}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
            <strong className="text-teal-300">Executive Forecast: </strong>
            {aiForecast.trajectorySummary}
          </p>

          <div className="bg-red-950/40 border border-red-800/60 p-3.5 rounded-xl text-xs flex items-center gap-2.5 text-red-300">
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <div>
              <strong className="text-red-200">Critical Peak Hazard Window: </strong>
              {aiForecast.peakHazardWindow}
            </div>
          </div>

          {/* Meteorological Drivers Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {aiForecast.meteorologicalDrivers.map((driver, idx) => (
              <div key={idx} className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 text-xs">
                <span className="text-teal-300 font-bold block mb-1">{driver.factor}</span>
                <p className="text-slate-300 text-[11px] leading-relaxed">{driver.impact}</p>
              </div>
            ))}
          </div>

          <div className="bg-emerald-950/40 border border-emerald-800/60 p-3 rounded-xl text-xs text-emerald-300 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-200">Citizen Health Advisory: </strong>
              {aiForecast.healthAdvisory}
            </div>
          </div>
        </div>
      )}

      {/* Hourly Key Forecast Cards Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-base font-extrabold text-slate-900 mb-3">
          Key Forecast Checkpoints across next 48 Hours
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {forecastData.filter((_, idx) => idx % 4 === 0).map((pt, i) => (
            <div 
              key={i} 
              className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col justify-between hover:border-slate-400 transition-colors"
            >
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">{pt.timeLabel}</span>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-xl font-black text-slate-900">{pt.aqi}</span>
                  <span 
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: getAQIColor(pt.aqi) }}
                  />
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-200 text-[10px] text-slate-600 space-y-0.5">
                <div>PM2.5: <strong className="text-slate-900">{pt.pm25} µg/m³</strong></div>
                <div>Wind: <strong className="text-slate-900">{pt.windSpeed} km/h</strong></div>
                <div>Risk: <strong className={pt.inversionRisk === 'Severe' ? 'text-red-600 font-bold' : 'text-slate-800'}>{pt.inversionRisk}</strong></div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
