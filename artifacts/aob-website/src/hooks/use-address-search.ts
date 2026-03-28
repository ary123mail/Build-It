import { useState, useCallback, useRef } from "react";
import type { GeoLocation } from "./use-geocode";

export interface AddressSuggestion {
  displayName: string;
  shortName: string;
  loc: GeoLocation;
}

export function useAddressSearch() {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback((query: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=6&addressdetails=1`,
          { headers: { "Accept-Language": "en" } }
        );
        const data = await res.json();
        const results: AddressSuggestion[] = (data || []).map((item: any) => {
          const a = item.address || {};
          const parts = [
            a.house_number && a.road ? `${a.house_number} ${a.road}` : a.road,
            a.city || a.town || a.village || a.county,
            a.state,
            a.country_code?.toUpperCase(),
          ].filter(Boolean);
          return {
            displayName: item.display_name,
            shortName: parts.join(", "),
            loc: {
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
              displayName: item.display_name,
            },
          };
        });
        setSuggestions(results);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 350);
  }, []);

  const clear = useCallback(() => setSuggestions([]), []);

  return { suggestions, searching, search, clear };
}
