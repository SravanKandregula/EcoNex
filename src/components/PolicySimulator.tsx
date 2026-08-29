import React, { useState } from 'react';
import { 
  Sliders, 
  Sparkles, 
  ShieldCheck, 
  TrendingDown, 
  AlertCircle, 
  CheckCircle2, 
  Truck, 
  Building2, 
  Factory, 
  Wind, 
  RefreshCw, 
  FileCheck2,
  DollarSign
} from 'lucide-react';
import { LocationData, PolicyIntervention } from '../types';
import { INITIAL_POLICIES, getAQICategory, getAQIColor } from '../data/delhiLocations';

interface PolicySimulatorProps {
  locations: LocationData[];
}

export const PolicySimulator: React.FC<PolicySimulatorProps> = ({ locations }) => {
  const [policies, setPolicies] = useState<PolicyIntervention[]>(INITIAL_POLICIES);
  const [isSimulatingAI, setIsSimulatingAI] = useState<boolean>(false);
  const [aiSimulationResult, setAiSimulationResult] = useState<any>(null);

  // Calculate base average AQI
  const baseAvgAqi = Math.round(locations.reduce((acc, l) => acc + l.aqi, 0) / locations.length);

  // Calculate projected AQI based on enacted policies
  const totalEnactedReductionPct = policies
    .filter(p => p.enacted)
    .reduce((sum, p) => sum + p.aqiReductionPct, 0);

  // Apply dampening factor for overlapping interventions
  const effectiveReductionAqi = Math.round((totalEnactedReductionPct * 0.72) * (baseAvgAqi / 100));
  const projectedAvgAqi = Math.max(65, baseAvgAqi - effectiveReductionAqi);
  const projectedCategory = getAQICategory(projectedAvgAqi);
  const projectedColor = getAQIColor(projectedAvgAqi);

  const togglePolicy = (policyId: string) => {
    setPolicies(prev => prev.map(p => {
      if (p.id === policyId) return { ...p, enacted: !p.enacted };
      return p;
    }));
  };

  // Ask AI for comprehensive Policy Simulation & Feasibility Report
  const handleRunAISimulation = async () => {
    setIsSimulatingAI(true);
    try {
      const activeIds = policies.filter(p => p.enacted).map(p => p.id);
      const response = await fetch('/api/gemini/policy-simulator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedPolicies: activeIds,
          currentAqi: baseAvgAqi,
          targetZones: ['Anand Vihar', 'Jahangirpuri', 'Wazirpur', 'Ghaziabad', 'Dwarka'],
        }),
      });
      const data = await response.json();
      if (data.data) {
        setAiSimulationResult(data.data);
      }
    } catch (err) {
      console.error('Error running policy simulation:', err);
    } finally {
      setIsSimulatingAI(false);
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
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#0E7A0D] text-white">
                Decision Support System
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                CAQM / GRAP Action Engine
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              AI Policy Action & GRAP Management Simulator
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Model the atmospheric and health impact of regulatory interventions under the Graded Response Action Plan (GRAP) for Delhi-NCR.
            </p>
          </div>

          <button
            onClick={handleRunAISimulation}
            disabled={isSimulatingAI}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#FF7722] to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg transition-all disabled:opacity-75 self-start md:self-auto"
          >
            {isSimulatingAI ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Simulating Impact via AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Simulate Policy Package via AI</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Real-Time Impact Projection Meter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Baseline AQI */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Current NCR Baseline
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{baseAvgAqi}</span>
            <span className="text-xs font-bold text-red-600">Severe / Very Poor</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Average across all continuous monitoring CAAQMS stations in NCR.
          </p>
        </div>

        {/* Projected AQI After Mitigation */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border-2 border-emerald-300 p-5 shadow-sm">
          <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block mb-1 flex items-center gap-1">
            <TrendingDown className="w-4 h-4 text-[#0E7A0D]" />
            Projected AQI After Enacted Policies
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-950">{projectedAvgAqi}</span>
            <span 
              className="text-xs font-bold px-2 py-0.5 rounded text-white"
              style={{ backgroundColor: projectedColor }}
            >
              {projectedCategory}
            </span>
          </div>
          <p className="text-xs text-emerald-700 font-medium mt-2">
            Estimated net improvement: <strong>-{effectiveReductionAqi} AQI points</strong>
          </p>
        </div>

        {/* Enacted Policy Score */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Active Mitigation Levers
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#000080]">
              {policies.filter(p => p.enacted).length} / {policies.length}
            </span>
            <span className="text-xs font-bold text-slate-600">Interventions Enacted</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Toggle levers below to test combined emission reduction scenarios.
          </p>
        </div>
      </div>

      {/* AI Policy Simulator Result Panel (If Generated) */}
      {aiSimulationResult && (
        <div className="bg-slate-900 rounded-2xl border-2 border-emerald-400 p-6 text-white shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#0E7A0D] text-white flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  AI CAQM Policy Impact Assessment
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Scientific Evaluation & Feasibility Breakdown
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500 text-slate-950">
              Effectiveness Score: {aiSimulationResult.effectivenessScore} / 10
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-800/90 p-3.5 rounded-xl border border-slate-700">
              <span className="text-emerald-400 font-bold block mb-1">Estimated Net AQI Drop</span>
              <span className="text-2xl font-black text-white">-{aiSimulationResult.estimatedAqiReduction} Points</span>
              <span className="text-slate-400 block mt-1">Projected AQI: {aiSimulationResult.projectedAqi}</span>
            </div>

            <div className="bg-slate-800/90 p-3.5 rounded-xl border border-slate-700">
              <span className="text-emerald-400 font-bold block mb-1">Economic Feasibility</span>
              <span className="text-lg font-bold text-white">{aiSimulationResult.economicFeasibility}</span>
              <span className="text-slate-400 block mt-1">Timeline: {aiSimulationResult.implementationTimeline}</span>
            </div>

            <div className="bg-slate-800/90 p-3.5 rounded-xl border border-slate-700">
              <span className="text-emerald-400 font-bold block mb-1">Primary Sectors Reduced</span>
              <ul className="text-slate-300 space-y-0.5">
                {aiSimulationResult.primaryContributorsReduced?.map((item: string, i: number) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-slate-800/70 p-4 rounded-xl border border-slate-700 text-xs space-y-2">
            <span className="text-amber-400 font-bold block text-sm">Strategic Directives for Hotspot Teams:</span>
            {aiSimulationResult.strategicRecommendations?.map((rec: string, i: number) => (
              <div key={i} className="flex items-start gap-2 text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Policy Levers Toggle List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <h3 className="text-base font-extrabold text-slate-900 mb-1">
          GRAP & Emergency Policy Levers Matrix
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Click any intervention to enact or pause enforcement in the simulation model.
        </p>

        <div className="space-y-3">
          {policies.map(policy => (
            <div
              key={policy.id}
              onClick={() => togglePolicy(policy.id)}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                policy.enacted
                  ? 'bg-emerald-50/70 border-[#0E7A0D] shadow-xs'
                  : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 opacity-80'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-1 w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 font-bold transition-colors ${
                  policy.enacted ? 'bg-[#0E7A0D] text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  {policy.enacted ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs">+</span>}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h4 className="text-sm font-bold text-slate-900">
                      {policy.title}
                    </h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800">
                      {policy.grapStage}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FF7722]/15 text-[#FF7722]">
                      {policy.category}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                    {policy.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-2">
                    <span>Feasibility: <strong className="text-slate-800">{policy.feasibility}</strong></span>
                    <span>•</span>
                    <span>Cost Impact: <strong className="text-slate-800">{policy.costImpact}</strong></span>
                    <span>•</span>
                    <span>Target: <strong className="text-slate-800">{policy.targetZones.slice(0, 3).join(', ')}</strong></span>
                  </div>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200 flex-shrink-0">
                <span className="text-xs text-slate-500 font-medium">Est. Reduction</span>
                <span className="text-base sm:text-lg font-black text-[#0E7A0D]">
                  -{policy.aqiReductionPct}% PM
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
