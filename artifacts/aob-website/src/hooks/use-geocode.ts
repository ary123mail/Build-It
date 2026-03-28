import { useState, useCallback } from "react";

export interface GeoLocation {
  lat: number;
  lng: number;
  displayName: string;
}

export function useGeocode() {
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const geocodeZip = useCallback(async (zip: string, country = "US") => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(zip)}&country=${country}&format=json&limit=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      if (data && data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const loc: GeoLocation = {
          lat: parseFloat(lat),
          lng: parseFloat(lon),
          displayName: display_name,
        };
        setLocation(loc);
        return loc;
      } else {
        setError("ZIP code not found");
        return null;
      }
    } catch {
      setError("Could not look up location");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { location, loading, error, geocodeZip };
}
