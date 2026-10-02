import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

const normalizeCity = (value) => {
  return (
    value?.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.,]/g, "") || ""
  );
};

function LocationAutocomplete({
  label,
  placeholder = "Search location",
  onPlaceSelect,
}) {
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const containerRef = useRef(null);
  const selectedPlaceRef = useRef(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setSuggestions([]);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (selectedPlaceRef.current) {
      selectedPlaceRef.current = false;
      return;
    }

    if (!inputValue.trim() || !MAPBOX_TOKEN) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    if (inputValue.trim().length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    let cancelled = false;
    const currentRequestId = ++requestIdRef.current;

    const getSuggestions = async () => {
      try {
        setIsLoading(true);

        const response = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
            inputValue.trim()
          )}.json?access_token=${MAPBOX_TOKEN}&country=in&types=place,locality,neighborhood,address,poi`
        );
        const data = await response.json();

        if (cancelled || currentRequestId !== requestIdRef.current) {
          return;
        }

        const validSuggestions = data.features || [];
        setSuggestions(validSuggestions);
        setIsOpen(validSuggestions.length > 0);
      } catch (error) {
        if (!cancelled) {
          console.error("Mapbox Autocomplete Error:", error);
          setSuggestions([]);
          setIsOpen(false);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    const timeoutId = setTimeout(getSuggestions, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [inputValue]);

  const handleInputChange = (event) => {
    const newValue = event.target.value;

    selectedPlaceRef.current = false;
    setInputValue(newValue);

    if (!newValue.trim()) {
      setSuggestions([]);
      setIsOpen(false);
    }
  };

  const handleSelect = (feature) => {
    setIsOpen(false);
    setSuggestions([]);

    const [longitude, latitude] = feature.center;
    
    let city = feature.text;
    let state = "";
    let country = "India";

    if (feature.context) {
      const regionContext = feature.context.find((c) => c.id.startsWith("region"));
      if (regionContext) state = regionContext.text;

      const countryContext = feature.context.find((c) => c.id.startsWith("country"));
      if (countryContext) country = countryContext.text;
      
      const placeContext = feature.context.find((c) => c.id.startsWith("place"));
      if (placeContext && !feature.id.startsWith("place")) {
         city = placeContext.text;
      }
    }

    const cityNormalized = normalizeCity(city);

    const selectedLocation = {
      placeId: feature.id || "",
      placeName: feature.text || "",
      address: feature.place_name || "",
      city,
      cityNormalized,
      state,
      country,
      latitude,
      longitude,
    };

    selectedPlaceRef.current = true;
    setInputValue(selectedLocation.placeName || selectedLocation.address);
    onPlaceSelect?.(selectedLocation);
  };

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="mb-2 block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <MapPin className="h-4 w-4 text-slate-400" />
        </div>

        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => {
            if (suggestions.length > 0 && !selectedPlaceRef.current) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          autoComplete="off"
          className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
        />

        {isLoading && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-4">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
          </div>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="max-h-72 overflow-y-auto p-1.5">
            {suggestions.map((suggestion) => {
              return (
                <button
                  key={suggestion.id}
                  type="button"
                  onMouseDown={(event) => {
                    event.preventDefault();
                  }}
                  onClick={() => handleSelect(suggestion)}
                  className="flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-slate-50 active:bg-slate-100"
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
                    <MapPin className="h-4 w-4 text-slate-500" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {suggestion.text || ""}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {suggestion.place_name?.replace(suggestion.text + ", ", "") || ""}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 px-3 py-2 text-right text-[10px] text-slate-400">
            Powered by Mapbox
          </div>
        </div>
      )}
    </div>
  );
}

export default LocationAutocomplete;
