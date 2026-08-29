import React from 'react';
import { 
  FileText, 
  X, 
  Printer, 
  Download, 
  ShieldCheck, 
  Flame, 
  Wind, 
  Layers, 
  CheckCircle2, 
  Info 
} from 'lucide-react';
import { LocationData } from '../types';
import { getAQICategory } from '../data/delhiLocations';

interface ReportGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  locations: LocationData[];
  selectedLocation: LocationData;
}

export const ReportGeneratorModal: React.FC<ReportGeneratorModalProps> = ({
  isOpen,
  onClose,
  locations,
  selectedLocation,
}) => {
  if (!isOpen) return null;

  const avgAqi = Math.round(locations.reduce((acc, l) => acc + l.aqi, 0) / locations.length);
  const severeHotspots = locations.filter(l => l.aqi > 400);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white border-2 border-slate-300 w-full max-w-3xl rounded-2xl p-6 text-slate-900 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#000080] text-white flex items-center justify-center shadow-md">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Delhi-NCR Executive Environmental Command Report
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Official CAQM / CPCB Decision-Support Assessment • Generated {new Date().toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Report Content Body (Printable Region) */}
        <div className="space-y-6 text-xs text-slate-800 font-medium">
          
          {/* Executive Summary Card */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-extrabold uppercase tracking-wider text-slate-700">Region Summary</span>
              <span className="px-2.5 py-1 rounded text-xs font-black bg-red-600 text-white">
                NCR Average AQI: {avgAqi} ({getAQICategory(avgAqi)})
              </span>
            </div>
            <p className="leading-relaxed">
              Monitoring 14 continuous air quality stations across Delhi NCT, Noida, Ghaziabad, Gurugram, Faridabad, and Sonipat. Identified <strong>{severeHotspots.length} Priority Severe Hotspots</strong> exceeding AQI 400.
            </p>
          </div>

          {/* Key Hotspots Table */}
          <div className="space-y-2">
            <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-red-600" />
              Priority Severe Hotspot Status
            </h4>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Station</th>
                    <th className="p-2.5">Zone</th>
                    <th className="p-2.5">AQI</th>
                    <th className="p-2.5">PM2.5</th>
                    <th className="p-2.5">PM10</th>
                    <th className="p-2.5">NO2</th>
                    <th className="p-2.5">GRAP Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {locations.map((loc) => (
                    <tr key={loc.id} className={loc.aqi > 400 ? 'bg-red-50/50 font-bold' : ''}>
                      <td className="p-2.5">{loc.name}</td>
                      <td className="p-2.5 text-slate-500">{loc.zone}</td>
                      <td className="p-2.5 font-black">{loc.aqi}</td>
                      <td className="p-2.5">{loc.pollutants.pm25} µg/m³</td>
                      <td className="p-2.5">{loc.pollutants.pm10} µg/m³</td>
                      <td className="p-2.5">{loc.pollutants.no2} µg/m³</td>
                      <td className="p-2.5">{loc.grapStage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Focus Station Analysis */}
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2">
            <h4 className="font-extrabold text-sm text-slate-900">
              Focus Location Deep Dive: {selectedLocation.name} (AQI {selectedLocation.aqi})
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div><strong>PM2.5:</strong> {selectedLocation.pollutants.pm25} µg/m³</div>
              <div><strong>PM10:</strong> {selectedLocation.pollutants.pm10} µg/m³</div>
              <div><strong>Wind:</strong> {selectedLocation.weather.windSpeed} km/h ({selectedLocation.weather.windDirection})</div>
              <div><strong>Status:</strong> {selectedLocation.category}</div>
            </div>
            <p className="text-[11px] text-slate-600">
              <strong>Source Attribution Status:</strong> {selectedLocation.primarySource}
            </p>
          </div>

          {/* Recommended GRAP Policy Measures */}
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
            <h4 className="font-extrabold text-sm text-emerald-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Recommended GRAP Policy Enforcement Measures
            </h4>
            <ul className="list-disc list-inside space-y-1 text-emerald-900 text-xs font-medium">
              <li>Enforce GRAP Stage IV emergency provisions across severe hotspot corridors.</li>
              <li>Deploy high-capacity anti-smog water misting guns along arterial road verges.</li>
              <li>Restrict entry of non-essential heavy commercial diesel trucks into Delhi NCT.</li>
            </ul>
          </div>

          <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-200 flex justify-between">
            <span>Data Sources: CPCB CAAQMS, OpenAQ, Open-Meteo, ESA Sentinel-5P</span>
            <span>EcoNex Official Command Document</span>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200">
          <span className="text-xs text-slate-500 font-medium">
            Ready for official distribution and printing.
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-extrabold bg-[#000080] hover:bg-blue-900 text-white shadow-md transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Export PDF</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
