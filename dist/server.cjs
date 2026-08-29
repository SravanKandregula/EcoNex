var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_genai = require("@google/genai");
var import_vite = require("vite");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set. Using intelligent rule-based expert analysis fallback.");
    return null;
  }
  return new import_genai.GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "Delhi-NCR CleanAir AI",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    hasOpenWeatherKey: Boolean(process.env.OPENWEATHER_API_KEY)
  });
});
app.get("/api/weather/live-aqi", async (req, res) => {
  try {
    const lat = Number(req.query.lat) || 28.6502;
    const lng = Number(req.query.lng) || 77.3153;
    const apiKey = req.query.apiKey || process.env.OPENWEATHER_API_KEY;
    let pm25 = 180, pm10 = 320, no2 = 65, so2 = 22, co = 2, o3 = 40;
    let temp = 26, humidity = 75, windSpeed = 4.2, windDirection = "NW";
    let usedSource = "open-meteo";
    if (apiKey) {
      try {
        const airPollutionRes = await fetch(
          `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lng}&appid=${apiKey}`
        );
        const airData = await airPollutionRes.json();
        const weatherRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`
        );
        const weatherData = await weatherRes.json();
        if (airData?.list?.[0]?.components) {
          const components = airData.list[0].components;
          pm25 = Math.round(components.pm2_5 || 180);
          pm10 = Math.round(components.pm10 || 320);
          no2 = Math.round(components.no2 || 65);
          so2 = Math.round(components.so2 || 22);
          co = Number(((components.co || 2e3) / 1e3).toFixed(1));
          o3 = Math.round(components.o3 || 40);
          windSpeed = Number(((weatherData?.wind?.speed || 1.2) * 3.6).toFixed(1));
          const deg = weatherData?.wind?.deg || 315;
          windDirection = deg > 315 || deg <= 45 ? "N/NW" : deg <= 135 ? "E/NE" : deg <= 225 ? "S/SE" : "W/NW";
          temp = Math.round(weatherData?.main?.temp || 26);
          humidity = Math.round(weatherData?.main?.humidity || 75);
          usedSource = "openweather";
        }
      } catch (e) {
        console.warn("OpenWeather query failed, using Open-Meteo fallback:", e);
      }
    }
    if (usedSource === "open-meteo") {
      const airRes = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone`
      );
      const airData = await airRes.json();
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m`
      );
      const weatherData = await weatherRes.json();
      const currentAir = airData?.current || {};
      pm25 = Math.round(currentAir.pm2_5 || 85);
      pm10 = Math.round(currentAir.pm10 || 320);
      no2 = Math.round(currentAir.nitrogen_dioxide || 35);
      so2 = Math.round(currentAir.sulphur_dioxide || 18);
      co = Number(((currentAir.carbon_monoxide || 800) / 1e3).toFixed(1));
      o3 = Math.round(currentAir.ozone || 45);
      const currentWeather = weatherData?.current || {};
      temp = Math.round(currentWeather.temperature_2m || 28);
      humidity = Math.round(currentWeather.relative_humidity_2m || 78);
      windSpeed = Number((currentWeather.wind_speed_10m || 4.2).toFixed(1));
      const deg = currentWeather.wind_direction_10m || 315;
      windDirection = deg > 315 || deg <= 45 ? "N/NW" : deg <= 135 ? "E/NE" : deg <= 225 ? "S/SE" : "W/NW";
    }
    const cpcb = calculateCPCBSubIndex(pm25, pm10);
    return res.json({
      success: true,
      source: usedSource,
      aqi: cpcb.aqi,
      category: cpcb.category,
      pollutants: { pm25, pm10, no2, so2, co, o3 },
      weather: { temp, humidity, windSpeed, windDirection }
    });
  } catch (error) {
    console.error("Live AQI fetch error:", error);
    return res.json({
      success: false,
      error: "Failed to fetch live air quality data"
    });
  }
});
app.post("/api/weather/sync-all", async (req, res) => {
  try {
    const locations = req.body.locations || [];
    const apiKey = req.body.customApiKey && req.body.customApiKey.trim() || process.env.OPENWEATHER_API_KEY;
    if (!Array.isArray(locations) || locations.length === 0) {
      return res.json({ success: false, error: "No locations provided" });
    }
    const updatedLocations = await Promise.all(
      locations.map(async (loc) => {
        try {
          const lat = loc.coordinates?.lat;
          const lng = loc.coordinates?.lng;
          if (!lat || !lng) return loc;
          let pm25 = loc.pollutants.pm25, pm10 = loc.pollutants.pm10, no2 = loc.pollutants.no2, so2 = loc.pollutants.so2, co = loc.pollutants.co;
          let temp = loc.weather.temp, humidity = loc.weather.humidity, windSpeed = loc.weather.windSpeed;
          let sourceLabel = "Open-Meteo Live Telemetry (Just Now)";
          let fetchedOpenWeather = false;
          if (apiKey) {
            try {
              const airRes = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lng}&appid=${apiKey}`);
              const airData = await airRes.json();
              const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`);
              const weatherData = await weatherRes.json();
              if (airData?.list?.[0]?.components) {
                const components = airData.list[0].components;
                pm25 = Math.round(components.pm2_5 || pm25);
                pm10 = Math.round(components.pm10 || pm10);
                no2 = Math.round(components.no2 || no2);
                so2 = Math.round(components.so2 || so2);
                co = Number(((components.co || 2e3) / 1e3).toFixed(1));
                temp = Math.round(weatherData?.main?.temp || temp);
                humidity = Math.round(weatherData?.main?.humidity || humidity);
                windSpeed = Number(((weatherData?.wind?.speed || 1.2) * 3.6).toFixed(1));
                sourceLabel = "OpenWeather Live Telemetry (Just Now)";
                fetchedOpenWeather = true;
              }
            } catch (err) {
              console.warn(`OpenWeather fetch failed for station ${loc.id}:`, err);
            }
          }
          if (!fetchedOpenWeather) {
            const airRes = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide`);
            const airData = await airRes.json();
            const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`);
            const weatherData = await weatherRes.json();
            const currentAir = airData?.current || {};
            pm25 = Math.round(currentAir.pm2_5 || pm25);
            pm10 = Math.round(currentAir.pm10 || pm10);
            no2 = Math.round(currentAir.nitrogen_dioxide || no2);
            so2 = Math.round(currentAir.sulphur_dioxide || so2);
            co = Number(((currentAir.carbon_monoxide || 800) / 1e3).toFixed(1));
            const currentWeather = weatherData?.current || {};
            temp = Math.round(currentWeather.temperature_2m || temp);
            humidity = Math.round(currentWeather.relative_humidity_2m || humidity);
            windSpeed = Number((currentWeather.wind_speed_10m || windSpeed).toFixed(1));
            sourceLabel = "Open-Meteo Live Telemetry (Just Now)";
          }
          const cpcb = calculateCPCBSubIndex(pm25, pm10);
          return {
            ...loc,
            aqi: cpcb.aqi,
            category: cpcb.category,
            pollutants: { ...loc.pollutants, pm25, pm10, no2, so2, co },
            weather: {
              ...loc.weather,
              temp,
              humidity,
              windSpeed
            },
            lastUpdated: sourceLabel
          };
        } catch {
          return loc;
        }
      })
    );
    return res.json({
      success: true,
      source: apiKey ? "openweather" : "open-meteo",
      locations: updatedLocations
    });
  } catch (error) {
    console.error("Telemetry sync error:", error);
    return res.json({ success: false, error: "Sync failed" });
  }
});
function calculateCPCBSubIndex(pm25, pm10) {
  let pm25Sub = 0;
  if (pm25 <= 30) pm25Sub = 50 / 30 * pm25;
  else if (pm25 <= 60) pm25Sub = 50 + 50 / 30 * (pm25 - 30);
  else if (pm25 <= 90) pm25Sub = 100 + 100 / 30 * (pm25 - 60);
  else if (pm25 <= 120) pm25Sub = 200 + 100 / 30 * (pm25 - 90);
  else if (pm25 <= 250) pm25Sub = 300 + 100 / 130 * (pm25 - 120);
  else pm25Sub = 400 + 100 / 130 * (pm25 - 250);
  let pm10Sub = 0;
  if (pm10 <= 50) pm10Sub = 50 / 50 * pm10;
  else if (pm10 <= 100) pm10Sub = 50 + 50 / 50 * (pm10 - 50);
  else if (pm10 <= 250) pm10Sub = 100 + 100 / 150 * (pm10 - 100);
  else if (pm10 <= 350) pm10Sub = 200 + 100 / 100 * (pm10 - 251);
  else if (pm10 <= 430) pm10Sub = 300 + 100 / 80 * (pm10 - 350);
  else pm10Sub = 400 + 100 / 70 * (pm10 - 430);
  const aqi = Math.max(10, Math.min(500, Math.round(Math.max(pm25Sub, pm10Sub))));
  let category = "Good";
  if (aqi > 450) category = "Hazardous";
  else if (aqi > 400) category = "Severe";
  else if (aqi > 300) category = "Very Poor";
  else if (aqi > 200) category = "Poor";
  else if (aqi > 100) category = "Moderate";
  else if (aqi > 50) category = "Satisfactory";
  return { aqi, category };
}
app.post("/api/gemini/source-analysis", async (req, res) => {
  try {
    const { location, aqi, pm25, pm10, no2, so2, co, windSpeed, windDirection, satelliteAod, fireCount } = req.body;
    const client = getGeminiClient();
    if (!client) {
      return res.json({
        success: true,
        source: "expert_fallback",
        data: generateExpertSourceAnalysis(location, aqi, windDirection, fireCount)
      });
    }
    const prompt = `You are the Chief Atmospheric Scientist for the Commission for Air Quality Management (CAQM) in Delhi-NCR, India.
Analyze the following real-time atmospheric and satellite telemetry for ${location || "Delhi-NCR"}:
- Current AQI: ${aqi} (PM2.5: ${pm25} \xB5g/m\xB3, PM10: ${pm10} \xB5g/m\xB3, NO2: ${no2} ppb, SO2: ${so2} ppb, CO: ${co} mg/m\xB3)
- Meteorological Conditions: Wind Direction: ${windDirection || "NW (North-West)"}, Wind Speed: ${windSpeed || "4.5 km/h"}, Planetary Boundary Layer: 420m (Thermal Inversion)
- Historical & Satellite Observation: MODIS/VIIRS Active Fire Anomaly Count (Punjab/Haryana/UP): ${fireCount || 840} fires, Sentinel-5P Tropospheric NO2 Column: ${no2 > 60 ? "Elevated Urban Plume" : "Moderate"}, INSAT-3D AOD Index: ${satelliteAod || 0.88}.

Provide a structured, rigorous scientific assessment in valid JSON format:
{
  "primarySource": "Stubble Burning (Transboundary) | Vehicular Fleet | Construction & Road Dust | Industrial Combustion | Biomass / Waste Burning",
  "confidenceScore": 94,
  "sourceBreakdown": [
    {"source": "Vehicular Emissions", "percentage": 28, "details": "Heavy diesel commercial vehicles and stop-and-go congestion on ring corridors."},
    {"source": "Agricultural Stubble Burning (NW Upwind)", "percentage": 34, "details": "Transboundary biomass plume transported via north-westerly winds from Punjab & Haryana."},
    {"source": "Road Dust & Construction", "percentage": 18, "details": "Unpaved road shoulders and resuspended particulate matter PM10."},
    {"source": "Industrial Clusters & Power Plants", "percentage": 12, "details": "Combustion of FO/diesel in industrial zones (Wazirpur, Okhla, Ghaziabad)."},
    {"source": "Local Waste & Domestic Biomass", "percentage": 8, "details": "Open municipal solid waste fires and localized domestic biomass."}
  ],
  "spikeReasoning": "Detailed 2-3 sentence scientific explanation of why the AQI spiked at this specific location.",
  "satelliteVerification": "How Sentinel-5P, MODIS fire pixels, and INSAT-3D AOD confirm this apportionment.",
  "meteorologicalTrapping": "Impact of winter boundary layer inversion, low ventilation index, and wind direction on stagnation.",
  "immediatePolicyAction": "Specific targeted intervention under GRAP guidelines (e.g. anti-smog guns, diesel ban, mechanized sweeping)."
}`;
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const text = response.text || "";
    try {
      const parsed = JSON.parse(text);
      return res.json({ success: true, source: "gemini", data: parsed });
    } catch {
      return res.json({
        success: true,
        source: "fallback_parsed",
        data: generateExpertSourceAnalysis(location, aqi, windDirection, fireCount)
      });
    }
  } catch (error) {
    console.error("Gemini source analysis error:", error);
    return res.json({
      success: true,
      source: "error_fallback",
      data: generateExpertSourceAnalysis(req.body?.location || "Delhi-NCR", req.body?.aqi || 380, req.body?.windDirection, req.body?.fireCount)
    });
  }
});
app.post("/api/gemini/forecast-insights", async (req, res) => {
  try {
    const { location, currentAqi, forecastTrajectory } = req.body;
    const client = getGeminiClient();
    if (!client) {
      return res.json({
        success: true,
        source: "expert_fallback",
        data: generateExpertForecastInsights(location, currentAqi)
      });
    }
    const prompt = `As an Atmospheric Modeling AI for Delhi-NCR Air Quality Early Warning System (AQEWS/IITM/CPCB):
Generate a comprehensive 48-hour scientific forecast synopsis for ${location || "Delhi-NCR"} with current AQI ${currentAqi}.
Projected 48-hour trend: ${JSON.stringify(forecastTrajectory || [])}.

Return valid JSON:
{
  "trajectorySummary": "A concise executive briefing of air quality evolution over next 48 hours.",
  "peakHazardWindow": "e.g. Tomorrow 04:00 AM - 09:00 AM during nocturnal inversion",
  "meteorologicalDrivers": [
    {"factor": "Wind Speed & Direction", "impact": "Calm winds (<5 km/h) transitioning to NW winds increasing stagnation."},
    {"factor": "Boundary Layer Height", "impact": "Diurnal collapse from 1200m at 2 PM to <150m at dawn trapping surface emissions."},
    {"factor": "Relative Humidity & Temperature", "impact": "High morning moisture (85%) facilitating secondary aerosol formation."}
  ],
  "grapStageRecommendation": "GRAP Stage III / Stage IV required due to persistent Severe projection.",
  "healthAdvisory": "Critical advisory for children, elderly, and individuals with respiratory conditions."
}`;
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, source: "gemini", data: parsed });
  } catch (error) {
    console.error("Gemini forecast error:", error);
    return res.json({
      success: true,
      source: "error_fallback",
      data: generateExpertForecastInsights(req.body?.location || "Delhi-NCR", req.body?.currentAqi || 390)
    });
  }
});
app.post("/api/gemini/policy-simulator", async (req, res) => {
  try {
    const { selectedPolicies, currentAqi, targetZones } = req.body;
    const client = getGeminiClient();
    if (!client) {
      return res.json({
        success: true,
        data: simulatePoliciesExpert(selectedPolicies, currentAqi)
      });
    }
    const prompt = `You are the CAQM Policy Decision Support System for Delhi-NCR.
Analyze the following policy package applied to current AQI ${currentAqi} in zones: ${targetZones ? targetZones.join(", ") : "All Delhi-NCR Hotspots"}.
Policies enacted: ${JSON.stringify(selectedPolicies)}.

Evaluate the atmospheric impact in valid JSON:
{
  "estimatedAqiReduction": 72,
  "projectedAqi": ${Math.max(80, (currentAqi || 380) - 70)},
  "newCategory": "Poor / Very Poor",
  "effectivenessScore": 8.6,
  "primaryContributorsReduced": ["Vehicular PM2.5 (-40%)", "Road Dust PM10 (-55%)"],
  "economicFeasibility": "Moderate to High",
  "implementationTimeline": "Immediate to 6 hours",
  "strategicRecommendations": [
    "Prioritize continuous mechanized sweeping and water misting along Outer Ring Road and Anand Vihar corridor.",
    "Deploy mobile anti-smog guns at ISBT Kashmere Gate and Anand Vihar terminal.",
    "Strictly enforce BS-III Petrol and BS-IV Diesel 4-wheeler restriction across borders."
  ],
  "monitoringSatelliteCheckpoints": "Track Sentinel-5P NO2 column drop over Okhla/Wazirpur and MODIS AOD reduction over 24-48 hours."
}`;
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, source: "gemini", data: parsed });
  } catch (error) {
    console.error("Gemini policy simulation error:", error);
    return res.json({
      success: true,
      data: simulatePoliciesExpert(req.body?.selectedPolicies, req.body?.currentAqi || 380)
    });
  }
});
function generateExpertSourceAnalysis(location, aqi, windDir = "NW", fireCount = 780) {
  const isSevere = (aqi || 350) > 350;
  const isIndustrial = /Wazirpur|Okhla|Ghaziabad|Faridabad/i.test(location);
  const isTrafficHub = /Anand Vihar|Punjabi Bagh|Chandni Chowk|Rohini|Noida/i.test(location);
  let stubblePct = isSevere ? 36 : 22;
  let vehiclePct = isTrafficHub ? 32 : 24;
  let industrialPct = isIndustrial ? 26 : 14;
  let dustPct = 16;
  let wastePct = 100 - (stubblePct + vehiclePct + industrialPct + dustPct);
  if (wastePct < 4) wastePct = 6;
  return {
    primarySource: isSevere && windDir.includes("NW") ? "Agricultural Stubble Burning (Transboundary)" : isTrafficHub ? "Vehicular & Heavy Fleet Emissions" : "Industrial Stacks & Fugitive Dust",
    confidenceScore: 92,
    sourceBreakdown: [
      { source: "Agricultural Stubble Burning (Transboundary)", percentage: stubblePct, details: `Satellite MODIS detected ${fireCount}+ active thermal crop fire anomalies upwind in Punjab/Haryana transported by ${windDir} trajectory.` },
      { source: "Vehicular Fleet & Congestion", percentage: vehiclePct, details: "Exhaust from heavy diesel commercial vehicles, BS-IV fleets, and idling congestion at major intersections." },
      { source: "Road Dust & Construction Suspensions", percentage: dustPct, details: "Mechanical resuspension of silt from unpaved road verges and civil construction sites (PM10 dominant)." },
      { source: "Industrial Stacks & Diesel Generators", percentage: industrialPct, details: "Industrial fuel burning, plastic moulding, dyeing clusters, and backup diesel generator sets." },
      { source: "Waste & Biomass Burning", percentage: Math.max(4, wastePct), details: "Localized nighttime solid waste burning and domestic biomass heating along unauthorized settlements." }
    ],
    spikeReasoning: `AQI spiked to ${aqi || 380} in ${location} due to the convergence of calm nocturnal winds (speed < 5 km/h), shallow boundary layer thermal inversion (capping pollutants below 380m), and transboundary smoke plume transport from north-western agricultural belts.`,
    satelliteVerification: `Sentinel-5P TROPOMI reveals a dense NO2 hotspot plume over Delhi-NCR corridor with high INSAT-3D Aerosol Optical Depth (AOD > 0.85).`,
    meteorologicalTrapping: "Nocturnal radiative cooling caused severe ground-level inversion. Ventilation index dropped below 1500 m\xB2/s, completely preventing vertical atmospheric dispersion.",
    immediatePolicyAction: "Enforce GRAP Stage IV provisions: Deploy anti-smog guns, impose heavy vehicle entry restrictions, and mandate mechanized water sprinkling on arterial corridors."
  };
}
function generateExpertForecastInsights(location, currentAqi) {
  return {
    trajectorySummary: `Air quality across ${location || "Delhi-NCR"} is projected to oscillate between Very Poor (310-400) and Severe (>400) over the next 48 hours. A transient deterioration is expected between 11:00 PM and 08:30 AM due to nighttime temperature inversion and calm wind speeds.`,
    peakHazardWindow: "Daily 03:00 AM - 08:30 AM (Severe Inversion Period)",
    meteorologicalDrivers: [
      { factor: "Wind Speed Dynamics", impact: "Calm surface winds (3-6 km/h) from North-West direction sustaining transboundary influx while severely inhibiting localized dispersion." },
      { factor: "Mixing Layer Height", impact: "Collapsing to ~180m during early morning hours, compressing the volume of air into which surface emissions are diluted." },
      { factor: "High Humidity & Fog Formation", impact: "Relative humidity exceeding 80% leading to chemical transformation of SO2/NO2 into secondary sulfate and nitrate fine particulates (PM2.5)." }
    ],
    grapStageRecommendation: currentAqi > 400 ? "GRAP Stage IV (Severe+ Emergency Protocol)" : "GRAP Stage III (Severe Proactive Protocols)",
    healthAdvisory: "High risk of acute respiratory irritation. Vulnerable demographics (asthma patients, cardiac patients, seniors, children) should avoid outdoor physical exertion. N95/FFP2 masks strongly recommended."
  };
}
function simulatePoliciesExpert(selectedPolicies = [], currentAqi = 380) {
  let totalReduction = 0;
  const policies = selectedPolicies || [];
  if (policies.includes("ban_diesel_trucks")) totalReduction += 28;
  if (policies.includes("grap_stage_4")) totalReduction += 35;
  if (policies.includes("mechanized_sweeping_misting")) totalReduction += 18;
  if (policies.includes("halt_construction")) totalReduction += 22;
  if (policies.includes("wfh_mandate")) totalReduction += 15;
  if (policies.includes("anti_smog_drones")) totalReduction += 12;
  if (policies.includes("industrial_fuel_cutoff")) totalReduction += 20;
  if (totalReduction === 0) totalReduction = 30;
  totalReduction = Math.min(160, Math.round(totalReduction * 0.85));
  const projectedAqi = Math.max(65, currentAqi - totalReduction);
  let newCategory = "Good";
  if (projectedAqi > 400) newCategory = "Severe";
  else if (projectedAqi > 300) newCategory = "Very Poor";
  else if (projectedAqi > 200) newCategory = "Poor";
  else if (projectedAqi > 100) newCategory = "Moderate";
  else if (projectedAqi > 50) newCategory = "Satisfactory";
  return {
    estimatedAqiReduction: totalReduction,
    projectedAqi,
    newCategory,
    effectivenessScore: totalReduction / 16 > 9.5 ? 9.5 : Number((4.5 + totalReduction / 25).toFixed(1)),
    primaryContributorsReduced: [
      `Vehicular PM2.5 & NO2 (${Math.min(50, Math.round(totalReduction * 0.45))}% reduction)`,
      `Fugitive PM10 Dust (${Math.min(65, Math.round(totalReduction * 0.55))}% reduction)`,
      `Industrial Stack SO2 (${Math.min(40, Math.round(totalReduction * 0.35))}% reduction)`
    ],
    economicFeasibility: policies.includes("wfh_mandate") ? "High" : "Moderate",
    implementationTimeline: "1 - 4 Hours for Rapid Ground Units",
    strategicRecommendations: [
      "Prioritize anti-smog gun deployment at ISBT Anand Vihar, Punjabi Bagh, and Jahangirpuri.",
      "Impose INR 20,000 fine on non-compliant BS-III Petrol / BS-IV Diesel private vehicles.",
      "Conduct continuous water-sprinkling with chemical dust suppressants on top 13 identified NCR pollution hotspots."
    ],
    monitoringSatelliteCheckpoints: "Verify optical Aerosol Optical Depth (AOD) reduction in next day's 10:30 AM INSAT-3D & Sentinel-5P overpass."
  };
}
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Delhi-NCR CleanAir AI Server running at http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
