import { useQuery } from "@tanstack/react-query";

export interface LocalNewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  seenDate: string;
  lat: number;
  lng: number;
}

function extractCity(displayName: string): string {
  const parts = displayName.split(",").map((p) => p.trim());
  for (const part of parts) {
    if (
      !/^\d/.test(part) &&
      !/^(United States|USA|US)$/i.test(part) &&
      part.length > 2 &&
      part.length < 40
    ) {
      return part;
    }
  }
  return parts[0];
}

async function fetchLocalNews(
  city: string,
  lat: number,
  lng: number
): Promise<LocalNewsItem[]> {
  const params = new URLSearchParams({ city, lat: String(lat), lng: String(lng) });
  const res = await fetch(`/api/local-news?${params}`, {
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`News API error ${res.status}`);
  const data = await res.json();
  return data.items ?? [];
}

export function useLocalNews(
  displayName: string | undefined,
  lat: number | null,
  lng: number | null
) {
  const city = displayName ? extractCity(displayName) : "";
  return useQuery({
    queryKey: ["local-news", city],
    queryFn: () => fetchLocalNews(city, lat!, lng!),
    enabled: !!city && lat !== null && lng !== null,
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}
