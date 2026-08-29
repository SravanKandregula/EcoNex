import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { 
  Sparkles, 
  Flame, 
  Truck, 
  Building2, 
  Factory, 
  Trash2, 
  Satellite, 
  Wind, 
  RefreshCw, 
  CheckCircle2, 
  ShieldAlert, 
  FileText,
  HelpCircle,
  Shield,
  Send
} from 'lucide-react';
import { LocationData, AIAnalysisResult, UserRole } from '../types';

interface PollutionSourceAIProps {
  locations: LocationData[];
  selectedLocation: LocationData;
  onSelectLocation: (loc: LocationData) => void;
  userRole?: UserRole;
}

export const PollutionSourceAI: React.FC<PollutionSourceAIProps> = ({
  locations,
  selectedLocation,
  onSelectLocation,
  userRole = 'official',
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiReport, setAiReport] = useState<AIAnalysisResult | null>(null);
  const [dispatchedDepts, setDispatchedDepts] = useState<Record<string, { status: 'dispatching' | 'sent'; ticketId: string }>>({});
  const [lastDispatchNotice, setLastDispatchNotice] = useState<{ ticketId: string; department: string; timestamp: string } | null>(null);

  // Colors for source breakdown
  const SOURCE_COLORS = ['#EA580C', '#000080', '#D97706', '#9333EA', '#0E7A0D', '#64748B'];

  const sourcePieData = selectedLocation.sourceBreakdown.map(s => ({
    name: s.source,
    value: s.percentage,
    details: s.details,
  }));

  // Standardized Source Taxonomy with Problems & Solutions
  const aggregatedSourceShares = [
    { 
      source: 'Stubble Burning', 
      avgPct: 32, 
      icon: Flame, 
      color: '#EA580C',
      problems: 'PM2.5, smoke, smog, poor visibility',
      solutions: 'Satellite fire detection, residue management, biofuel/compost'
    },
    { 
      source: 'Vehicles & Heavy Transit', 
      avgPct: 31, 
      icon: Truck, 
      color: '#000080',
      problems: 'PM, NOx, CO, traffic emissions',
      solutions: 'EVs, better public transport, emission checks, smart traffic control'
    },
    { 
      source: 'Road Dust & Silt', 
      avgPct: 18, 
      icon: Building2, 
      color: '#D97706',
      problems: 'Mainly PM10, respiratory problems',
      solutions: 'Road cleaning, paving, construction dust control, greenery'
    },
    { 
      source: 'Industrial Boilers & DG Sets', 
      avgPct: 13, 
      icon: Factory, 
      color: '#9333EA',
      problems: 'PM, SOx, NOx, toxic emissions',
      solutions: 'Cleaner fuels, emission filters, CEMS, reduce diesel-generator use'
    },
    { 
      source: 'Municipal & Biomass Burning', 
      avgPct: 6, 
      icon: Trash2, 
      color: '#0E7A0D',
      problems: 'Smoke, PM, toxic gases',
      solutions: 'Waste segregation, recycling, composting, strict ban on open burning'
    },
  ];

  const getSourceTaxonomy = (sourceName: string) => {
    const name = sourceName.toLowerCase();
    if (name.includes('stubble') || name.includes('farm') || name.includes('agricultural')) {
      return aggregatedSourceShares[0];
    }
    if (name.includes('vehicular') || name.includes('vehicle') || name.includes('traffic') || name.includes('freight') || name.includes('transit') || name.includes('bus') || name.includes('truck')) {
      return aggregatedSourceShares[1];
    }
    if (name.includes('dust') || name.includes('silt') || name.includes('construction') || name.includes('soil')) {
      return aggregatedSourceShares[2];
    }
    if (name.includes('industrial') || name.includes('boiler') || name.includes('stack') || name.includes('dg') || name.includes('furnace')) {
      return aggregatedSourceShares[3];
    }
    return aggregatedSourceShares[4];
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/gemini/source-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: selectedLocation.name,
          aqi: selectedLocation.aqi,
          pm25: selectedLocation.pollutants.pm25,
          pm10: selectedLocation.pollutants.pm10,
          no2: selectedLocation.pollutants.no2,
          so2: selectedLocation.pollutants.so2,
          co: selectedLocation.pollutants.co,
          windSpeed: `${selectedLocation.weather.windSpeed} km/h`,
          windDirection: selectedLocation.weather.windDirection,
          satelliteAod: selectedLocation.satelliteMetrics.insat3dAod,
          fireCount: selectedLocation.satelliteMetrics.viirsActiveFires50km * 10,
        }),
      });
      const data = await response.json();
      if (data.data) {
        setAiReport(data.data);
      }
    } catch (err) {
      console.error('Error generating AI source report:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const getDepartmentMapping = (sourceName: string) => {
    const name = sourceName.toLowerCase();
    if (name.includes('stubble') || name.includes('farm') || name.includes('agricultural')) {
      return {
        mainCategory: 'Agriculture / Crop-residue management',
        department: 'Ministry of Agriculture & Farmers Welfare',
        actionRequired: 'Deploy Satellite Stubble Monitoring & Direct Enforcement to District Collectors.',
        icon: Flame,
      };
    }
    if (name.includes('vehicular') || name.includes('vehicle') || name.includes('traffic') || name.includes('freight') || name.includes('transit') || name.includes('bus') || name.includes('truck')) {
      return {
        mainCategory: 'Transport / Road transport',
        department: 'Ministry of Road Transport & Highways (MoRTH)',
        actionRequired: 'Enforce Traffic Diversions, Truck Entry Bans & Anti-Pollution PUC Checks.',
        icon: Truck,
      };
    }
    if (name.includes('dust') || name.includes('silt') || name.includes('construction') || name.includes('soil')) {
      return {
        mainCategory: 'Urban environment / Roads & municipal services',
        department: 'Ministry of Housing & Urban Affairs (MoHUA) / Local Municipal Bodies (MCD/NDMC)',
        actionRequired: 'Deploy High-Capacity Mechanical Sweepers, Water Sprinklers & Anti-Smog Guns.',
        icon: Building2,
      };
    }
    if (name.includes('industrial') || name.includes('boiler') || name.includes('stack') || name.includes('dg') || name.includes('furnace')) {
      return {
        mainCategory: 'Industries / Industrial emissions',
        department: 'Ministry of Environment, Forest & Climate Change (MoEFCC) + Ministry of Power / State Pollution Control Boards (DPCC/UPPCB/HSPCB)',
        actionRequired: 'Issue Closure Notices to Non-Compliant Stacks & Inspect Diesel Generator Units.',
        icon: Factory,
      };
    }
    return {
      mainCategory: 'Municipal waste management / Waste burning',
      department: 'Ministry of Housing & Urban Affairs (MoHUA) for municipal waste; MoEFCC for environmental regulation',
      actionRequired: 'Zero-Tolerance Open Garbage Burning Patrol & Landfill Methane Flaring Control.',
      icon: Trash2,
    };
  };

  const handleSendDepartmentRequest = (sourceKey: string, departmentName: string) => {
    const randomTicket = `CAQM-DISPATCH-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setDispatchedDepts(prev => ({
      ...prev,
      [sourceKey]: { status: 'dispatching', ticketId: randomTicket }
    }));

    setTimeout(() => {
      setDispatchedDepts(prev => ({
        ...prev,
        [sourceKey]: { status: 'sent', ticketId: randomTicket }
      }));
      setLastDispatchNotice({
        ticketId: randomTicket,
        department: departmentName,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      });
    }, 800);
  };

  return (
    <div className="space-y-6">

      {/* Top Hero Banner with Indian Flag Accent & Header */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#FF7722] via-white to-[#0E7A0D]" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#FF7722] text-white shadow-xs">
                AI Source Apportionment
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                Satellite Ground-Truthing
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              AI-Driven Pollution Source Identification
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Classified area representation for {selectedLocation.name} ({selectedLocation.zone}, {selectedLocation.state}) with targeted problems, interventions & departmental dispatches.
            </p>
          </div>

          {/* Station Selector */}
          <div className="flex flex-col gap-1.5 self-start md:self-auto bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/80">
            <span className="text-[9px] uppercase font-bold text-slate-400">Target Area / Station</span>
            <select
              value={selectedLocation.id}
              onChange={(e) => {
                const loc = locations.find(l => l.id === e.target.value);
                if (loc) onSelectLocation(loc);
              }}
              aria-label="Select Target Station for AI Source Apportionment"
              className="text-xs font-bold bg-slate-900 text-amber-400 border border-slate-700 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"
            >
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} — {loc.zone} (AQI {loc.aqi})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid: Pie Chart Apportionment & Breakdown Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Apportionment Pie Chart (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Source Apportionment: {selectedLocation.name}
              </h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                AQI {selectedLocation.aqi}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Area Classification: <strong>{selectedLocation.zone} ({selectedLocation.state})</strong>
            </p>

            <div className="w-full h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourcePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ value }) => `${value}%`}
                  >
                    {sourcePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={SOURCE_COLORS[index % SOURCE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155', 
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '12px'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Primary Driver Summary */}
          <div className="mt-4 p-3.5 bg-amber-500/10 border border-amber-200 rounded-xl">
            <span className="text-[10px] uppercase font-bold text-amber-800 block">Dominant Local Driver in {selectedLocation.name}</span>
            <p className="text-xs font-bold text-slate-900 mt-0.5">
              {selectedLocation.primarySource}
            </p>
          </div>
        </div>

        {/* Right Column: Source Fractions & Explanations with Problems & Solutions */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {selectedLocation.name} Sectoral Classification & Action Plan
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Classified environmental hazards and mitigation strategies for {selectedLocation.zone}
                </p>
              </div>
              <button
                onClick={handleGenerateReport}
                disabled={isGenerating}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#FF7722] hover:bg-amber-600 text-white shadow-xs transition-all disabled:opacity-70 flex-shrink-0"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Run AI Synthesis</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3">
              {selectedLocation.sourceBreakdown.map((item, idx) => {
                const tax = getSourceTaxonomy(item.source);
                const Icon = tax.icon;
                return (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 hover:bg-slate-100/80 transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-6 h-6 rounded-md flex items-center justify-center text-white flex-shrink-0"
                          style={{ backgroundColor: tax.color }}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <h4 className="text-xs font-extrabold text-slate-900">
                          {tax.source} <span className="text-slate-500 font-normal">({item.source})</span>
                        </h4>
                      </div>

                      <span className="text-xs font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {item.percentage}% Share
                      </span>
                    </div>

                    {/* Problems */}
                    <div className="bg-red-50/70 border border-red-200/80 rounded-lg p-2 text-[11px] text-red-950 flex items-start gap-1.5 font-medium">
                      <span className="font-extrabold text-red-700 uppercase text-[9px] flex-shrink-0 bg-red-100 px-1.5 py-0.5 rounded">
                        Problems:
                      </span>
                      <span>{tax.problems}</span>
                    </div>

                    {/* Solutions */}
                    <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-lg p-2 text-[11px] text-emerald-950 flex items-start gap-1.5 font-medium">
                      <span className="font-extrabold text-emerald-700 uppercase text-[9px] flex-shrink-0 bg-emerald-100 px-1.5 py-0.5 rounded">
                        Solutions:
                      </span>
                      <span>{tax.solutions}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ground-Truthing Satellite Checkpoints */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
            <span className="flex items-center gap-1 text-[#000080] font-bold">
              <Satellite className="w-3.5 h-3.5" />
              Sentinel-5P NO2: {selectedLocation.satelliteMetrics.sentinel5pNo2Column} × 10¹⁵ molec/cm²
            </span>
            <span className="flex items-center gap-1 text-[#EA580C] font-bold">
              <Flame className="w-3.5 h-3.5" />
              MODIS Active Fire Count (50km): {selectedLocation.satelliteMetrics.viirsActiveFires50km}
            </span>
          </div>
        </div>

      </div>

      {/* OFFICIAL COMMAND ONLY: Department Action Request Module (Section 35 & User Request) */}
      {userRole === 'official' && (
        <div className="bg-slate-900 rounded-2xl border-2 border-[#000080] p-6 text-white shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#000080] text-white flex items-center justify-center font-black shadow-md">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  Inter-Agency Departmental Action Dispatch
                  <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                    Official Command Only
                  </span>
                </h3>
                <p className="text-xs text-slate-300 font-medium">
                  Direct immediate enforcement dispatches to responsible Central Ministries & State Pollution Control Boards for <strong>{selectedLocation.name} ({selectedLocation.zone})</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Dispatch Cards for Each Identified Source */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedLocation.sourceBreakdown.map((item, idx) => {
              const deptInfo = getDepartmentMapping(item.source);
              const Icon = deptInfo.icon;
              const isDispatched = dispatchedDepts[item.source];

              return (
                <div key={idx} className="bg-slate-800/90 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between space-y-3 relative overflow-hidden">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                        {deptInfo.mainCategory}
                      </span>
                      <span className="text-xs font-bold text-white bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                        {item.percentage}% Share
                      </span>
                    </div>

                    <h4 className="text-sm font-extrabold text-white flex items-center gap-1.5 pt-1">
                      <Icon className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      {item.source}
                    </h4>

                    <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-700/60 space-y-1">
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Responsible Ministry / Department</span>
                      <p className="text-xs font-bold text-emerald-300">
                        {deptInfo.department}
                      </p>
                    </div>

                    <p className="text-[11px] text-slate-300 leading-snug font-medium">
                      <strong>Enforcement Action:</strong> {deptInfo.actionRequired}
                    </p>
                  </div>

                  {/* Action Dispatch Button */}
                  <button
                    onClick={() => handleSendDepartmentRequest(item.source, deptInfo.department)}
                    disabled={isDispatched?.status === 'dispatching' || isDispatched?.status === 'sent'}
                    className={`w-full py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                      isDispatched?.status === 'sent'
                        ? 'bg-emerald-600 text-white cursor-default'
                        : isDispatched?.status === 'dispatching'
                        ? 'bg-amber-600 text-white animate-pulse'
                        : 'bg-[#FF7722] hover:bg-amber-600 text-white shadow-md'
                    }`}
                  >
                    {isDispatched?.status === 'sent' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-white" />
                        <span>Request Dispatched ({isDispatched.ticketId})</span>
                      </>
                    ) : isDispatched?.status === 'dispatching' ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>Dispatching to Department...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Immediate Action Request</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Dispatch Confirmation Banner */}
          {lastDispatchNotice && (
            <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-100 text-xs flex items-start justify-between gap-3 animate-fadeIn">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-extrabold text-sm text-emerald-300">
                    Immediate Action Request Transmitted Successfully
                  </h4>
                  <p className="leading-relaxed">
                    Ticket <strong>{lastDispatchNotice.ticketId}</strong> generated for <strong>{lastDispatchNotice.department}</strong> regarding pollution driver in <strong>{selectedLocation.name} ({selectedLocation.zone})</strong>. Sent at {lastDispatchNotice.timestamp}.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* AI Comprehensive Synthesis Report Card (If Generated) */}
      {aiReport && (
        <div className="bg-slate-900 rounded-2xl border-2 border-amber-400 p-6 text-white shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  AI Emission Apportionment Briefing for {selectedLocation.name}
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Autonomous Root Cause Analysis & Inter-Agency Advisory
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-500 text-slate-950">
                Confidence: {aiReport.confidenceScore}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/90 p-4 rounded-xl border border-slate-700">
              <span className="text-amber-400 text-xs font-bold uppercase tracking-wider block mb-1">
                Primary Contributor
              </span>
              <p className="text-sm font-black text-white">
                {aiReport.primarySource}
              </p>
            </div>

            <div className="bg-slate-800/90 p-4 rounded-xl border border-slate-700 md:col-span-2">
              <span className="text-amber-400 text-xs font-bold uppercase tracking-wider block mb-1">
                Spike Diagnostics & Meteorology
              </span>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {aiReport.spikeReasoning}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="text-slate-200">
                <strong className="text-emerald-300">Satellite Sensor Verification: </strong>
                {aiReport.satelliteVerification}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <Wind className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
              <p className="text-slate-200">
                <strong className="text-sky-300">Inversion & Stagnation Factors: </strong>
                {aiReport.meteorologicalTrapping}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <p className="text-slate-200">
                <strong className="text-rose-300">Targeted GRAP Policy Action: </strong>
                {aiReport.immediatePolicyAction}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Regional Macro Averages & Comparative Benchmark */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              NCR Macro Baseline: Average Seasonal Sector Contributions
            </h3>
            <p className="text-xs text-slate-500">
              Aggregated across 38 Continuous Ambient Air Quality Monitoring Stations (CAAQMS) during winter post-harvest phase.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-xl bg-slate-100 text-[#000080] border border-slate-200 self-start sm:self-auto">
            NCR Seasonal Benchmark
          </span>
        </div>

        {/* Donut Chart & Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Donut Chart matching user image */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-2 bg-slate-50/50 rounded-2xl border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-500 mb-1">
              Physics-Informed Chemical Mass Balance
            </span>

            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={aggregatedSourceShares.map(item => ({ name: item.source, value: item.avgPct }))}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ value }) => `${value}%`}
                  >
                    {aggregatedSourceShares.map((entry, index) => (
                      <Cell key={`macro-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155', 
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '12px'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sector Breakdown Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {aggregatedSourceShares.map((agg, idx) => {
              const Icon = agg.icon;
              return (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                      style={{ backgroundColor: agg.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{agg.source}</h4>
                      <span className="text-[10px] text-slate-500">Seasonal baseline share</span>
                    </div>
                  </div>
                  <span className="text-lg font-black text-slate-900 ml-2">
                    {agg.avgPct}%
                  </span>
                </div>
              );
            })}
          </div>

        </div>
      </div>

    </div>
  );
};
