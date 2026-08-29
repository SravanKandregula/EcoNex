import React, { useState } from 'react';
import { 
  Settings, 
  X, 
  CloudSun, 
  Flame, 
  Key, 
  CheckCircle2, 
  RefreshCw, 
  ShieldCheck, 
  Database,
  Info,
  ExternalLink
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  dataSourceMode: 'live_api' | 'simulated_winter';
  setDataSourceMode: (mode: 'live_api' | 'simulated_winter') => void;
  customApiKey: string;
  setCustomApiKey: (key: string) => void;
  onRefresh: (overrideKey?: string) => void;
  isSyncing?: boolean;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  dataSourceMode,
  setDataSourceMode,
  customApiKey,
  setCustomApiKey,
  onRefresh,
  isSyncing,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState(customApiKey);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isEditingKey, setIsEditingKey] = useState(false);

  if (!isOpen) return null;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const newKey = apiKeyInput.trim();
    setCustomApiKey(newKey);
    localStorage.setItem('openweather_api_key', newKey);
    setIsEditingKey(false);
    setSavedSuccess(true);
    onRefresh(newKey);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border-2 border-slate-700 w-full max-w-xl rounded-2xl p-6 text-white shadow-2xl relative overflow-hidden space-y-6">
        
        {/* Subtle top tricolor micro-line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#FF7722] via-white to-[#0E7A0D]" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white">
                Dashboard Telemetry & API Settings
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Configure data authenticity mode & OpenWeather API keys
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSaveSettings} className="space-y-6">
          
          {/* Section 1: Data Mode Selection */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Database className="w-4 h-4" />
              Select Telemetry Data Authenticity Mode
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option A: Real Live API Telemetry */}
              <div
                onClick={() => setDataSourceMode('live_api')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                  dataSourceMode === 'live_api'
                    ? 'bg-emerald-950/60 border-emerald-500 text-white shadow-lg'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-black text-emerald-400 uppercase tracking-wider">
                    <CloudSun className="w-4 h-4" />
                    Real Live API Data
                  </span>
                  {dataSourceMode === 'live_api' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  Fetches <strong>true real-time live AQI & meteorology</strong> for all 14 stations via Open-Meteo & OpenWeather APIs.
                </p>

                <span className="text-[10px] font-bold text-emerald-300 bg-emerald-900/60 px-2 py-0.5 rounded self-start">
                  🟢 Recommended (Original Data)
                </span>
              </div>

              {/* Option B: Simulated Peak Winter Smog */}
              <div
                onClick={() => setDataSourceMode('simulated_winter')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                  dataSourceMode === 'simulated_winter'
                    ? 'bg-amber-950/60 border-amber-500 text-white shadow-lg'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-black text-amber-400 uppercase tracking-wider">
                    <Flame className="w-4 h-4" />
                    Winter Smog Simulation
                  </span>
                  {dataSourceMode === 'simulated_winter' && (
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  Simulates peak November stubble burning emergency scenario (~400+ severe AQI levels).
                </p>

                <span className="text-[10px] font-bold text-amber-300 bg-amber-900/60 px-2 py-0.5 rounded self-start">
                  🟠 Historical Emergency Scenario
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Custom OpenWeather API Key Configuration */}
          <div className="space-y-2 bg-slate-800/60 p-4 rounded-xl border border-slate-700">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-sky-400" />
                Dedicated OpenWeather API Key
              </label>

              <a
                href="https://openweathermap.org/api"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-sky-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <span>OpenWeather Portal</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {customApiKey && !isEditingKey ? (
              /* Configured & Fixed Key State */
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-emerald-500/50">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <span>API Key Configured & Locked</span>
                      <span className="text-[10px] text-slate-400 font-mono">(Fixed)</span>
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      ••••••••••••{customApiKey.slice(-4)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditingKey(true)}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  Change Key
                </button>
              </div>
            ) : (
              /* Input State */
              <div className="space-y-2">
                <p className="text-[11px] text-slate-400">
                  Enter your key once below. It will be permanently fixed and remembered in your browser session.
                </p>

                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="Paste OpenWeather API Key (e.g. 4a8b...)"
                    className="flex-1 text-xs bg-slate-900 border border-slate-700 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
                  />
                  {customApiKey && (
                    <button
                      type="button"
                      onClick={() => setIsEditingKey(false)}
                      className="px-3 py-3 rounded-xl text-xs font-bold bg-slate-800 text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Settings saved locally in browser.
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSyncing}
                className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-[#FF7722] hover:bg-amber-600 text-white shadow-lg transition-all disabled:opacity-60"
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Fetching API Data...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save & Sync Data</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {savedSuccess && (
            <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-700 text-xs text-emerald-300 flex items-center gap-2 animate-bounce">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Settings updated! Synchronized live telemetry across all stations.</span>
            </div>
          )}

        </form>
      </div>
    </div>
  );
};
