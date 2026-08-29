import React from 'react';
import { 
  Database, 
  CheckCircle2, 
  Activity, 
  Globe, 
  Satellite, 
  Cpu, 
  Server, 
  ShieldCheck, 
  Layers, 
  ExternalLink, 
  Clock, 
  RefreshCw,
  AlertTriangle,
  Info
} from 'lucide-react';
import { ECO_NEX_SYSTEM_SERVICES } from '../services/firebaseService';

export const DataSourcesView: React.FC = () => {
  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. System Status Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                EcoNex Operational System & API Health Status
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Live connection monitoring for ground sensors, weather endpoints, satellites & AI models
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>All Core Services Operational</span>
          </div>
        </div>

        {/* System Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {ECO_NEX_SYSTEM_SERVICES.map((svc, idx) => (
            <div key={idx} className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                  {svc.category === 'Ground Sensor' ? <Globe className="w-3.5 h-3.5 text-emerald-600" /> :
                   svc.category === 'Weather API' ? <Activity className="w-3.5 h-3.5 text-sky-600" /> :
                   svc.category === 'Satellite' ? <Satellite className="w-3.5 h-3.5 text-purple-600" /> :
                   svc.category === 'AI/ML Model' ? <Cpu className="w-3.5 h-3.5 text-amber-600" /> :
                   <Server className="w-3.5 h-3.5 text-[#000080]" />}
                  {svc.serviceName}
                </span>

                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  {svc.status}
                </span>
              </div>

              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                {svc.details}
              </p>

              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200/60 font-semibold">
                <span>Latency: {svc.latencyMs} ms</span>
                <span>Check: {svc.lastCheck}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. "How EcoNex Works" Data Pipeline Flowchart */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 border border-slate-800 space-y-5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#FF7722] via-white to-[#0E7A0D]" />

        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            Data Transparency: The 7-Step EcoNex Processing Pipeline
          </h3>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            How raw atmospheric observations are validated, normalized, and transformed into policy intelligence
          </p>
        </div>

        {/* Pipeline Horizontal Flowchart */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {[
            { step: '01', title: 'Data Ingestion', desc: 'Raw sensors & satellites (OpenAQ, Open-Meteo, Sentinel-5P).' },
            { step: '02', title: 'Data Validation', desc: 'Checks negative values, nulls, and rate limits.' },
            { step: '03', title: 'Unit Normalization', desc: 'Standardizes to µg/m³, mg/m³, °C, and km/h.' },
            { step: '04', title: 'CPCB AQI Engine', desc: 'Calculates Indian CPCB max sub-index score.' },
            { step: '05', title: 'Firestore Sync', desc: 'Persists structured records in Firebase Firestore.' },
            { step: '06', title: 'AI/ML Processing', desc: 'AI atmospheric spike reasoning & 48h forecast.' },
            { step: '07', title: 'Policy Command', desc: 'Displays verified live map & GRAP policy simulations.' },
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 space-y-1 relative">
              <span className="text-[10px] font-black text-amber-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-700">
                STEP {item.step}
              </span>
              <h4 className="text-xs font-bold text-white pt-1">{item.title}</h4>
              <p className="text-[11px] text-slate-300 leading-snug font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Data Source Attribution Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Official Data Source Attribution Ledger
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Transparent documentation of primary data providers, parameters, and update cadences
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 uppercase tracking-wider font-extrabold border-b border-slate-200">
                <th className="p-3">Data Provider</th>
                <th className="p-3">Category</th>
                <th className="p-3">Parameters Provided</th>
                <th className="p-3">Update Cadence</th>
                <th className="p-3">Reference URL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              <tr>
                <td className="p-3 font-bold text-[#000080]">CPCB (Central Pollution Control Board)</td>
                <td className="p-3">Official Indian Reference</td>
                <td className="p-3">PM2.5, PM10, NO2, SO2, CO, O3, Official CAAQMS AQI</td>
                <td className="p-3">Hourly IST Sync</td>
                <td className="p-3">
                  <a href="https://cpcb.nic.in" target="_blank" rel="noreferrer" className="text-sky-600 hover:underline flex items-center gap-1">
                    cpcb.nic.in <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-emerald-700">OpenAQ Network</td>
                <td className="p-3">Global Open Sensor API</td>
                <td className="p-3">PM2.5, PM10, NO2, SO2, CO, O3 ground stations</td>
                <td className="p-3">Real-time / Hourly</td>
                <td className="p-3">
                  <a href="https://openaq.org" target="_blank" rel="noreferrer" className="text-sky-600 hover:underline flex items-center gap-1">
                    openaq.org <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-sky-700">Open-Meteo API</td>
                <td className="p-3">Meteorology & Open Air</td>
                <td className="p-3">Temperature (°C), Humidity (%), Wind Speed (km/h), Direction</td>
                <td className="p-3">Real-time Sync</td>
                <td className="p-3">
                  <a href="https://open-meteo.com" target="_blank" rel="noreferrer" className="text-sky-600 hover:underline flex items-center gap-1">
                    open-meteo.com <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-purple-700">ESA Sentinel-5P TROPOMI</td>
                <td className="p-3">Satellite Remote Sensing</td>
                <td className="p-3">Tropospheric NO2 Column Density</td>
                <td className="p-3">Daily Orbital Overpass (13:42 IST)</td>
                <td className="p-3">
                  <a href="https://sentinels.copernicus.eu" target="_blank" rel="noreferrer" className="text-sky-600 hover:underline flex items-center gap-1">
                    copernicus.eu <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
