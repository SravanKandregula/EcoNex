import React, { useState } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Bell, 
  Send, 
  CheckCircle2, 
  Flame, 
  HeartPulse, 
  Activity, 
  Radio, 
  Volume2, 
  Sparkles,
  MapPin,
  Car,
  Ban
} from 'lucide-react';
import { LocationData, HazardAlert, UserRole } from '../types';
import { INITIAL_ALERTS } from '../data/delhiLocations';

interface AlertSystemProps {
  locations: LocationData[];
  userRole?: UserRole;
}

export const AlertSystem: React.FC<AlertSystemProps> = ({ locations, userRole = 'citizen' }) => {
  const [alerts, setAlerts] = useState<HazardAlert[]>(INITIAL_ALERTS);
  const [sentBroadcast, setSentBroadcast] = useState<boolean>(false);
  const [customAlertText, setCustomAlertText] = useState<string>('');

  const severeHotspots = locations.filter(l => l.aqi > 400);

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAlertText.trim()) return;

    const newAlert: HazardAlert = {
      id: `alert-${Date.now()}`,
      severity: 'Critical',
      title: 'Emergency Citizen Air Alert (Broadcast Issued)',
      location: 'Delhi-NCR Red Zones (Anand Vihar, Wazirpur, Jahangirpuri, Ghaziabad)',
      currentAqi: 445,
      timestamp: 'Just Now',
      message: customAlertText,
      actionRequired: 'Stay indoors, keep N95 masks ready, and avoid physical exertion outdoors.',
      affectedPopulation: 'All NCR Residents',
      grapLevel: 'GRAP Stage IV Active',
    };

    setAlerts([newAlert, ...alerts]);
    setCustomAlertText('');
    setSentBroadcast(true);
    setTimeout(() => setSentBroadcast(false), 4000);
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
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-red-600 text-white animate-pulse">
                Emergency Alert System
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                GRAP Stage IV (Severe+) Triggered
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Hazardous Conditions & Emergency Air Alerts
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Real-time emergency broadcast dissemination and health protection advisories for Delhi-NCR citizens, schools, and hospitals.
            </p>
          </div>

          <div className="bg-red-950/80 border border-red-800/80 p-2.5 rounded-xl flex items-center gap-3">
            <Radio className="w-5 h-5 text-red-400 animate-pulse" />
            <div>
              <span className="text-[9px] uppercase font-bold text-red-300">Active Alert Status</span>
              <div className="text-xs font-black text-white">{severeHotspots.length} Red-Alert Hotspots</div>
            </div>
          </div>
        </div>
      </div>

      {/* TODAY'S CAUTION (Section 38 & User Request) */}
      <div className="bg-gradient-to-r from-red-500/10 via-amber-500/10 to-red-500/10 border-2 border-red-500 rounded-2xl p-5 sm:p-6 shadow-md relative overflow-hidden space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-red-200/80 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center font-black shadow-md animate-pulse">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                Today's Caution
                <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded bg-red-600 text-white shadow-xs">
                  Urgent Advisory
                </span>
              </h3>
              <p className="text-xs text-slate-600 font-medium">
                High-priority health & travel advisory based on live sensor telemetry
              </p>
            </div>
          </div>
          <span className="text-xs font-black px-3 py-1 rounded-xl bg-red-100 text-red-900 border border-red-300 self-start sm:self-auto">
            Highest AQI Recorded: Anand Vihar (268 - Poor/Severe)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Vehicle Caution */}
          <div className="p-4 rounded-xl bg-white border border-red-200 shadow-xs flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-100 text-red-700 flex items-center justify-center flex-shrink-0 font-bold text-lg">
              🚗
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-red-950 uppercase tracking-wide">
                Vehicle Restriction Caution — Anand Vihar
              </h4>
              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                <strong>Do not prefer using vehicles</strong>. Vehicles should be used <strong>only for emergency purposes in Anand Vihar</strong> because the <strong>HIGHEST AQI (268)</strong> in Delhi-NCR has been recorded here today.
              </p>
            </div>
          </div>

          {/* Travel Caution */}
          <div className="p-4 rounded-xl bg-white border border-red-200 shadow-xs flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0 font-bold text-lg">
              🚷
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide">
                Travel Avoidance Warning
              </h4>
              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                <strong>Do not prefer traveling to Anand Vihar</strong> today because it contains heavy localized particulate pollution and toxic smog buildup. Non-essential travel to this location should be completely avoided.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* GRAP Stage Status Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stage I */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-slate-500">Stage I (Poor)</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-800">AQI 201-300</span>
          </div>
          <span className="text-sm font-bold text-slate-800 block">Dust Suppression</span>
          <p className="text-xs text-slate-500 mt-1">Water sprinkling, anti-smog guns at construction sites &gt;500 sq.m.</p>
        </div>

        {/* Stage II */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-slate-500">Stage II (Very Poor)</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">AQI 301-400</span>
          </div>
          <span className="text-sm font-bold text-slate-800 block">Traffic & DG Curbs</span>
          <p className="text-xs text-slate-500 mt-1">Ban on diesel generator sets, enhanced parking fees, increased metro frequency.</p>
        </div>

        {/* Stage III */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-bold text-slate-500">Stage III (Severe)</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-900">AQI 401-450</span>
          </div>
          <span className="text-sm font-bold text-slate-800 block">Construction Moratorium</span>
          <p className="text-xs text-slate-500 mt-1">Ban on BS-III petrol & BS-IV diesel 4-wheelers, closure of primary schools.</p>
        </div>

        {/* Stage IV - ACTIVE */}
        <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl border-2 border-red-500 p-4 shadow-md ring-2 ring-red-400">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-black text-red-800">Stage IV (Severe+)</span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-red-600 text-white animate-pulse">ACTIVE NOW</span>
          </div>
          <span className="text-sm font-extrabold text-red-950 block">Truck Entry Ban & 50% WFH</span>
          <p className="text-xs text-red-800 mt-1">Ban on non-essential diesel commercial trucks, complete construction halt, online classes.</p>
        </div>
      </div>

      {/* Citizen Health Protection Guidelines */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <h3 className="text-base font-extrabold text-slate-900 mb-1 flex items-center gap-2">
          <HeartPulse className="w-5 h-5 text-red-600" />
          Health Protection Protocol for Severe Air Emergency
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Mandated by Public Health Authorities for Delhi-NCR residents.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-slate-900 block mb-1">🫁 Vulnerable Groups</span>
            <p className="text-xs text-slate-600 leading-relaxed">
              Children, pregnant women, elderly individuals, and patients with asthma or cardiac diseases should strictly remain indoors with air purifiers active.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-slate-900 block mb-1">😷 Mask Specification</span>
            <p className="text-xs text-slate-600 leading-relaxed">
              Standard surgical/cloth masks do not filter fine PM2.5. Wear certified N95 or FFP2 respirators with proper facial seal when outdoors.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-slate-900 block mb-1">🏃 Outdoor Exertion</span>
            <p className="text-xs text-slate-600 leading-relaxed">
              Suspend all early morning jogging, outdoor cycling, and sports. Deep inhalation during exercise multiplies toxic particulate absorption by up to 5x.
            </p>
          </div>
        </div>
      </div>

      {/* Active Alerts List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Active Hazard Warnings & Emergency Bulletins
            </h3>
            <p className="text-xs text-slate-500">
              Generated continuously from CAQM sensor networks and satellite overpasses.
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-800">
            {alerts.length} Active Bulletins
          </span>
        </div>

        <div className="space-y-3">
          {alerts.map(alert => (
            <div 
              key={alert.id}
              className={`p-4 rounded-2xl border-2 transition-all ${
                alert.severity === 'Critical'
                  ? 'bg-red-50/60 border-red-400'
                  : alert.severity === 'Severe'
                  ? 'bg-orange-50/60 border-orange-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider text-white ${
                    alert.severity === 'Critical' ? 'bg-red-700' : 'bg-orange-600'
                  }`}>
                    {alert.severity}
                  </span>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {alert.title}
                  </h4>
                </div>
                <span className="text-xs text-slate-500 font-medium">{alert.timestamp}</span>
              </div>

              <p className="text-xs text-slate-700 font-medium leading-relaxed mb-3">
                {alert.message}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white/80 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 font-bold block text-[10px] uppercase">Action Directed:</span>
                  <span className="text-slate-800 font-semibold">{alert.actionRequired}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block text-[10px] uppercase">Target Zone / Population:</span>
                  <span className="text-slate-800 font-semibold">{alert.location} ({alert.affectedPopulation})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Citizen Broadcast Alert Trigger Form (Simulation for Officials Only) */}
      {userRole === 'official' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 sm:p-6 text-white shadow-xl">
          <div className="flex items-center gap-2 mb-2">
            <Volume2 className="w-5 h-5 text-[#FF7722]" />
            <h3 className="text-base font-extrabold text-white">
              Simulate Emergency Broadcast / Push Alert
            </h3>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            Test CAQM emergency public safety push message dispatch to NCR citizen mobile network.
          </p>

          <form onSubmit={handleSendBroadcast} className="space-y-3">
            <textarea
              value={customAlertText}
              onChange={(e) => setCustomAlertText(e.target.value)}
              rows={2}
              placeholder="Type custom emergency safety notification (e.g., Toxic haze peaking over Anand Vihar. Avoid morning commute)..."
              className="w-full text-xs bg-slate-800 border border-slate-700 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF7722]"
            />

            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400">
                Simulates automated SMS / Emergency Push Notification.
              </span>

              <button
                type="submit"
                disabled={!customAlertText.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#FF7722] hover:bg-amber-600 text-white shadow-md transition-all disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Issue Broadcast Alert</span>
              </button>
            </div>

            {sentBroadcast && (
              <div className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700 text-xs text-emerald-300 flex items-center gap-2 animate-bounce">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Emergency broadcast notification dispatched across Delhi-NCR network.</span>
              </div>
            )}
          </form>
        </div>
      )}

    </div>
  );
};
