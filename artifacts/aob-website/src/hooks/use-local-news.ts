import { useQuery } from "@tanstack/react-query";

export interface LocalNewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  seenDate: string;
  image?: string;
  lat: number;
  lng: number;
}

/** Deterministic [-0.5, 0.5) offset based on a string so markers don't jump on re-render */
function deterministicOffset(str: string, seed: number): number {
  let h = seed * 2654435761;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 2246822519);
    h ^= h >>> 13;
  }
  return ((h >>> 0) % 10000) / 10000 - 0.5;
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

function formatDate(raw: string): string {
  // GDELT format: 20240315T120000Z
  try {
    const s = raw.replace(/T(\d{6})Z$/, "");
    const d = new Date(
      `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`
    );
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return "Recent";
  }
}

async function fetchLocalNews(
  city: string,
  lat: number,
  lng: number
): Promise<LocalNewsItem[]> {
  const safetyTerms =
    "(crime OR shooting OR arrest OR fire OR accident OR violence OR theft OR assault OR emergency OR alert OR incident OR police OR suspect OR robbery OR murder OR stabbing OR flood OR storm)";
  const q = encodeURIComponent(`"${city}" ${safetyTerms}`);
  const url =
    `https://api.gdeltproject.org/api/v2/doc/doc` +
    `?query=${q}&mode=artlist&maxrecords=15&format=json` +
    `&SOURCECOUNTRY=US&SOURCELANG=English&sort=date`;

  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error("GDELT fetch failed");

  const data = await res.json();
  const articles: Array<Record<string, string>> = data.articles ?? [];

  return articles.slice(0, 12).map((a, i) => {
    const key = a.url ?? String(i);
    return {
      id: `news-${i}`,
      title: a.title ?? "Local Alert",
      url: a.url ?? "#",
      source: a.domain ?? "Local News",
      seenDate: formatDate(a.seendate ?? ""),
      image: a.socialimage || undefined,
      // Scatter within ~1.5 miles of user; deterministic so they don't jump
      lat: lat + deterministicOffset(key, 1) * 0.035,
      lng: lng + deterministicOffset(key, 2) * 0.045,
    };
  });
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
    staleTime: 10 * 60 * 1000, // 10 min
    retry: 1,
  });
}
