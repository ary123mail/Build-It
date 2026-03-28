import { useQuery } from "@tanstack/react-query";

export interface LocalNewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  seenDate: string;
  section?: string;
  lat: number;
  lng: number;
}

/** Deterministic [-0.5, 0.5) offset so markers don't jump on re-render */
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
  try {
    const d = new Date(raw);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "Recent";
  }
}

async function fetchLocalNews(
  city: string,
  lat: number,
  lng: number
): Promise<LocalNewsItem[]> {
  const safetyTerms = "crime OR shooting OR arrest OR fire OR accident OR violence OR theft OR assault OR emergency OR incident OR robbery OR murder OR police OR suspect OR flood OR storm OR disaster OR attack OR drug";
  const q = encodeURIComponent(`"${city}" AND (${safetyTerms})`);

  const url =
    `https://content.guardianapis.com/search` +
    `?q=${q}` +
    `&section=us-news` +
    `&show-fields=thumbnail,shortUrl` +
    `&page-size=15` +
    `&order-by=newest` +
    `&api-key=test`;

  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Guardian API error ${res.status}`);

  const data = await res.json();
  const results: Array<Record<string, unknown>> = data?.response?.results ?? [];

  if (results.length === 0) {
    // Fall back: search just the state/country level
    const fallbackQ = encodeURIComponent(safetyTerms);
    const fallbackUrl =
      `https://content.guardianapis.com/search` +
      `?q=${fallbackQ}` +
      `&section=us-news` +
      `&show-fields=thumbnail` +
      `&page-size=12` +
      `&order-by=newest` +
      `&api-key=test`;

    const fb = await fetch(fallbackUrl, { signal: AbortSignal.timeout(8000) });
    if (fb.ok) {
      const fbData = await fb.json();
      results.push(...(fbData?.response?.results ?? []));
    }
  }

  return results.slice(0, 12).map((r, i) => {
    const articleUrl = (r.webUrl as string) ?? "#";
    const title = (r.webTitle as string) ?? "Local Alert";
    const key = articleUrl + String(i);
    return {
      id: `news-${i}`,
      title,
      url: articleUrl,
      source: "The Guardian",
      seenDate: formatDate((r.webPublicationDate as string) ?? ""),
      section: (r.sectionName as string) ?? "US News",
      // Scatter within ~1.5 miles of user; deterministic so markers are stable
      lat: lat + deterministicOffset(key, 1) * 0.032,
      lng: lng + deterministicOffset(key, 2) * 0.042,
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
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}
