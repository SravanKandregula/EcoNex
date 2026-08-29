import React from 'react';
import { 
  ShieldCheck, 
  Info, 
  Sparkles, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  HeartHandshake,
  ExternalLink,
  Target
} from 'lucide-react';

export const AboutView: React.FC = () => {
  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Homepage Hero Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden space-y-4">
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#FF7722] via-white to-[#0E7A0D]" />

        <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#FF7722]/20 text-[#FF7722] border border-[#FF7722]/30 inline-block">
          SIH 2026 | Clean & Green Technology | Software
        </span>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
          Understand Pollution.<br />
          <span className="text-amber-400">Predict What Comes Next.</span><br />
          Act Smarter.
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-medium leading-relaxed">
          EcoNex transforms real environmental data into actionable pollution intelligence for Delhi-NCR by fusing ground-level CAAQMS telemetry, satellite remote sensing, high-resolution meteorology, and atmospheric AI models.
        </p>
      </div>

      {/* 4 Category Distinctions Card (Section 40) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Target className="w-4 h-4 text-[#000080]" />
            Scientific Data Categories & Rigorous Distinction
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            EcoNex enforces strict separation between actual observations, ML forecasts, model estimates, and simulations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          
          {/* Category 1: Observation */}
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-200/70 px-2 py-0.5 rounded">
              01. OBSERVATION
            </span>
            <h4 className="font-extrabold text-sm text-emerald-900">Direct Physical Measurement</h4>
            <p className="text-emerald-800 text-[11px] leading-relaxed font-medium">
              Actual sensor measurements (PM2.5, PM10, NO2, SO2, CO, Weather) received from CAAQMS / OpenAQ / Open-Meteo monitoring stations.
            </p>
          </div>

          {/* Category 2: Forecast */}
          <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 bg-sky-200/70 px-2 py-0.5 rounded">
              02. FORECAST
            </span>
            <h4 className="font-extrabold text-sm text-sky-900">ML Model Prediction</h4>
            <p className="text-sky-800 text-[11px] leading-relaxed font-medium">
              Physics-informed deep learning projections (6h, 12h, 24h, 48h) accounting for diurnal temperature inversion cycles.
            </p>
          </div>

          {/* Category 3: Source Estimate */}
          <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-purple-950 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-200/70 px-2 py-0.5 rounded">
              03. SOURCE ESTIMATE
            </span>
            <h4 className="font-extrabold text-sm text-purple-900">AI/ML Model Attribution</h4>
            <p className="text-purple-800 text-[11px] leading-relaxed font-medium">
              Model-estimated likely pollution contributors based on chemical ratios, wind vectors, and satellite optical depth.
            </p>
          </div>

          {/* Category 4: Simulation */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-200/70 px-2 py-0.5 rounded">
              04. SIMULATION
            </span>
            <h4 className="font-extrabold text-sm text-amber-900">Hypothetical Policy Impact</h4>
            <p className="text-amber-800 text-[11px] leading-relaxed font-medium">
              What-if policy decision support modeling projected AQI reduction for GRAP interventions (truck bans, anti-smog misting).
            </p>
          </div>

        </div>
      </div>

      {/* Disclaimers & Official Governance */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-xs text-xs text-slate-600 space-y-2">
        <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[#000080]" />
          SIH 2026 Environmental Disclaimer
        </h4>
        <p className="leading-relaxed font-medium">
          EcoNex provides data-driven environmental intelligence and model estimates for decision support and public awareness. It does not replace official government advisories or regulatory decisions issued by the Central Pollution Control Board (CPCB) or the Commission for Air Quality Management (CAQM).
        </p>
      </div>

    </div>
  );
};
