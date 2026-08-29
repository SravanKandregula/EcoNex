import React, { useState, useRef, useEffect } from 'react';
import L from 'leaflet';
import 'leaflet.heat';
import { 
  Layers, 
  Flame, 
  Wind, 
  Eye, 
  Compass, 
  Search, 
  Filter, 
  Info, 
  ShieldAlert, 
  Sparkles, 
  Navigation,
  Sliders,
  CloudSun,
  Database,
  Settings
} from 'lucide-react';
import { LocationData, MapVisualLayer } from '../types';
import { getAQIColor, getAQICategory, getAQIBadgeBg } from '../data/delhiLocations';

interface DelhiHeatmapProps {
  locations: LocationData[];
  selectedLocation: LocationData | null;
  onSelectLocation: (loc: LocationData) => void;
  activeLayer: MapVisualLayer;
  setActiveLayer: (layer: MapVisualLayer) => void;
  dataSourceMode?: 'live_api' | 'simulated_winter';
  onOpenSettings?: () => void;
}

export const DelhiHeatmap: React.FC<DelhiHeatmapProps> = ({
  locations,
  selectedLocation,
  onSelectLocation,
  activeLayer,
  setActiveLayer,
  dataSourceMode = 'live_api',
  onOpenSettings,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const heatLayerRef = useRef<any>(null);
  const markersRef = useRef<L.Marker[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [heatIntensity, setHeatIntensity] = useState<number>(85);
  const [showWindVectors, setShowWindVectors] = useState<boolean>(true);

  // Filter locations based on search query and category
  const filteredLocations = locations.filter(loc => {
    const matchesSearch = 
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.zone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.state.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filterCategory === 'all') return true;
    if (filterCategory === 'severe') return loc.aqi > 400;
    if (filterCategory === 'very_poor') return loc.aqi > 300 && loc.aqi <= 400;
    if (filterCategory === 'hotspots') return loc.isHotspot;
    if (filterCategory === 'delhi') return loc.state === 'Delhi';
    if (filterCategory === 'ncr') return loc.state !== 'Delhi';
    return true;
  });

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return; // Prevent duplicate initialization

    // Delhi-NCR Geographic Center: 28.6250° N, 77.2100° E
    const map = L.map(mapContainerRef.current, {
      center: [28.6250, 77.2100],
      zoom: 10.5,
      minZoom: 8,
      maxZoom: 18,
      zoomControl: false,
    });

    // Add Watermark-Free OpenStreetMap Tile Layer with Dark GIS CSS Filter
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
      className: 'dark-tile-layer',
    }).addTo(map);

    // Force Leaflet to re-calculate container dimensions after DOM mount
    setTimeout(() => {
      map.invalidateSize();
    }, 250);

    // Add Zoom control to top right
    L.control.zoom({ position: 'topright' }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Leaflet Heatmap Layer (`leaflet-heat`)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove previous heat layer if it exists
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
      heatLayerRef.current = null;
    }

    // Construct heat points [lat, lng, intensity] based on active layer
    const heatPoints: Array<[number, number, number]> = locations.map(loc => {
      let intensity = 0.5;
      if (activeLayer === 'heat_aqi') {
        intensity = Math.min(1.0, Math.max(0.15, loc.aqi / 480));
      } else if (activeLayer === 'sentinel_no2') {
        intensity = Math.min(1.0, Math.max(0.15, loc.satelliteMetrics.sentinel5pNo2Column / 22));
      } else if (activeLayer === 'modis_fires') {
        intensity = Math.min(1.0, Math.max(0.15, loc.satelliteMetrics.viirsActiveFires50km / 120));
      } else if (activeLayer === 'insat_aod') {
        intensity = Math.min(1.0, Math.max(0.15, loc.satelliteMetrics.insat3dAod / 1.4));
      }
      return [loc.coordinates.lat, loc.coordinates.lng, intensity];
    });

    // Custom gradient palettes matching environmental telemetry layers
    let gradient: Record<number, string> = {
      0.2: '#10B981',
      0.4: '#FBBF24',
      0.6: '#F97316',
      0.8: '#EF4444',
      1.0: '#7F1D1D'
    };

    if (activeLayer === 'sentinel_no2') {
      gradient = {
        0.2: '#3B82F6',
        0.5: '#9333EA',
        0.8: '#DB2777',
        1.0: '#F43F5E'
      };
    } else if (activeLayer === 'modis_fires') {
      gradient = {
        0.2: '#FBBF24',
        0.5: '#FF7722',
        0.8: '#EF4444',
        1.0: '#7F1D1D'
      };
    } else if (activeLayer === 'insat_aod') {
      gradient = {
        0.2: '#F59E0B',
        0.5: '#D97706',
        0.8: '#B45309',
        1.0: '#78350F'
      };
    }

    const radius = 45 * (heatIntensity / 80);
    const blur = 32 * (heatIntensity / 80);

    // Instantiate L.heatLayer
    if ((L as any).heatLayer) {
      heatLayerRef.current = (L as any).heatLayer(heatPoints, {
        radius,
        blur,
        maxZoom: 12,
        max: 1.0,
        minOpacity: 0.35,
        gradient,
      }).addTo(map);
    }

  }, [locations, activeLayer, heatIntensity]);

  // Render & Update Custom Leaflet Markers for CAAQMS Stations
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing markers
    markersRef.current.forEach(marker => map.removeLayer(marker));
    markersRef.current = [];

    // Add markers for filtered locations
    filteredLocations.forEach(loc => {
      const isSelected = selectedLocation?.id === loc.id;
      const isSevere = loc.aqi > 400;
      const aqiColor = getAQIColor(loc.aqi);

      // Create custom DivIcon HTML
      const htmlContent = `
        <div class="relative group cursor-pointer" style="transform: translate(-50%, -50%);">
          ${isSevere ? `
            <div class="absolute -inset-3 rounded-full animate-ping opacity-60 pointer-events-none" style="background-color: ${aqiColor};"></div>
          ` : ''}
          <div class="relative flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 transition-all shadow-lg ${
            isSelected
              ? 'ring-4 ring-white ring-offset-2 ring-offset-slate-900 scale-125 z-30'
              : 'hover:scale-110 z-20'
          }" style="background-color: #0f172a; border-color: ${isSelected ? '#FFFFFF' : aqiColor};">
            <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background-color: ${aqiColor};"></span>
            <span class="text-xs font-black text-white tracking-tight">${loc.aqi}</span>
            ${loc.isHotspot ? `<span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>` : ''}
          </div>
          <div class="mt-1 text-center whitespace-nowrap">
            <span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold text-white shadow-xs backdrop-blur-md ${
              isSelected ? 'bg-[#000080] border border-amber-400' : 'bg-slate-900/90 border border-slate-700'
            }">
              ${loc.name}
            </span>
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: htmlContent,
        className: 'custom-leaflet-marker',
        iconSize: [100, 45],
        iconAnchor: [50, 22],
      });

      const marker = L.marker([loc.coordinates.lat, loc.coordinates.lng], { icon: customIcon }).addTo(map);

      // Tooltip HTML for hover preview
      const tooltipContent = `
        <div style="min-width: 220px; font-family: sans-serif;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <strong style="font-size: 13px; color: #ffffff;">${loc.name}</strong>
            <span style="background-color: ${aqiColor}; color: #ffffff; padding: 2px 6px; border-radius: 4px; font-weight: 800; font-size: 11px;">
              AQI ${loc.aqi}
            </span>
          </div>
          <div style="font-size: 11px; color: #94a3b8; margin-bottom: 6px;">${loc.zone}, ${loc.state}</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px; font-size: 11px; border-top: 1px solid #334155; padding-top: 6px; margin-top: 4px;">
            <div><span style="color: #64748b; font-size: 9px; display: block;">PM2.5</span><strong style="color: #fbbf24;">${loc.pollutants.pm25}</strong></div>
            <div><span style="color: #64748b; font-size: 9px; display: block;">PM10</span><strong style="color: #cbd5e1;">${loc.pollutants.pm10}</strong></div>
            <div><span style="color: #64748b; font-size: 9px; display: block;">WIND</span><strong style="color: #34d399;">${loc.weather.windSpeed} km/h</strong></div>
          </div>
          <div style="font-size: 10px; color: #f59e0b; margin-top: 6px; padding-top: 4px; border-top: 1px solid #1e293b;">
            <strong>Primary Driver: </strong>${loc.primarySource}
          </div>
        </div>
      `;

      marker.bindTooltip(tooltipContent, {
        className: 'leaflet-tooltip-custom',
        direction: 'top',
        offset: [0, -20],
        opacity: 0.98,
      });

      // On Marker Click -> Select Station
      marker.on('click', () => {
        onSelectLocation(loc);
      });

      markersRef.current.push(marker);
    });

  }, [filteredLocations, selectedLocation]);

  // Center map on selected location when selection changes externally
  useEffect(() => {
    if (selectedLocation && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(
        [selectedLocation.coordinates.lat, selectedLocation.coordinates.lng],
        11.5,
        { duration: 1.2 }
      );
    }
  }, [selectedLocation]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
      
      {/* Map Control Bar */}
      <div className="p-3 sm:p-3.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        
        {/* Layer Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 w-full sm:w-auto">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#000080]" />
            Layer:
          </span>

          <button
            onClick={() => setActiveLayer('heat_aqi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeLayer === 'heat_aqi'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-300" />
            AQI Heat Signatures
          </button>

          <button
            onClick={() => setActiveLayer('sentinel_no2')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeLayer === 'sentinel_no2'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-purple-300" />
            Sentinel-5P NO2 Column
          </button>

          <button
            onClick={() => setActiveLayer('modis_fires')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeLayer === 'modis_fires'
                ? 'bg-[#FF7722] text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-yellow-200 animate-pulse" />
            MODIS Thermal Fires
          </button>

          <button
            onClick={() => setActiveLayer('insat_aod')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeLayer === 'insat_aod'
                ? 'bg-amber-700 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-amber-200" />
            INSAT-3D AOD
          </button>
        </div>

        {/* Quick Filter & Search */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="relative flex-1 sm:w-44">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search station / zone..."
              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#FF7722] text-slate-800"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            aria-label="Filter locations by category"
            className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#FF7722]"
          >
            <option value="all">All Stations ({locations.length})</option>
            <option value="severe">Severe Only (AQI &gt; 400)</option>
            <option value="very_poor">Very Poor (301-400)</option>
            <option value="hotspots">Designated Hotspots</option>
            <option value="delhi">Delhi NCT</option>
            <option value="ncr">NCR (Noida/Gurugram/GZB)</option>
          </select>
        </div>
      </div>

      {/* Main Interactive Leaflet Map Container */}
      <div className="relative w-full h-[540px] sm:h-[620px] bg-slate-950 overflow-hidden select-none">
        
        {/* Leaflet DOM Mounting Container */}
        <div 
          ref={mapContainerRef} 
          className="w-full h-full z-10" 
          style={{ width: '100%', height: '540px', minHeight: '540px' }} 
        />

        {/* Top-Left Data Authenticity Mode Badge */}
        <div className="absolute top-3 left-3 z-30 flex items-center gap-2 pointer-events-auto">
          {dataSourceMode === 'live_api' ? (
            <div 
              onClick={onOpenSettings}
              title="Click to configure API Settings"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/90 backdrop-blur-md border border-emerald-600/80 text-emerald-300 text-xs font-extrabold shadow-xl cursor-pointer hover:bg-emerald-900 transition-all"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <CloudSun className="w-3.5 h-3.5 text-emerald-400" />
              <span>REAL LIVE API DATA</span>
              <span className="text-[10px] opacity-75 font-normal ml-0.5">(Open-Meteo)</span>
            </div>
          ) : (
            <div 
              onClick={onOpenSettings}
              title="Click to switch to Real Live API Data"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/90 backdrop-blur-md border border-amber-600/80 text-amber-300 text-xs font-extrabold shadow-xl cursor-pointer hover:bg-amber-900 transition-all"
            >
              <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span>SIMULATED WINTER SMOG</span>
              <span className="text-[10px] opacity-75 font-normal ml-0.5">(Peak Scenario)</span>
            </div>
          )}

          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              title="Open Telemetry Settings"
              className="p-1.5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-all shadow-md"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Map Legend Overlay (Bottom Left) */}
        <div className="absolute bottom-3 left-3 z-30 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-2.5 sm:p-3 text-white shadow-xl max-w-xs pointer-events-auto">
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1">
              <Flame className="w-3 h-3 text-red-500" />
              {activeLayer === 'heat_aqi' ? 'AQI Telemetry Heatmap' : activeLayer === 'sentinel_no2' ? 'Sentinel-5P NO2 Plume' : activeLayer === 'modis_fires' ? 'MODIS Active Farm Fires' : 'INSAT-3D Optical Depth'}
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold">Live Leaflet GIS</span>
          </div>

          {/* AQI Color Scale Bar */}
          <div className="flex items-center gap-1">
            {[
              { label: '0-50', col: '#10B981', name: 'Good' },
              { label: '51-100', col: '#34D399', name: 'Satisfactory' },
              { label: '101-200', col: '#FBBF24', name: 'Moderate' },
              { label: '201-300', col: '#F97316', name: 'Poor' },
              { label: '301-400', col: '#EF4444', name: 'Very Poor' },
              { label: '401-450', col: '#B91C1C', name: 'Severe' },
              { label: '>450', col: '#7F1D1D', name: 'Hazardous' },
            ].map((cat, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full h-2 rounded-xs"
                  style={{ backgroundColor: cat.col }}
                  title={`${cat.name}: ${cat.label}`}
                />
                <span className="text-[8px] text-slate-400 mt-1 hidden sm:block truncate">{cat.label}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[9px] text-slate-400 mt-2 pt-1.5 border-t border-slate-800">
            <span>🔥 Red Pulsing Rings = Priority Hotspots</span>
            <div className="flex items-center gap-1.5">
              <Sliders className="w-2.5 h-2.5 text-amber-400" />
              <input
                type="range"
                min={40}
                max={100}
                value={heatIntensity}
                onChange={(e) => setHeatIntensity(Number(e.target.value))}
                aria-label="Heatmap intensity slider"
                className="w-16 accent-[#FF7722]"
              />
            </div>
          </div>
        </div>

        {/* Quick Instructions Badge (Top Right) */}
        <div className="absolute top-3 right-12 z-30 hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/80 backdrop-blur-md border border-slate-700 rounded-xl text-xs text-slate-300 font-medium pointer-events-none">
          <Navigation className="w-3.5 h-3.5 text-[#FF7722]" />
          <span>Interactive Leaflet Map • Click station for AI deep-dive</span>
        </div>
      </div>
    </div>
  );
};
