import { useState, useEffect, useRef } from "react";
import { Report } from "@/src/types";
import { Navigation, Flame, Sparkles, MapPin, Map as MapIcon, RefreshCw, Star, Search } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import L from "leaflet";
// @ts-ignore
import "leaflet/dist/leaflet.css";

export interface ReportMapProps {
  reports: Report[];
  selectedDistrict: string | null;
  onSelectDistrict: (district: string | null) => void;
  onVerifyReport: (id: string) => void;
  onSelectReport: (report: Report) => void;
  selectedReport?: Report | null;
}

interface LocationSuggestion {
  id: string;
  label: string;
  isOsm?: boolean;
  osmLat?: number;
  osmLng?: number;
  osmDistrict?: string;
}

interface Landmark {
  name: string;
  city: string;
  lat: number;
  lng: number;
  description: string;
}

const LANDMARKS: Landmark[] = [
  // Bengaluru
  { name: "Silk Board Junction", city: "Bengaluru Urban", lat: 12.9176, lng: 77.6244, description: "Major traffic hub connecting tech corridors" },
  { name: "Vidhana Soudha", city: "Bengaluru Urban", lat: 12.9796, lng: 77.5906, description: "Karnataka's grand state legislative assembly seat" },
  { name: "Cubbon Park", city: "Bengaluru Urban", lat: 12.9730, lng: 77.5910, description: "300-acre historic botanical green lung" },
  { name: "Koramangala Sony Signal", city: "Bengaluru Urban", lat: 12.9345, lng: 77.6262, description: "Vibrant startup and commercial heartland" },
  
  // Mumbai
  { name: "Bandra Reclamation", city: "Mumbai Suburban", lat: 19.0435, lng: 72.8422, description: "Scenic sea link approach and residential promenade" },
  { name: "Gateway of India", city: "Mumbai Suburban", lat: 18.9220, lng: 72.8347, description: "Iconic historic waterfront stone arch monument" },
  { name: "Marine Drive Promenade", city: "Mumbai Suburban", lat: 18.9440, lng: 72.8230, description: "Famous panoramic coastal Queens Necklace drive" },
  { name: "Andheri West Station Area", city: "Mumbai Suburban", lat: 19.1200, lng: 72.8480, description: "High-density transit and media production zone" },
  
  // New Delhi
  { name: "Karol Bagh Market", city: "New Delhi", lat: 28.6442, lng: 77.1895, description: "Bustling retail cluster and pedestrian corridor" },
  { name: "India Gate Canopy", city: "New Delhi", lat: 28.6129, lng: 77.2295, description: "Nation's monumental triumphal war arch" },
  { name: "Connaught Place Circle", city: "New Delhi", lat: 28.6304, lng: 77.2177, description: "Georgian-style architecture business and shopping hub" },
  { name: "Red Fort Precinct", city: "New Delhi", lat: 28.6562, lng: 77.2410, description: "Mughal-era majestic sandstone fortress" },
  
  // Pune
  { name: "Shivajinagar Park", city: "Pune", lat: 18.5308, lng: 73.8475, description: "Public recreational grounds and tree canopy walk" },
  { name: "Shaniwar Wada Fort", city: "Pune", lat: 18.5194, lng: 73.8553, description: "18th-century Maratha Peshwa administrative headquarters" },
  { name: "Koregaon Park Lane 1", city: "Pune", lat: 18.5362, lng: 73.8930, description: "Lush residential avenues with boutique cafes" },
  
  // Kolkata
  { name: "College Street Crossing", city: "Kolkata", lat: 22.5744, lng: 88.3629, description: "Historic academic hub and global book collector street" },
  { name: "Victoria Memorial grounds", city: "Kolkata", lat: 22.5448, lng: 88.3425, description: "White marble royal palace and lush rolling gardens" },
  { name: "Howrah Bridge span", city: "Kolkata", lat: 22.5851, lng: 88.3468, description: "Monumental historic balanced-cantilever steel bridge" }
];

const DISTRICT_CENTERS: Record<string, { lat: number; lng: number; zoom: number }> = {
  "New Delhi": { lat: 28.625, lng: 77.215, zoom: 12 },
  "Mumbai Suburban": { lat: 19.076, lng: 72.877, zoom: 12 },
  "Kolkata": { lat: 22.570, lng: 88.363, zoom: 12 },
  "Bengaluru Urban": { lat: 12.954, lng: 77.614, zoom: 12 },
  "Pune": { lat: 18.520, lng: 73.856, zoom: 12 },
  "Hyderabad": { lat: 17.385, lng: 78.486, zoom: 11.5 },
  "Chennai": { lat: 13.0827, lng: 80.2707, zoom: 11.5 },
  "Ahmedabad": { lat: 23.0225, lng: 72.5714, zoom: 11.5 },
  "Jaipur": { lat: 26.9124, lng: 75.7873, zoom: 11.5 },
  "Lucknow": { lat: 26.8467, lng: 80.9462, zoom: 11.5 },
  "Patna": { lat: 25.5941, lng: 85.1376, zoom: 11.5 },
  "Guwahati": { lat: 26.1158, lng: 91.7086, zoom: 11.5 },
  "Kochi": { lat: 9.9312, lng: 76.2673, zoom: 11.5 }
};

const getCategoryBgColorClass = (cat: string) => {
  switch (cat) {
    case "Water & Leakage": return "bg-[#0284c7] text-[#ffffff]";
    case "Infrastructure": return "bg-[#475569] text-[#ffffff]";
    case "Waste Management": return "bg-[#f59e0b] text-[#ffffff]";
    case "Safety & Lighting": return "bg-[#eab308] text-[#ffffff]";
    case "Public Transit": return "bg-[#8b5cf6] text-[#ffffff]";
    case "Environmental Care": return "bg-[#22c55e] text-[#ffffff]";
    default: return "bg-[#0284c7] text-[#ffffff]";
  }
};

const getCategoryBadgeClass = (cat: string) => {
  switch (cat) {
    case "Water & Leakage": return "bg-[#f0f9ff] text-[#0284c7] border-[#bae6fd] dark:bg-[#0c1424] dark:text-[#38bdf8] dark:border-[#1e293b]";
    case "Infrastructure": return "bg-[#f1f5f9] text-[#475569] border-[#cbd5e1] dark:bg-[#1e293b] dark:text-[#cbd5e1] dark:border-[#334155]";
    case "Waste Management": return "bg-[#fffbeb] text-[#f59e0b] border-[#fcd34d] dark:bg-[#0c1424] dark:text-[#fbbf24] dark:border-[#1e293b]";
    case "Safety & Lighting": return "bg-[#fefce8] text-[#eab308] border-[#facc15] dark:bg-[#0c1424] dark:text-[#facc15] dark:border-[#1e293b]";
    case "Public Transit": return "bg-[#f3e8ff] text-[#8b5cf6] border-[#d8b4fe] dark:bg-[#0c1424] dark:text-[#c084fc] dark:border-[#1e293b]";
    case "Environmental Care": return "bg-[#f0fdf4] text-[#22c55e] border-[#bbf7d0] dark:bg-[#0c1424] dark:text-[#4ade80] dark:border-[#1e293b]";
    default: return "bg-[#f0f9ff] text-[#0284c7] border-[#bae6fd] dark:bg-[#0c1424] dark:text-[#38bdf8] dark:border-[#1e293b]";
  }
};

// Add this declaration right below your imports to teach TypeScript about the Google Maps object
declare global {
  interface Window {
    google?: any;
  }
}

export default function ReportMap({
  reports,
  selectedDistrict,
  onSelectDistrict,
  onVerifyReport,
  onSelectReport,
  selectedReport
}: ReportMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [heatmapEnabled, setHeatmapEnabled] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [heatIntensity, setHeatIntensity] = useState<"Mild" | "Moderate" | "Heavy">("Heavy");
  const [thermalTheme, setThermalTheme] = useState<"Crimson Alert" | "Golden Ember" | "Toxic Emerald" | "Cyber Blue">("Crimson Alert");

  const [customFocusArea, setCustomFocusArea] = useState<{ lat: number; lng: number; zoom: number; name: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showPredictions, setShowPredictions] = useState(false);

  const autocompleteServiceRef = useRef<any>(null);
  const geocoderRef = useRef<any>(null);

  // Sync / reset customFocusArea when selectedDistrict goes null/all-india
  useEffect(() => {
    if (!selectedDistrict) {
      setCustomFocusArea(null);
    }
  }, [selectedDistrict]);

  // Initialize service refs if maps SDK is ready
  useEffect(() => {
    if (typeof window !== "undefined" && window.google?.maps) {
      if (!autocompleteServiceRef.current) {
        autocompleteServiceRef.current = new window.google.maps.places.AutocompleteService();
      }
      if (!geocoderRef.current) {
        geocoderRef.current = new window.google.maps.Geocoder();
      }
    }
  }, []);

  // Handle autocomplete matching
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 3) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);

      if (typeof window !== "undefined" && window.google?.maps && autocompleteServiceRef.current) {
        // Use Google Maps Autocomplete Service!
        autocompleteServiceRef.current.getPlacePredictions(
          {
            input: searchQuery,
            componentRestrictions: { country: "IN" },
            types: ["geocode", "establishment"]
          },
          (results: any, status: any) => {
            setIsSearching(false);
            if (status === "OK" && results) {
              setSuggestions(
                results.map((r: any) => ({
                  id: r.place_id,
                  label: r.description,
                  isOsm: false
                }))
              );
            } else {
              setSuggestions([]);
            }
          }
        );
      } else {
        // Fallback to OSM Nominatim for India searches so they keep working even without key setup!
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
              searchQuery
            )}&countrycodes=in&addressdetails=1&limit=5`
          );
          if (res.ok) {
            const data = await res.json();
            const items = data.map((item: any) => {
              const district = item.address?.state_district || item.address?.county || item.address?.city || item.address?.suburb || item.name || "Custom Region";
              return {
                id: String(item.place_id),
                label: item.display_name,
                isOsm: true,
                osmLat: Number(item.lat),
                osmLng: Number(item.lon),
                osmDistrict: district
              };
            });
            setSuggestions(items);
          }
        } catch (err) {
          console.error("OSM Nominatim fetch failed", err);
        } finally {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSelectSuggestion = async (item: LocationSuggestion) => {
    setSearchQuery("");
    setSuggestions([]);
    setShowPredictions(false);
    setIsSearching(true);

    if (item.isOsm) {
      const lat = item.osmLat || 20.5937;
      const lng = item.osmLng || 78.9629;
      const name = item.osmDistrict || "Custom Region";

      setCustomFocusArea({
        lat,
        lng,
        zoom: 12,
        name
      });
      onSelectDistrict(name);
      setIsSearching(false);
    } else {
      // Use Google Geocoder to fetch precise details!
      if (typeof window !== "undefined" && window.google?.maps && geocoderRef.current) {
        geocoderRef.current.geocode({ placeId: item.id }, (results: any, status: any) => {
          setIsSearching(false);
          if (status === "OK" && results && results[0]) {
            const result = results[0];
            const lat = result.geometry.location.lat();
            const lng = result.geometry.location.lng();

            // Extract district name
            let district = "";
            let city = "";
            let state = "";
            result.address_components.forEach((component: any) => {
              const types = component.types;
              if (types.includes("administrative_area_level_2")) {
                district = component.long_name;
              }
              if (types.includes("locality")) {
                city = component.long_name;
              }
              if (types.includes("administrative_area_level_1")) {
                state = component.long_name;
              }
            });

            const finalDistrictName = district || city || state || "Custom Region";
            setCustomFocusArea({
              lat,
              lng,
              zoom: 13,
              name: finalDistrictName
            });
            onSelectDistrict(finalDistrictName);
          }
        });
      }
    }
  };

  // Sync state with selectedReport prop
  useEffect(() => {
    if (selectedReport) {
      setActivePinId(selectedReport.id);
    }
  }, [selectedReport]);

  const activePin = reports.find((r) => r.id === activePinId);

  // Detect dark mode automatically via class list
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const isDark = document.documentElement.classList.contains("dark");
      setIsDarkMode(isDark);
    });

    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    setIsDarkMode(document.documentElement.classList.contains("dark"));

    return () => observer.disconnect();
  }, []);

  // Close predictions when clicking outside the autocompletion card
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowPredictions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current) return;

    // Clean up container innerHTML before creating the map to prevent double-initialization residue
    containerRef.current.innerHTML = "";

    // Create the Leaflet map instance centered on India with strict bounds
    const centerObj = selectedDistrict && DISTRICT_CENTERS[selectedDistrict]
      ? DISTRICT_CENTERS[selectedDistrict]
      : { lat: 20.5937, lng: 78.9629, zoom: 5 }; // default pan India

    const initLat = Number(centerObj.lat);
    const initLng = Number(centerObj.lng);
    const safeLat = isNaN(initLat) || initLat === 0 ? 20.5937 : initLat;
    const safeLng = isNaN(initLng) || initLng === 0 ? 78.9629 : initLng;
    const safeZoom = isNaN(Number(centerObj.zoom)) ? 5 : Number(centerObj.zoom);

    // Bound box strictly containing India
    const indiaSouthWest = L.latLng(5.0, 65.0);
    const indiaNorthEast = L.latLng(38.0, 99.0);
    const indiaBounds = L.latLngBounds(indiaSouthWest, indiaNorthEast);

    const map = L.map(containerRef.current, {
      center: [safeLat, safeLng],
      zoom: safeZoom,
      minZoom: 5,
      maxZoom: 18,
      maxBounds: indiaBounds,
      maxBoundsViscosity: 0.95,
      zoomControl: false,
      attributionControl: true
    });

    L.control.zoom({ position: "topright" }).addTo(map);

    mapInstanceRef.current = map;

    // Create persistent marker layer
    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;

    // Handle initial invalidateSize
    setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 150);

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.off(); // Remove all event listeners first
          mapInstanceRef.current.remove();
        } catch (e) {
          console.error("Leaflet cleanup error inside ReportMap:", e);
        }
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Handle Tile Updates based on Mode
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const tileUrl = isDarkMode
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

    const newTileLayer = L.tileLayer(tileUrl, {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19
    });

    newTileLayer.addTo(map);
    tileLayerRef.current = newTileLayer;
  }, [isDarkMode]);

  // Handle Fly-To Transitions when District/App-wide Filter Changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (customFocusArea && selectedDistrict === customFocusArea.name) {
      map.flyTo([customFocusArea.lat, customFocusArea.lng], customFocusArea.zoom, { duration: 1.5 });
    } else if (selectedDistrict && DISTRICT_CENTERS[selectedDistrict]) {
      const { lat, lng, zoom } = DISTRICT_CENTERS[selectedDistrict];
      map.flyTo([lat, lng], zoom, { duration: 1.5 });
    } else if (selectedReport) {
      const rLat = Number(selectedReport.lat);
      const rLng = Number(selectedReport.lng);
      if (!isNaN(rLat) && !isNaN(rLng) && rLat !== 0 && rLng !== 0) {
        map.flyTo([rLat, rLng], 14, { duration: 1.2 });
      } else {
        map.flyTo([20.5937, 78.9629], 5, { duration: 1.2 }); // Center on India as fallback
      }
    } else {
      // Fit to all active markers in reports
      const activeCoords = reports
        .filter((r) => {
          const lat = Number(r.lat);
          const lng = Number(r.lng);
          const hasValidCoords = !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;
          return hasValidCoords && (!selectedDistrict || r.district === selectedDistrict);
        })
        .map((r) => [Number(r.lat), Number(r.lng)] as L.LatLngExpression);

      if (activeCoords.length > 0) {
        const bounds = L.latLngBounds(activeCoords);
        map.flyToBounds(bounds, { padding: [50, 50], maxZoom: 12, duration: 1.5 });
      } else {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const { latitude, longitude } = position.coords;
              const safeLat = Number(latitude);
              const safeLng = Number(longitude);
              if (!isNaN(safeLat) && !isNaN(safeLng) && safeLat !== 0 && safeLng !== 0) {
                map.flyTo([safeLat, safeLng], 13, { duration: 1.5 });
              } else {
                map.flyTo([20.5937, 78.9629], 5, { duration: 1.2 });
              }
            },
            (error) => {
              console.warn("Location access denied or unavailable. Falling back to India center.", error);
              map.flyTo([20.5937, 78.9629], 5, { duration: 1.2 }); // Fallback if blocked
            }
          );
        } else {
          map.flyTo([20.5937, 78.9629], 5, { duration: 1.2 }); // Center on India if completely unsupported
        }
      }
    }
  }, [selectedDistrict, selectedReport, reports]);

  // Handle Marker & Heatmap Layer Repopulation on Data Change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    // Clear old layers
    markersLayer.clearLayers();

    // 1. Render Heatmap overlays first (pulsing backdrops)
    if (heatmapEnabled) {
      reports.forEach((r) => {
        // Skip resolved issues or filtered out districts
        if (r.status === "Resolved") return;
        if (selectedDistrict && r.district !== selectedDistrict) return;

        const lat = Number(r.lat);
        const lng = Number(r.lng);
        if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) return;

        const isHigh = r.priority === "High";
        
        // Dynamic Radius based on heatIntensity state
        let radius = isHigh ? 1300 : 800;
        let opacity = 0.28;
        if (heatIntensity === "Mild") {
          radius = isHigh ? 700 : 400;
          opacity = 0.16;
        } else if (heatIntensity === "Moderate") {
          radius = isHigh ? 1100 : 700;
          opacity = 0.23;
        } else if (heatIntensity === "Heavy") {
          radius = isHigh ? 1600 : 1000;
          opacity = 0.32;
        }

        // Dynamic Color based on thermalTheme state
        let color = "#ef4444";
        if (thermalTheme === "Crimson Alert") {
          color = isHigh ? "#ef4444" : "#f59e0b";
        } else if (thermalTheme === "Golden Ember") {
          color = isHigh ? "#ea580c" : "#eab308";
        } else if (thermalTheme === "Toxic Emerald") {
          color = isHigh ? "#059669" : "#10b981";
        } else if (thermalTheme === "Cyber Blue") {
          color = isHigh ? "#2563eb" : "#06b6d4";
        }

        const circleParams = {
          radius: radius,
          fillColor: color,
          fillOpacity: opacity,
          stroke: false,
          className: "leaflet-heatmap-circle pulsate-glow"
        };

        const heatNode = L.circle([lat, lng], circleParams);
        heatNode.addTo(markersLayer);
      });
    }

    // 2. Render Accurate Landmarks Markers
    LANDMARKS.forEach((landmark) => {
      // Only display landmarks that belong to the current active district filter to avoid visual noise
      if (selectedDistrict && landmark.city !== selectedDistrict) return;

      const starDiv = L.divIcon({
        html: `
          <div class="flex items-center justify-center -translate-x-[15px] -translate-y-[15px] group">
            <div class="w-7 h-7 bg-[#0284c7] hover:bg-[#0369a1] dark:bg-[#38bdf8] dark:hover:bg-[#0284c7] rounded-full shadow-lg border border-[#ffffff] dark:border-[#1e293b] flex items-center justify-center transition-all cursor-pointer">
              <svg class="w-3.5 h-3.5 text-[#ffffff] fill-[#ffffff]" viewBox="0 0 24 24">
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
              </svg>
            </div>
            <!-- Tooltip panel inside divicon for beautiful desktop visibility -->
            <div class="absolute bottom-8 bg-[#1f2937]/95 dark:bg-[#030712]/95 text-[#ffffff] p-2.5 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none border border-[#374151] flex flex-col gap-0.5 text-left select-none max-w-xs z-50">
              <p class="font-extrabold text-[11px] text-[#60a5fa] flex items-center gap-1 uppercase tracking-wide">📍 Landmark</p>
              <p class="font-black text-xs text-[#ffffff]">${landmark.name}</p>
              <p class="text-[10px] text-[#9ca3af] font-medium leading-normal whitespace-pre-wrap max-w-[180px]">${landmark.description}</p>
            </div>
          </div>
        `,
        className: "",
        iconSize: [30, 30],
        iconAnchor: [0, 0]
      });

      const lmMarker = L.marker([landmark.lat, landmark.lng], { icon: starDiv });
      lmMarker.bindPopup(`
        <div class="font-sans space-y-1 p-0.5 card-popup">
          <span class="inline-flex items-center bg-[#f0f9ff] dark:bg-[#0c1424] text-[#0284c7] dark:text-[#38bdf8] font-extrabold px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider mb-1">Landmark Indicator</span>
          <h4 class="font-black text-sm text-[#0f172a] dark:text-[#ffffff] leading-tight">${landmark.name}</h4>
          <p class="text-xs text-[#475569] dark:text-[#cbd5e1] leading-normal font-medium">${landmark.description}</p>
          <div class="pt-1.5 border-t border-[#e2e8f0] dark:border-[#1e293b] flex items-center gap-1 !mt-2">
            <span class="text-[10px] text-[#64748b] dark:text-[#94a3b8]">Located in: <strong>${landmark.city}</strong></span>
          </div>
        </div>
      `, { className: "rounded-2xl overflow-hidden font-sans", maxWidth: 220 });

      lmMarker.addTo(markersLayer);
    });

    // 3. Render Custom Report Pins
    reports.forEach((r) => {
      if (selectedDistrict && r.district !== selectedDistrict) return;

      const lat = Number(r.lat);
      const lng = Number(r.lng);
      if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) return;

      const isSelected = activePinId === r.id;
      const isHigh = r.priority === "High";

      const pinDiv = L.divIcon({
        html: `
          <div class="flex items-center justify-center -translate-x-[20px] -translate-y-[20px] select-none cursor-pointer">
            <!-- Pulsing outer ring -->
            ${(isHigh || isSelected) ? `
              <div class="absolute w-[34px] h-[34px] rounded-full animate-ping opacity-40 bg-[#dc2626]"></div>
            ` : ""}
            
            <!-- Solid center dot with custom category styling -->
            <div class="w-8.5 h-8.5 rounded-full shadow-lg border-2 border-[#ffffff] dark:border-[#1e293b] flex items-center justify-center transition-all ${getCategoryBgColorClass(r.category)} hover:scale-115">
              <div class="w-3.5 h-3.5 rounded-full border border-[#ffffff] dark:border-[#1e293b] ${
                r.status === "Resolved" ? "bg-[#22c55e]" :
                r.status === "In Progress" ? "bg-[#38bdf8]" :
                "bg-[#cbd5e1] dark:bg-[#475569]"
              }"></div>
            </div>
          </div>
        `,
        className: "",
        iconSize: [40, 40],
        iconAnchor: [0, 0]
      });

      const repMarker = L.marker([lat, lng], {
        icon: pinDiv,
        zIndexOffset: isSelected ? 2000 : (isHigh ? 900 : 100)
      });

      repMarker.on("click", () => {
        setActivePinId(activePinId === r.id ? null : r.id);
      });

      repMarker.addTo(markersLayer);
    });

    // Invalidate map layout to ensure precise loading box
    setTimeout(() => {
      map.invalidateSize();
    }, 100);

  }, [reports, selectedDistrict, activePinId, heatmapEnabled, isDarkMode, heatIntensity, thermalTheme]);

  // Clean layout size triggers
  useEffect(() => {
    if (mapInstanceRef.current) {
      setTimeout(() => {
        mapInstanceRef.current?.invalidateSize();
      }, 300);
    }
  }, [reports, selectedDistrict]);

  return (
    <div id="map-section-card" className="bg-[#ffffff] dark:bg-[#0c1424] border border-[#e2e8f0] dark:border-[#1e293b] rounded-2xl shadow-sm overflow-hidden p-5 flex flex-col h-full relative">
      
      {/* Top Header Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 select-none">
        <div>
          <h3 className="text-md font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wide">
            <MapIcon className="w-4.5 h-4.5 text-indigo-500" />
            Live Hyperlocal Spatial Map (India)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {selectedDistrict ? `Locked View: ${selectedDistrict}` : "Actual vector terrain overlay with dynamic landmarks & heat indexes"}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {/* Heatmap Toggle Button */}
          <button
            id="heatmap-toggle-btn"
            onClick={() => setHeatmapEnabled(!heatmapEnabled)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-250 flex items-center gap-1.5 cursor-pointer ${
              heatmapEnabled
                ? "bg-red-50 text-red-600 border border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900"
                : "bg-slate-50 text-slate-650 hover:bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
            }`}
          >
            <Flame className={`w-3.5 h-3.5 ${heatmapEnabled ? "fill-red-500 text-red-500 animate-pulse" : ""}`} />
            Heavy Heat {heatmapEnabled ? "On" : "Off"}
          </button>
          
          {/* Dynamic Hyperlocal Search Bar (connected to google maps/osm datasets) */}
          <div ref={searchContainerRef} className="relative z-[1000]" id="map-search-bar-wrapper">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowPredictions(true);
                }}
                onFocus={() => setShowPredictions(true)}
                placeholder="Search India cities/towns/villages..."
                className="bg-slate-50 border border-slate-200 dark:bg-slate-800 dark:border-slate-750 p-1.5 pl-8 pr-7 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 outline-none w-48 sm:w-60 focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500 transition-all placeholder:text-slate-450"
              />
              {isSearching ? (
                <div className="absolute right-2.5 w-3 h-3 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
              ) : searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSuggestions([]);
                  }}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  ×
                </button>
              ) : null}
            </div>

            {/* Suggestions Overlay Dropdown */}
            {showPredictions && suggestions.length > 0 && (
              <div className="absolute top-full mt-1 left-0 right-0 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl max-h-56 overflow-y-auto no-scrollbar z-[2000] p-1.5 min-w-[210px]">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSuggestion(item)}
                    className="w-full text-left px-3 py-2 text-[10.5px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-lg transition-colors truncate block cursor-pointer border-b border-b-slate-100/40 dark:border-b-slate-800/40 last:border-0"
                  >
                    📍 {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedDistrict && (
            <button
              id="clear-district-filter-btn"
              onClick={() => onSelectDistrict(null)}
              title="Reset View"
              className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 rounded-lg transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer flex items-center justify-center"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Quick City Navigation Option Bar Section (All districts, cities, towns, and villages are also searchable above!) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-2.5 no-scrollbar select-none border-b border-slate-100 dark:border-slate-800/60 font-sans">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500 whitespace-nowrap mr-1 flex items-center gap-1">
          <MapPin className="w-3 h-3 text-indigo-500" /> Focus City Option Bar:
        </span>
        {[
          { id: null, label: "🇮🇳 All India" },
          { id: "New Delhi", label: "Delhi" },
          { id: "Mumbai Suburban", label: "Mumbai" },
          { id: "Kolkata", label: "Kolkata" },
          { id: "Bengaluru Urban", label: "Bengaluru" },
          { id: "Pune", label: "Pune" },
          { id: "Hyderabad", label: "Hyderabad" },
          { id: "Chennai", label: "Chennai" },
          { id: "Ahmedabad", label: "Ahmedabad" },
          { id: "Jaipur", label: "Jaipur" },
          { id: "Lucknow", label: "Lucknow" },
          { id: "Patna", label: "Patna" },
          { id: "Guwahati", label: "Guwahati" },
          { id: "Kochi", label: "Kochi" }
        ].map((city) => {
          const isActive = selectedDistrict === city.id;
          return (
            <button
              key={city.id || "all-india"}
              onClick={() => onSelectDistrict(city.id)}
              className={`px-3 py-1 rounded-full text-[10px] font-extrabold transition-all border whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm dark:bg-indigo-500 dark:border-indigo-500 scale-102"
                  : "bg-slate-50 text-slate-650 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/85 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-705"
              }`}
            >
              {city.label}
            </button>
          );
        })}
      </div>

      {/* Dynamic Focus City Heat Custom Control Options - fully visible & adjustable! */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-[10px] font-sans pb-3 mb-3 border-b border-slate-105 dark:border-slate-800/60 select-none">
        {/* Heatmap Density Intensity Level */}
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-slate-450 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-red-500 animate-pulse" /> Heat Spot Density:
          </span>
          <div className="inline-flex rounded-lg bg-slate-50 border border-slate-150/80 dark:bg-slate-800/80 dark:border-slate-700/85 p-0.5">
            {(["Mild", "Moderate", "Heavy"] as const).map((level) => {
              const active = heatIntensity === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    setHeatIntensity(level);
                    setHeatmapEnabled(true); // Automatically ensure heatmap is overlaying the canvas
                  }}
                  className={`px-3 py-1 rounded-md text-[9.5px] font-extrabold transition-all cursor-pointer border-0 ${
                    active
                      ? "bg-white text-slate-900 border border-slate-200/50 dark:bg-slate-900 dark:text-white shadow-3xs"
                      : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-100"
                  }`}
                >
                  {level === "Mild" ? "Faint" : level === "Moderate" ? "Standard" : "Extreme 🔥"}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Thermal Gradient Color Spectrum */}
        <div className="flex items-center gap-2.5">
          <span className="font-extrabold text-slate-450 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Color Spectrum:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: "Crimson Alert", colorClass: "bg-red-500", label: "Crimson" },
              { id: "Golden Ember", colorClass: "bg-orange-500", label: "Ember" },
              { id: "Toxic Emerald", colorClass: "bg-emerald-500", label: "Emerald" },
              { id: "Cyber Blue", colorClass: "bg-blue-500", label: "Cyber" }
            ].map((theme) => {
              const active = thermalTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    setThermalTheme(theme.id as any);
                    setHeatmapEnabled(true); // Automatically ensure heatmap is enabled
                  }}
                  className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 text-[9px] font-extrabold border transition-all cursor-pointer ${
                    active
                      ? "bg-white border-slate-350 dark:bg-slate-900 dark:border-slate-650 text-slate-900 dark:text-white shadow-3xs scale-102"
                      : "bg-slate-50/50 border-slate-200 dark:bg-slate-800/40 dark:border-slate-750/30 text-slate-500 dark:text-slate-400 hover:text-slate-750 hover:bg-slate-100"
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${theme.colorClass} shadow-3xs`}></span>
                  <span>{theme.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Actual Map Canvas Base Container Box */}
      <div className="relative w-full aspect-[8/5] border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl overflow-hidden min-h-[350px] flex-1">
        {/* Custom Leaflet Map Container Element */}
        <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden z-10" />

        <button
          type="button"
          onClick={() => {
            const map = mapInstanceRef.current;
            if (!map) return;

            if (navigator.geolocation) {
              // Show a loading style or console note
              console.log("Fetching high accuracy location...");
              
              navigator.geolocation.getCurrentPosition(
                (position) => {
                  const { latitude, longitude, accuracy } = position.coords;
                  console.log(`Located with an accuracy radius of ${accuracy} meters.`);

                  // Smoothly glide to the user's precise coordinates with high zoom profile
                  map.flyTo([latitude, longitude], 16, {
                    duration: 2,
                    easeLinearity: 0.25
                  });

                  // Optional: Drop a temporary blue pulse circle marking user's accurate location radius
                  L.circle([latitude, longitude], {
                    radius: accuracy > 20 ? accuracy : 20, // minimum visible size
                    color: '#3b82f6',
                    fillColor: '#60a5fa',
                    fillOpacity: 0.15,
                    weight: 1.5
                  }).addTo(map);
                },
                (error) => {
                  console.error("High accuracy discovery failed.", error);
                  alert("Could not determine precise location. Please verify your browser location permissions.");
                },
                {
                  enableHighAccuracy: true, // Forces hardware GPS/WiFi triangulation over cell tower/IP lookups
                  timeout: 10000,           // Maximum wait time of 10 seconds
                  maximumAge: 0             // Prevents returning a cached old location
                }
              );
            }
          }}
          className="absolute top-3 right-12 z-[500] bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 p-2 rounded-lg shadow-md border border-slate-200 dark:border-slate-700 transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer active:scale-95"
          title="Locate my high-accuracy position"
        >
          <Navigation className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500 transform rotate-45" />
          <span>Your Location</span>
        </button>

        {/* Floating Custom Map Legend Overlays */}
        <div className="absolute bottom-3 left-3 bg-white/95 dark:bg-slate-900/95 border border-slate-100 dark:border-slate-800 p-2.5 rounded-lg text-[10px] space-y-1 shadow-sm max-w-44 select-none z-20 pointer-events-none font-sans scale-95 origin-bottom-left">
          <p className="font-bold text-slate-700 dark:text-slate-300 text-[10.5px] border-b border-b-slate-100 dark:border-b-slate-800 pb-1 mb-1 leading-none uppercase tracking-wider">LEGEND</p>
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-blue-600 rounded-full inline-block"></span> <span>Water Leak</span></div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-slate-600 rounded-full inline-block"></span> <span>Transit</span></div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-600 rounded-full inline-block"></span> <span>Waste Mgmt</span></div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-yellow-500 rounded-full inline-block"></span> <span>Safety/Light</span></div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-purple-650 rounded-full inline-block"></span> <span>Roadways</span></div>
            <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-600 rounded-full inline-block"></span> <span>Eco Care</span></div>
          </div>
          <div className="pt-1.5 mt-1.5 border-t border-t-slate-100 dark:border-t-slate-800 flex justify-between gap-1 text-[9px] text-slate-400 leading-none">
            <div className="flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 bg-slate-350 rounded-full inline-block"></span>
              <span>Reported</span>
            </div>
            <div className="flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full inline-block"></span>
              <span>Working</span>
            </div>
            <div className="flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block"></span>
              <span>Resolved</span>
            </div>
          </div>
        </div>

        {/* Floating City/District Indicator Tag */}
        {selectedDistrict && (
          <div className="absolute top-3 left-3 bg-indigo-600 text-white px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide shadow-md flex items-center gap-1 z-20 select-none">
            <Sparkles className="w-3 h-3 text-yellow-300 animate-pulse" />
            District: {selectedDistrict} (Locked)
          </div>
        )}
      </div>

      {/* Floating Pin Details Quick Slider Card Overlay */}
      <AnimatePresence>
        {activePin && (
          <motion.div
            id="active-pin-drawer"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="absolute bottom-5 right-5 left-5 md:left-auto md:w-96 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xl z-25 flex gap-3 overflow-hidden text-slate-850 dark:text-slate-100"
          >
            {activePin.imageUrl && (
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200/50">
                <img
                  src={activePin.imageUrl}
                  alt={activePin.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            <div className="flex-1 space-y-1 bg-white dark:bg-slate-900">
              <div className="flex items-start justify-between">
                <div className="flex flex-wrap gap-1">
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full inline-block border ${getCategoryBadgeClass(activePin.category)}`}>
                    {activePin.category}
                  </span>
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full inline-block ${
                    activePin.priority === "High" ? "bg-red-50 text-red-650" : activePin.priority === "Medium" ? "bg-amber-50 text-amber-655" : "bg-slate-50 text-slate-600"
                  }`}>
                    {activePin.priority}
                  </span>
                </div>
                <button
                  onClick={() => setActivePinId(null)}
                  className="text-slate-400 hover:text-slate-650 text-xs font-bold leading-none cursor-pointer p-0.5"
                >
                  ✕
                </button>
              </div>

              <h4 className="font-bold text-slate-900 dark:text-slate-50 text-xs line-clamp-1">
                {activePin.title}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight line-clamp-2">
                {activePin.description}
              </p>

              <div className="pt-2 border-t border-t-slate-100 dark:border-t-slate-800 flex items-center justify-between text-[10px]">
                <span className="text-slate-400">
                  Votes: <strong className="text-slate-700 dark:text-slate-300">{activePin.upvotes}</strong>
                </span>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => onSelectReport(activePin)}
                    className="text-indigo-650 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
                  >
                    View Details
                  </button>
                  {activePin.status !== "Resolved" && (
                    <button
                      onClick={() => onVerifyReport(activePin.id)}
                      className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 px-2.5 py-0.5 rounded-md font-bold cursor-pointer transition-colors"
                    >
                      Verify
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
