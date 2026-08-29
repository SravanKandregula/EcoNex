import React from 'react';
import { 
  ShieldAlert, 
  Satellite, 
  Wind, 
  Sparkles, 
  AlertTriangle, 
  Activity, 
  Sliders, 
  MapPin, 
  RefreshCw, 
  CloudSun,
  BarChart3,
  Database,
  Info,
  UserCheck,
  Shield,
  FileText
} from 'lucide-react';
import { LocationData, NavigationTab, UserRole } from '../types';
import { getAQICategory, getAQIColor } from '../data/delhiLocations';

interface HeaderProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  locations: LocationData[];
  selectedLocation: LocationData | null;
  onSelectLocation: (loc: LocationData) => void;
  onSyncTelemetry?: () => void;
  isSyncing?: boolean;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  onOpenReportGenerator?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  locations,
  selectedLocation,
  onSelectLocation,
  onSyncTelemetry,
  isSyncing,
  userRole,
  setUserRole,
  onOpenReportGenerator,
}) => {
  // Calculate average NCR AQI
  const avgAqi = Math.round(locations.reduce((acc, l) => acc + l.aqi, 0) / locations.length);
  const avgCategory = getAQICategory(avgAqi);
  const avgColor = getAQIColor(avgAqi);
  const severeHotspotCount = locations.filter(l => l.aqi > 400).length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Indian Flag Tricolor Micro-Stripe Accent */}
      <div className="h-[2px] w-full flex">
        <div className="flex-1 bg-[#FF7722]"></div>
        <div className="flex-1 bg-white"></div>
        <div className="flex-1 bg-[#0E7A0D]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between py-3 gap-3">
          
          {/* Brand Logo & Title with Patriotic Accents */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Ashoka Chakra & AI Emblem */}
            <div className="relative flex-shrink-0 w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center shadow-xs">
              <svg className="w-7 h-7 text-[#000080]" viewBox="0 0 100 100" fill="none" stroke="currentColor">
                <circle cx="50" cy="50" r="42" strokeWidth="4" />
                <circle cx="50" cy="50" r="10" strokeWidth="3" />
                {Array.from({ length: 24 }).map((_, i) => {
                  const angle = (i * 360) / 24;
                  const rad = (angle * Math.PI) / 180;
                  const x1 = 50 + 10 * Math.cos(rad);
                  const y1 = 50 + 10 * Math.sin(rad);
                  const x2 = 50 + 42 * Math.cos(rad);
                  const y2 = 50 + 42 * Math.sin(rad);
                  return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1.5" />;
                })}
              </svg>
              <div className="absolute -bottom-1 -right-1 bg-[#FF7722] text-white p-0.5 rounded-full ring-2 ring-white">
                <Sparkles className="w-2.5 h-2.5" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-1">
                  <span>EcoNex</span>
                  <span className="text-[#FF7722]">SIH</span>
                  <span className="text-[#0E7A0D]">2026</span>
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#000080] animate-pulse"></span>
                  CPCB & OpenAQ Intelligence
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Delhi-NCR Air Quality • AI Source Apportionment • 48h Forecast • GRAP Simulator
              </p>
            </div>
          </div>

          {/* Live Telemetry Status Bar & User Role Toggle */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end">
            
            {/* User Role Switcher Toggle (Section 35) */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-extrabold">
              <button
                onClick={() => setUserRole('citizen')}
                className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                  userRole === 'citizen' ? 'bg-[#0E7A0D] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Citizen</span>
              </button>
              <button
                onClick={() => setUserRole('official')}
                className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                  userRole === 'official' ? 'bg-[#000080] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Official</span>
              </button>
            </div>

            {/* Official Report Generator Button */}
            {userRole === 'official' && onOpenReportGenerator && (
              <button
                onClick={onOpenReportGenerator}
                title="Generate Official Environmental Command Report"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-[#000080] text-xs font-bold shadow-xs transition-all"
              >
                <FileText className="w-4 h-4 text-[#000080]" />
                <span className="hidden sm:inline">Generate Report</span>
              </button>
            )}

            {/* NCR Average AQI Card */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs shadow-xs">
              <div className="flex flex-col">
                <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">NCR Avg AQI</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-black text-slate-900">{avgAqi}</span>
                  <span 
                    className="px-1.5 py-0.2 rounded text-[10px] font-bold text-white shadow-xs"
                    style={{ backgroundColor: avgColor }}
                  >
                    {avgCategory}
                  </span>
                </div>
              </div>
            </div>

            {/* Severe Hotspots Alert Badge */}
            <div 
              onClick={() => setActiveTab('alerts')}
              className="cursor-pointer flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-50/80 border border-red-200/90 text-red-700 hover:bg-red-100/90 transition-colors text-xs shadow-xs"
            >
              <ShieldAlert className="w-4 h-4 text-red-600 flex-shrink-0 animate-bounce" />
              <div className="flex flex-col">
                <span className="text-[9px] font-bold uppercase tracking-wider text-red-800">GRAP Stage IV</span>
                <span className="font-semibold text-[11px]">{severeHotspotCount} Severe Hotspots</span>
              </div>
            </div>

            {/* Real-time AQI Telemetry Sync Button */}
            {onSyncTelemetry && (
              <button
                onClick={onSyncTelemetry}
                disabled={isSyncing}
                title="Sync real-time telemetry from live sensors"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold shadow-xs transition-all disabled:opacity-60"
              >
                <CloudSun className="w-4 h-4 text-sky-600 flex-shrink-0" />
                <div className="flex flex-col text-left">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-sky-700">Live API</span>
                  <span className="font-bold text-[11px] flex items-center gap-1">
                    {isSyncing ? (
                      <>
                        <RefreshCw className="w-3 h-3 animate-spin text-sky-600" />
                        <span>Syncing...</span>
                      </>
                    ) : (
                      <span>Sync Real AQI</span>
                    )}
                  </span>
                </div>
              </button>
            )}

          </div>

        </div>

        {/* Navigation Tabs with Complete 9 Nav Items */}
        <nav className="flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-1.5 border-t border-slate-100 no-scrollbar">
          
          {/* Tab 1: Live Pollution Map / Dashboard */}
          <button
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'map'
                ? 'bg-[#FF7722] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Live Pollution Map</span>
          </button>

          {/* Tab 2: Source Identification */}
          <button
            onClick={() => setActiveTab('source_ai')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'source_ai'
                ? 'bg-[#000080] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Source Identification</span>
          </button>

          {/* Tab 3: Forecast */}
          <button
            onClick={() => setActiveTab('forecast')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'forecast'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Forecast</span>
          </button>

          {/* Tab 4: Policy Simulator (Official Only) */}
          {userRole === 'official' && (
            <button
              onClick={() => setActiveTab('policy')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'policy'
                  ? 'bg-[#0E7A0D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Policy Simulator</span>
            </button>
          )}

          {/* Tab 5: Analytics */}
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'analytics'
                ? 'bg-indigo-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Analytics</span>
          </button>

          {/* Tab 6: Satellite (Official Only) */}
          {userRole === 'official' && (
            <button
              onClick={() => setActiveTab('satellite')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'satellite'
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Satellite className="w-3.5 h-3.5" />
              <span>Satellite</span>
            </button>
          )}

          {/* Tab 7: Alerts */}
          <button
            onClick={() => setActiveTab('alerts')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'alerts'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
            <span>Alerts</span>
          </button>

          {/* Tab 8: Data Sources & System Status (Official Only) */}
          {userRole === 'official' && (
            <button
              onClick={() => setActiveTab('sources')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'sources'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>Data Sources & Status</span>
            </button>
          )}

          {/* Tab 9: About */}
          <button
            onClick={() => setActiveTab('about')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'about'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>About</span>
          </button>
        </nav>

      </div>
    </header>
  );
};
