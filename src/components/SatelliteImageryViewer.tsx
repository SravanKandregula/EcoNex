import React, { useState } from 'react';
import { 
  Satellite, 
  Flame, 
  Calendar, 
  Layers, 
  Eye, 
  Sparkles, 
  CheckCircle2, 
  Compass, 
  Info,
  TrendingDown
} from 'lucide-react';
import { LocationData } from '../types';

interface SatelliteImageryViewerProps {
  locations: LocationData[];
}

export const SatelliteImageryViewer: React.FC<SatelliteImageryViewerProps> = ({ locations }) => {
  const [selectedSeason, setSelectedSeason] = useState<'current' | 'stubble_peak' | 'post_monsoon' | 'winter_inversion'>('stubble_peak');
  const [satelliteProduct, setSatelliteProduct] = useState<'sentinel5p' | 'modis_viirs' | 'insat3d'>('sentinel5p');
  const [opacity, setOpacity] = useState<number>(85);

  const seasonDescriptions = {
    current: {
      title: 'Current Real-Time Overpass (Today 13:42 IST)',
      aodAvg: '0.98 AOD',
      fireDetections: '820 Active Farm Fires (Punjab-Haryana-UP)',
      no2Column: '16.8 × 10¹⁵ molec/cm²',
      summary: 'Moderate to high transboundary stubble smoke influx combined with localized calm surface winds over Delhi-NCR.'
    },
    stubble_peak: {
      title: 'Peak Agricultural Stubble Burning Window (Nov 01 - Nov 15)',
      aodAvg: '1.42 AOD',
      fireDetections: '3,840 Active Farm Fires (MODIS Daily Count)',
      no2Column: '24.2 × 10¹⁵ molec/cm²',
      summary: 'Extreme transboundary aerosol loading. Thick biomass burning plumes transported downwind via strong 315° north-westerly wind corridor directly into Delhi-NCR basin.'
    },
    winter_inversion: {
      title: 'Severe Winter Inversion & Dense Smog Phase (Dec 15 - Jan 10)',
      aodAvg: '1.18 AOD',
      fireDetections: '120 Active Farm Fires',
      no2Column: '22.6 × 10¹⁵ molec/cm²',
      summary: 'Severe ground-level trapping caused by nighttime boundary layer collapse (<150m) and near-zero wind dispersion (<3 km/h).'
    },
    post_monsoon: {
      title: 'Post-Monsoon Clean Atmosphere Baseline (August - September)',
      aodAvg: '0.24 AOD',
      fireDetections: '18 Active Farm Fires',
      no2Column: '4.8 × 10¹⁵ molec/cm²',
      summary: 'Cleanest baseline window in NCR. Wet scavenging washed out particulates, and active vertical convection dispersed ground emissions.'
    }
  };

  const currentSeasonData = seasonDescriptions[selectedSeason];

  return (
    <div className="space-y-6">

      {/* Hero Header with Clean Minimalist Styling */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-xs relative overflow-hidden">
        {/* Subtle top tricolor micro-line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#FF7722] via-white to-[#0E7A0D]" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-purple-600 text-white">
                Earth Observation Integration
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                ISRO INSAT-3D • ESA Sentinel-5P • NASA MODIS
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Historical & Real-Time Satellite Imagery Analysis
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Leveraging multi-spectral satellite remote sensing to track transboundary stubble smoke plumes, tropospheric NO2 columns, and aerosol optical depth trends.
            </p>
          </div>
        </div>
      </div>

      {/* Control Panel: Season Selector & Product Toggle */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          
          {/* Season Toggle */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
              Select Historical Season / Telemetry Snapshot
            </span>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'current', label: 'Live Telemetry' },
                { id: 'stubble_peak', label: 'Peak Stubble Season (Nov)' },
                { id: 'winter_inversion', label: 'Winter Inversion Smog (Dec-Jan)' },
                { id: 'post_monsoon', label: 'Clean Monsoon Baseline (Aug)' },
              ].map(s => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSeason(s.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedSeason === s.id
                      ? 'bg-[#000080] text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Product Toggle */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
              Satellite Sensor Product
            </span>
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => setSatelliteProduct('sentinel5p')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  satelliteProduct === 'sentinel5p' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                Sentinel-5P NO2
              </button>
              <button
                onClick={() => setSatelliteProduct('modis_viirs')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  satelliteProduct === 'modis_viirs' ? 'bg-[#FF7722] text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                MODIS Farm Fires
              </button>
              <button
                onClick={() => setSatelliteProduct('insat3d')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  satelliteProduct === 'insat3d' ? 'bg-[#0E7A0D] text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                INSAT-3D AOD
              </button>
            </div>
          </div>
        </div>

        {/* Selected Season Metrics Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Scenario</span>
            <span className="text-xs font-black text-slate-900">{currentSeasonData.title}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Mean Optical Depth (AOD)</span>
            <span className="text-sm font-black text-purple-700">{currentSeasonData.aodAvg}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Upwind Thermal Fire Count</span>
            <span className="text-sm font-black text-amber-600">{currentSeasonData.fireDetections}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Tropospheric NO2 Column</span>
            <span className="text-sm font-black text-[#000080]">{currentSeasonData.no2Column}</span>
          </div>
        </div>
      </div>

    </div>
  );
};
