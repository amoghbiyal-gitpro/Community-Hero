import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, Navigation, Compass, Star, CheckCircle, RefreshCw } from "lucide-react";
import L from "leaflet";
// @ts-ignore
import "leaflet/dist/leaflet.css";

interface LocationDetails {
  district: string;
  city: string;
  state: string;
  pincode: string;
  localName: string;
  lat: number;
  lng: number;
}

interface LocationPickerProps {
  onLocationChange: (details: LocationDetails) => void;
  initialValue?: Partial<LocationDetails>;
}

export default function LocationPickerMock({ onLocationChange, initialValue }: LocationPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [predictions, setPredictions] = useState<any[]>([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Core structured geographical state
  const [selectedLocation, setSelectedLocation] = useState<LocationDetails>({
    district: initialValue?.district || "Bengaluru Urban",
    city: initialValue?.city || "Bengaluru",
    state: initialValue?.state || "Karnataka",
    pincode: initialValue?.pincode || "560001",
    localName: initialValue?.localName || "M.G. Road Metro",
    lat: initialValue?.lat || 12.9716,
    lng: initialValue?.lng || 77.5946
  });

  // Parse Nominatim Address details to match Indian Geopolitical Schema
  const parseOsmAddress = (address: any) => {
    const state = address.state || address.territory || address.region || "Unknown State";
    
    // In India, sometimes state_district is under county, administrative_area_level_2, etc.
    const district = address.state_district || address.county || address.district || address.subdistrict || address.city_district || "";
    const city = address.city || address.town || address.village || address.suburb || address.municipality || district || "";
    const pincode = address.postcode || "";
    
    // Fallbacks for local details
    const localName = address.neighbourhood || address.suburb || address.road || address.suburb || address.amenity || city || "Local Hub";

    return {
      state,
      district: district || city || "Unknown District",
      city: city || "Unknown City",
      pincode,
      localName
    };
  };

  // Perform nominatim search debounce
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 3) {
      setPredictions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&countrycodes=in&addressdetails=1&limit=6`;
        const res = await fetch(url, {
          headers: {
            "Accept-Language": "en"
          }
        });
        if (res.ok) {
          const data = await res.json();
          setPredictions(data);
        }
      } catch (err) {
        console.error("Nominatim search failed in location picker fallback", err);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Handle selected auto-fill suggestion
  const handleSelectPrediction = (place: any) => {
    const lat = Number(place.lat);
    const lng = Number(place.lon);
    
    const parsed = parseOsmAddress(place.address || {});
    const updated: LocationDetails = {
      ...parsed,
      lat,
      lng
    };

    setSelectedLocation(updated);
    onLocationChange(updated);
    setSearchQuery(place.display_name);
    setShowPredictions(false);

    // Zoom and pan Leaflet map to new coordinate
    if (mapRef.current) {
      mapRef.current.setView([lat, lng], 14);
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      }
    }
  };

  // Use OSM Reverse Geocoding API to parse coordinates address structure
  const fetchAddressFromCoords = async (lat: number, lng: number) => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
      const res = await fetch(url, {
        headers: {
          "Accept-Language": "en"
        }
      });
      if (res.ok) {
        const place = await res.json();
        const parsed = parseOsmAddress(place.address || {});
        
        const updated: LocationDetails = {
          ...parsed,
          lat,
          lng
        };
        setSelectedLocation(updated);
        onLocationChange(updated);
      }
    } catch (err) {
      console.error("OSM Reverse Geocoding failed", err);
    }
  };

  // Geolocation trigger
  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = Number(position.coords.latitude);
          const lng = Number(position.coords.longitude);
          if (lat && lng && !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
            if (mapRef.current) {
              mapRef.current.setView([lat, lng], 15);
              if (markerRef.current) {
                markerRef.current.setLatLng([lat, lng]);
              }
            }
            fetchAddressFromCoords(lat, lng);
          } else {
            console.warn("Invalid Geolocation coordinates received.");
          }
        },
        () => {
          console.warn("Geolocation browser permission failed or timed out.");
        }
      );
    }
  };

  // Sync state changes with text fields manually
  const handleFieldChange = (field: keyof Omit<LocationDetails, 'lat' | 'lng'>, val: string) => {
    const updated = {
      ...selectedLocation,
      [field]: val
    };
    setSelectedLocation(updated);
    onLocationChange(updated);
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Clean up container innerHTML before creating the map to prevent double-initialization residue
    containerRef.current.innerHTML = "";

    // Center of India or initial value
    const rawLat = Number(selectedLocation.lat);
    const rawLng = Number(selectedLocation.lng);
    const initLat = isNaN(rawLat) || rawLat === 0 ? 12.9716 : rawLat;
    const initLng = isNaN(rawLng) || rawLng === 0 ? 77.5946 : rawLng;

    const map = L.map(containerRef.current, {
      center: [initLat, initLng],
      zoom: 13,
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 19
    }).addTo(map);

    // Beautiful custom marker div representing a digital neon pinpoint
    const customPinHtml = `
      <div class="relative flex items-center justify-center">
        <div class="absolute w-8 h-8 bg-indigo-500/30 rounded-full animate-ping"></div>
        <div class="w-6 h-6 bg-indigo-600 rounded-full border border-white flex items-center justify-center shadow-lg text-white">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
          </svg>
        </div>
      </div>
    `;

    const customPinIcon = L.divIcon({
      html: customPinHtml,
      className: "leaflet-neon-dot",
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    const marker = L.marker([initLat, initLng], {
      icon: customPinIcon,
      draggable: true
    }).addTo(map);

    marker.on("dragend", (e: any) => {
      const { lat, lng } = e.target.getLatLng();
      const numLat = Number(lat);
      const numLng = Number(lng);
      if (!isNaN(numLat) && !isNaN(numLng) && numLat !== 0 && numLng !== 0) {
        fetchAddressFromCoords(numLat, numLng);
      }
    });

    map.on("click", (e: any) => {
      const { lat, lng } = e.latlng;
      const numLat = Number(lat);
      const numLng = Number(lng);
      if (!isNaN(numLat) && !isNaN(numLng) && numLat !== 0 && numLng !== 0) {
        marker.setLatLng([numLat, numLng]);
        fetchAddressFromCoords(numLat, numLng);
      }
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      if (mapRef.current) {
        try {
          mapRef.current.off(); // Remove all event listeners first
          mapRef.current.remove();
        } catch (e) {
          console.error("Leaflet cleanup error inside LocationPickerMock:", e);
        }
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  return (
    <div className="space-y-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 shadow-3xs select-none">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/20 px-2.5 py-1 rounded text-[8.5px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest leading-none">
          <Compass className="w-3 h-3 text-indigo-500 animate-spin-slow inline-block" />
          Spatial Autocompletion
        </span>
        <button
          type="button"
          onClick={handleLocateMe}
          className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
        >
          <Navigation className="w-3 h-3 rotate-45 text-indigo-505" />
          Locate Me
        </button>
      </div>

      {/* Autocomplete Input Search */}
      <div className="relative" id="picker-autocomplete-container">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowPredictions(true);
            }}
            onFocus={() => setShowPredictions(true)}
            placeholder="Type any Indian city, town, village, or district..."
            className="w-full bg-slate-50 border border-slate-200/50 p-2.5 pl-9 pr-8 rounded-xl text-xs text-slate-900 focus:bg-white outline-none focus:ring-1 focus:ring-indigo-500 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-bold"
          />
          {isSearching && (
            <div className="absolute right-3 w-3.5 h-3.5 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
          )}
        </div>

        {/* Dynamic Prediction overlay card */}
        {showPredictions && predictions.length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl z-[9999] text-xs overflow-hidden max-h-52 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-850 p-1">
            {predictions.map((p) => (
              <button
                key={p.place_id}
                type="button"
                onClick={() => handleSelectPrediction(p)}
                className="w-full text-left p-2.5 px-3 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer flex gap-2 items-start rounded-lg transition-colors border-0"
              >
                <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                <div className="text-left select-none">
                  <p className="text-slate-800 dark:text-slate-200 font-bold line-clamp-1">{p.display_name}</p>
                  <p className="text-[10px] text-slate-400">District: {p.address?.state_district || p.address?.county || "Local"}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Real Interactive Leaflet fallback integration */}
      <div className="relative w-full h-[180px] rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800" id="picker-leaflet-box">
        <div ref={containerRef} className="w-full h-full" />
        
        {/* Absolute pin tutorial */}
        <div className="absolute bottom-2 right-2 bg-slate-900/80 backdrop-blur-3xs text-white px-2 py-0.5 rounded text-[8.5px] pointer-events-none uppercase font-semibold tracking-wider z-[1000]">
          Drag neon pin to adjust location
        </div>
      </div>

      {/* 4. Display Current Resolved Address Summary (Text fields are completely removed) */}
      <div className="pt-2 border-t border-t-slate-100 dark:border-t-slate-850 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-bold text-slate-400 text-[9px] uppercase tracking-wider block mb-1">Target Area Location:</span>
        <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
          📍 {selectedLocation.localName}, {selectedLocation.city}, {selectedLocation.state} {selectedLocation.pincode ? `- ${selectedLocation.pincode}` : ""}
        </p>
      </div>
    </div>
  );
}
