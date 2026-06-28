import { useState, useEffect, useRef } from "react";
import { useMap, useMapsLibrary, Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";
import { Search, MapPin, Navigation, Compass } from "lucide-react";
import LocationPickerMock from "./LocationPickerMock";

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const isKeyValid = (key: string) => {
  return typeof key === 'string' && key.startsWith('AIzaSy') && key.length > 20 && !key.toLowerCase().includes('dummy');
};
const hasValidKey = isKeyValid(API_KEY);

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

function LocationPickerGoogle({ onLocationChange, initialValue }: LocationPickerProps) {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  
  const [searchQuery, setSearchQuery] = useState("");
  const [predictions, setPredictions] = useState<google.maps.places.AutocompletePrediction[]>([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const [selectedLocation, setSelectedLocation] = useState<LocationDetails>({
    district: initialValue?.district || "Bengaluru Urban",
    city: initialValue?.city || "Bengaluru",
    state: initialValue?.state || "Karnataka",
    pincode: initialValue?.pincode || "560001",
    localName: initialValue?.localName || "M.G. Road",
    lat: initialValue?.lat || 12.9716,
    lng: initialValue?.lng || 77.5946
  });

  const autocompleteServiceRef = useRef<google.maps.places.AutocompleteService | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.google && window.google.maps) {
      if (!autocompleteServiceRef.current) {
        autocompleteServiceRef.current = new window.google.maps.places.AutocompleteService();
      }
      if (!geocoderRef.current) {
        geocoderRef.current = new window.google.maps.Geocoder();
      }
    }
  }, [placesLib]);

  useEffect(() => {
    if (!searchQuery || searchQuery.length < 3 || !autocompleteServiceRef.current) {
      setPredictions([]);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      setIsSearching(true);
      autocompleteServiceRef.current?.getPlacePredictions(
        {
          input: searchQuery,
          componentRestrictions: { country: "IN" }, 
          types: ["geocode", "establishment"]
        },
        (results, status) => {
          setIsSearching(false);
          if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
            setPredictions(results);
          } else {
            setPredictions([]);
          }
        }
      );
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const parseAddress = (addressComponents: google.maps.GeocoderAddressComponent[]): Omit<LocationDetails, 'lat' | 'lng'> => {
    let district = "";
    let city = "";
    let state = "";
    let pincode = "";
    let localName = "";

    addressComponents.forEach((component) => {
      const types = component.types;
      if (types.includes("administrative_area_level_1")) {
        state = component.long_name;
      }
      if (types.includes("administrative_area_level_2")) {
        district = component.long_name;
      }
      if (types.includes("locality")) {
        city = component.long_name;
      }
      if (types.includes("sublocality") || types.includes("sublocality_level_1") || types.includes("neighborhood")) {
        if (!localName || component.long_name.length < localName.length) {
          localName = component.long_name;
        }
      }
      if (types.includes("postal_code")) {
        pincode = component.long_name;
      }
    });

    if (!district) district = city || state || "Unknown District";
    if (!city) city = district || "Indian City";
    if (!localName) {
      const routeComp = addressComponents.find(c => c.types.includes("route") || c.types.includes("sublocality_level_2"));
      localName = routeComp?.long_name || city || "Local Hub";
    }

    return { district, city, state, pincode, localName };
  };

  const handleSelectPrediction = (prediction: google.maps.places.AutocompletePrediction) => {
    setSearchQuery(prediction.description);
    setShowPredictions(false);

    if (!geocoderRef.current) return;

    geocoderRef.current.geocode({ placeId: prediction.place_id }, (results, status) => {
      if (status === "OK" && results && results[0]) {
        const geoResult = results[0];
        const lat = geoResult.geometry.location.lat();
        const lng = geoResult.geometry.location.lng();
        const addressDetails = parseAddress(geoResult.address_components);

        const updated: LocationDetails = { ...addressDetails, lat, lng };
        setSelectedLocation(updated);
        onLocationChange(updated);

        if (map) {
          map.panTo({ lat, lng });
          map.setZoom(15);
        }
      }
    });
  };

  const handleMapClick = (e: any) => {
    if (!e.detail?.latLng || !geocoderRef.current) return;
    const { lat, lng } = e.detail.latLng;

    geocoderRef.current.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === "OK" && results && results[0]) {
        const geoResult = results[0];
        const addressDetails = parseAddress(geoResult.address_components);

        const updated: LocationDetails = { ...addressDetails, lat, lng };
        setSelectedLocation(updated);
        onLocationChange(updated);
      }
    });
  };

  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          if (geocoderRef.current) {
            geocoderRef.current.geocode(
              { location: { lat, lng }, region: 'IN' }, 
              (results, status) => {
                if (status === "OK" && results && results[0]) {
                  const addressDetails = parseAddress(results[0].address_components);
                  const updated: LocationDetails = { ...addressDetails, lat, lng };
                  setSelectedLocation(updated);
                  onLocationChange(updated);
                  if (map) {
                    map.panTo({ lat, lng });
                    map.setZoom(14);
                  }
                }
              }
            );
          }
        },
        () => {
          console.warn("Geolocation service failed.");
        }
      );
    }
  };

  return (
    <div className="space-y-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 shadow-3xs select-none">
      
      {/* 1. Header Controls */}
      <div className="flex items-center justify-between">
        <h4 className="text-[10.5px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-indigo-500" />
          Spatial Autocompletion
        </h4>
        
        <button
          type="button"
          onClick={handleLocateMe}
          className="text-[11px] font-black text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-1 cursor-pointer transition-transform active:scale-95"
        >
          <Navigation className="w-3.5 h-3.5 rotate-45 fill-indigo-600 dark:fill-indigo-400" />
          <span>Your Location</span>
        </button>
      </div>

      {/* 2. Search Box */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowPredictions(true);
            }}
            placeholder="Type any Indian city, town, village, or district..."
            className="w-full bg-slate-50 border border-slate-200/50 p-2.5 pl-9 rounded-xl text-xs text-slate-900 focus:bg-white outline-none focus:ring-1 focus:ring-indigo-500 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-100 placeholder:text-slate-400"
          />
          {isSearching && (
            <div className="absolute right-3 w-3.5 h-3.5 border-2 border-slate-300 border-t-indigo-500 rounded-full animate-spin"></div>
          )}
        </div>

        {showPredictions && predictions.length > 0 && (
          <div className="absolute left-0 right-0 mt-1 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl z-50 text-xs overflow-hidden max-h-48 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-850">
            {predictions.map((p) => (
              <div
                key={p.place_id}
                onClick={() => handleSelectPrediction(p)}
                className="p-2.5 px-3.5 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer flex gap-2 items-start"
              >
                <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                <span className="text-slate-700 dark:text-slate-300 line-clamp-1">{p.description}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Interactive Mini Picker Map Canvas */}
      <div className="relative w-full h-[180px] rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
        <Map
          defaultCenter={{ lat: 20.5937, lng: 78.9629 }} 
          center={{ lat: selectedLocation.lat, lng: selectedLocation.lng }}
          zoom={selectedLocation.lat === 20.5937 ? 4.5 : 13.5}
          mapId="MINI_LOCATION_PICK_MAP"
          disableDefaultUI={true}
          gestureHandling="greedy"
          onClick={handleMapClick}
          internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
          className="w-full h-full"
        >
          <AdvancedMarker
            position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }}
            draggable={true}
            onDragEnd={(e) => {
              if (e.latLng) {
                const lat = e.latLng.lat();
                const lng = e.latLng.lng();
                geocoderRef.current?.geocode(
                  { location: { lat, lng } }, 
                  (results: any, status: string) => {
                    if (status === "OK" && results && results[0]) {
                      const addressDetails = parseAddress(results[0].address_components);
                      const updated = { ...addressDetails, lat, lng };
                      setSelectedLocation(updated);
                      onLocationChange(updated);
                    }
                  }
                );
              }
            }}
          >
            <Pin background="#6366F1" borderColor="#312E81" glyphColor="#FFF" />
          </AdvancedMarker>
        </Map>
        
        <button 
          type="button" 
          onClick={handleLocateMe}
          className="absolute top-2 right-2 z-20 bg-white text-slate-800 p-2 rounded-lg shadow-md font-bold text-xs cursor-pointer"
        >
          Your Location
        </button>

        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-slate-900/80 backdrop-blur-3xs text-white px-2 py-0.5 rounded text-[9px] pointer-events-none uppercase font-semibold tracking-wider whitespace-nowrap z-10">
          Drag Neon Pin to Adjust Location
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

export default function LocationPicker(props: LocationPickerProps) {
  if (!hasValidKey) {
    return <LocationPickerMock {...props} />;
  }
  return <LocationPickerGoogle {...props} />;
}