import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DelhiHeatmap } from './components/DelhiHeatmap';
import { LocationDetailsPanel } from './components/LocationDetailsPanel';
import { PollutionSourceAI } from './components/PollutionSourceAI';
import { Forecast48Hours } from './components/Forecast48Hours';
import { SatelliteImageryViewer } from './components/SatelliteImageryViewer';
import { PolicySimulator } from './components/PolicySimulator';
import { AlertSystem } from './components/AlertSystem';
import { AnalyticsView } from './components/AnalyticsView';
import { DataSourcesView } from './components/DataSourcesView';
import { AboutView } from './components/AboutView';
import { ReportGeneratorModal } from './components/ReportGeneratorModal';
import { SettingsModal } from './components/SettingsModal';
import { DELHI_LOCATIONS, getAQIColor } from './data/delhiLocations';
import { LocationData, MapVisualLayer, NavigationTab, UserRole } from './types';
import { 
  Flame, 
  MapPin, 
  Sparkles, 
  Wind, 
  Satellite, 
  ShieldAlert, 
  Info,
  Layers,
  Clock,
  Sliders,
  Settings,
  CloudSun
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('map');
  const [userRole, setUserRole] = useState<UserRole>('official');
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [locations, setLocations] = useState<LocationData[]>(DELHI_LOCATIONS);
  const [selectedLocation, setSelectedLocation] = useState<LocationData>(DELHI_LOCATIONS[0]); // Anand Vihar
  const [activeLayer, setActiveLayer] = useState<MapVisualLayer>('heat_aqi');
  const [isSyncingTelemetry, setIsSyncingTelemetry] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [dataSourceMode, setDataSourceMode] = useState<'live_api' | 'simulated_winter'>('live_api');
  const [customApiKey, setCustomApiKey] = useState<string>(() => {
    return localStorage.getItem('openweather_api_key') || '';
  });

  // Sync telemetry from Live API or reset to Simulated Scenario
  const handleSyncTelemetry = async (overrideKey?: string) => {
    if (dataSourceMode === 'simulated_winter') {
      setLocations(DELHI_LOCATIONS);
      const resetSelected = DELHI_LOCATIONS.find(l => l.id === selectedLocation.id);
      if (resetSelected) setSelectedLocation(resetSelected);
      return;
    }

    const keyForSync = overrideKey !== undefined ? overrideKey : customApiKey;

    setIsSyncingTelemetry(true);
    try {
      const response = await fetch('/api/weather/sync-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locations, customApiKey: keyForSync }),
      });
      const data = await response.json();
      if (data.locations && Array.isArray(data.locations)) {
        setLocations(data.locations);
        const updatedSelected = data.locations.find((l: LocationData) => l.id === selectedLocation.id);
        if (updatedSelected) setSelectedLocation(updatedSelected);
      }
    } catch (err) {
      console.error('Failed to sync telemetry:', err);
    } finally {
      setIsSyncingTelemetry(false);
    }
  };

  // Trigger telemetry fetch when mode or key changes
  useEffect(() => {
    handleSyncTelemetry();
  }, [dataSourceMode, customApiKey]);

  // Reset activeTab to 'map' if citizen role attempts to view official-only tabs
  useEffect(() => {
    if (userRole === 'citizen' && (activeTab === 'policy' || activeTab === 'satellite' || activeTab === 'sources')) {
      setActiveTab('map');
    }
  }, [userRole, activeTab]);

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans text-slate-900 selection:bg-[#FF7722] selection:text-white relative">
      
      {/* Top Patriotic Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        locations={locations}
        selectedLocation={selectedLocation}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
        onSyncTelemetry={handleSyncTelemetry}
        isSyncing={isSyncingTelemetry}
        userRole={userRole}
        setUserRole={setUserRole}
        onOpenReportGenerator={() => setIsReportModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 space-y-6">

        {/* Live Quick Hotspots Bar */}
        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-red-600 animate-ping" />
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Priority Hotspots:
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {locations.slice(0, 6).map(loc => {
              const isSelected = selectedLocation.id === loc.id;
              const aqiCol = getAQIColor(loc.aqi);
              return (
                <button
                  key={loc.id}
                  onClick={() => {
                    setSelectedLocation(loc);
                    if (activeTab !== 'map' && activeTab !== 'source_ai' && activeTab !== 'forecast' && activeTab !== 'analytics') {
                      setActiveTab('map');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#000080] text-white shadow-xs'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/90'
                  }`}
                >
                  <span>{loc.name}</span>
                  <span 
                    className="px-1.5 py-0.2 rounded text-[10px] font-black text-white"
                    style={{ backgroundColor: aqiCol }}
                  >
                    {loc.aqi}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Interactive Heatmap & Location Causal Deep-Dive */}
        {activeTab === 'map' && (
          <div className="space-y-6">
            <DelhiHeatmap
              locations={locations}
              selectedLocation={selectedLocation}
              onSelectLocation={(loc) => setSelectedLocation(loc)}
              activeLayer={activeLayer}
              setActiveLayer={setActiveLayer}
              dataSourceMode={dataSourceMode}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />

            <LocationDetailsPanel
              location={selectedLocation}
            />
          </div>
        )}

        {/* Tab 2: AI Source Identification */}
        {activeTab === 'source_ai' && (
          <PollutionSourceAI
            locations={locations}
            selectedLocation={selectedLocation}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
            userRole={userRole}
          />
        )}

        {/* Tab 3: 48-Hour Predictive Model */}
        {activeTab === 'forecast' && (
          <Forecast48Hours
            locations={locations}
            selectedLocation={selectedLocation}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
          />
        )}

        {/* Tab 4: Policy Simulator */}
        {activeTab === 'policy' && (
          <PolicySimulator
            locations={locations}
          />
        )}

        {/* Tab 5: Analytics */}
        {activeTab === 'analytics' && (
          <AnalyticsView
            locations={locations}
            selectedLocation={selectedLocation}
            onSelectLocation={(loc) => setSelectedLocation(loc)}
          />
        )}

        {/* Tab 6: Satellite Imagery & Remote Sensing */}
        {activeTab === 'satellite' && (
          <SatelliteImageryViewer
            locations={locations}
          />
        )}

        {/* Tab 7: Hazardous Alerts & Emergency Broadcasts */}
        {activeTab === 'alerts' && (
          <AlertSystem
            locations={locations}
            userRole={userRole}
          />
        )}

        {/* Tab 8: Data Sources & System Status */}
        {activeTab === 'sources' && (
          <DataSourcesView />
        )}

        {/* Tab 9: About */}
        {activeTab === 'about' && (
          <AboutView />
        )}

      </main>

      {/* Floating Bottom Settings Button */}
      <button
        onClick={() => setIsSettingsOpen(true)}
        className="fixed bottom-6 right-6 z-40 p-3.5 bg-slate-900 text-amber-400 hover:text-white hover:bg-slate-800 border-2 border-amber-400 rounded-full shadow-2xl transition-all flex items-center justify-center group"
        title="Configure Dashboard Telemetry & API Settings"
      >
        <Settings className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {/* Settings Modal Drawer */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        dataSourceMode={dataSourceMode}
        setDataSourceMode={setDataSourceMode}
        customApiKey={customApiKey}
        setCustomApiKey={setCustomApiKey}
        onRefresh={handleSyncTelemetry}
        isSyncing={isSyncingTelemetry}
      />

      {/* Official Executive Report Modal Drawer */}
      <ReportGeneratorModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        locations={locations}
        selectedLocation={selectedLocation}
      />

      {/* Patriotic Footer with Disclaimer (Section 43) */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full border-2 border-[#000080] flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-[#000080]" />
            </div>
            <span className="font-bold text-slate-800">
              EcoNex • AI-Driven Pollution Intelligence for Delhi-NCR (SIH 2026)
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-500 font-medium">
            <span>Data sources: CPCB • OpenAQ • Open-Meteo • OpenWeather • ESA Sentinel-5P</span>
          </div>

          {/* Saffron, White, Emerald Accent Pill */}
          <div className="flex items-center gap-1">
            <span className="w-3 h-2 rounded-xs bg-[#FF7722]" />
            <span className="w-3 h-2 rounded-xs bg-slate-300" />
            <span className="w-3 h-2 rounded-xs bg-[#0E7A0D]" />
            <span className="text-[11px] font-bold text-slate-700 ml-1">National Clean Air Programme</span>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 text-[11px] text-slate-400 text-center font-medium">
          Disclaimer: EcoNex provides data-driven environmental intelligence and model estimates. It does not replace official government advisories or regulatory decisions.
        </div>
      </footer>

    </div>
  );
}
