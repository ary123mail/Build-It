import { useQuery } from "@tanstack/react-query";

export interface OverpassEssential {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  address: string;
  distanceMiles: number;
}

export const ESSENTIAL_CONFIG: Record<string, { label: string; color: string; emoji: string; bg: string }> = {
  hospital:     { label: "Hospital",      color: "#ef4444", emoji: "🏥", bg: "#ef444420" },
  pharmacy:     { label: "Pharmacy",      color: "#3b82f6", emoji: "💊", bg: "#3b82f620" },
  supermarket:  { label: "Grocery",       color: "#22c55e", emoji: "🛒", bg: "#22c55e20" },
  library:      { label: "Library",       color: "#f97316", emoji: "📚", bg: "#f9731620" },
  park:         { label: "Park",          color: "#4ade80", emoji: "🌳", bg: "#4ade8020" },
  police:       { label: "Police",        color: "#60a5fa", emoji: "🚔", bg: "#60a5fa20" },
  fire_station: { label: "Fire Station",  color: "#f87171", emoji: "🚒", bg: "#f8717120" },
  school:       { label: "School",        color: "#fbbf24", emoji: "🏫", bg: "#fbbf2420" },
  bank:         { label: "Bank",          color: "#a78bfa", emoji: "🏦", bg: "#a78bfa20" },
  fuel:         { label: "Gas Station",   color: "#94a3b8", emoji: "⛽", bg: "#94a3b820" },
};

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3958.8;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLng = (lng2 - lng1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function detectCategory(tags: Record<string, string>): string {
  if (tags.amenity === "hospital") return "hospital";
  if (tags.amenity === "pharmacy") return "pharmacy";
  if (tags.amenity === "library") return "library";
  if (tags.amenity === "police") return "police";
  if (tags.amenity === "fire_station") return "fire_station";
  if (tags.amenity === "school") return "school";
  if (tags.amenity === "bank") return "bank";
  if (tags.amenity === "fuel") return "fuel";
  if (tags.shop === "supermarket" || tags.shop === "grocery" || tags.shop === "convenience") return "supermarket";
  if (tags.leisure === "park") return "park";
  return "";
}

async function fetchOverpassEssentials(lat: number, lng: number): Promise<OverpassEssential[]> {
  const radius = 3219; // 2 miles in meters
  const query = `
[out:json][timeout:30];
(
  node["amenity"~"hospital|pharmacy|library|police|fire_station|school|bank|fuel"](around:${radius},${lat},${lng});
  node["shop"~"supermarket|grocery|convenience"](around:${radius},${lat},${lng});
  node["leisure"="park"](around:${radius},${lat},${lng});
  way["amenity"~"hospital|pharmacy|library|police|fire_station|school|bank|fuel"](around:${radius},${lat},${lng});
  way["shop"~"supermarket|grocery"](around:${radius},${lat},${lng});
  way["leisure"="park"](around:${radius},${lat},${lng});
);
out center;
`.trim();

  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query,
    headers: { "Content-Type": "text/plain" },
  });

  if (!res.ok) throw new Error("Overpass API error");
  const data = await res.json();

  const seen: Record<string, number> = {};
  const results: OverpassEssential[] = [];

  for (const el of data.elements ?? []) {
    const elLat: number = el.type === "way" ? el.center?.lat : el.lat;
    const elLng: number = el.type === "way" ? el.center?.lon : el.lon;
    if (!elLat || !elLng) continue;

    const tags: Record<string, string> = el.tags ?? {};
    const name: string = tags.name ?? "";
    if (!name) continue;

    const category = detectCategory(tags);
    if (!category) continue;

    seen[category] = (seen[category] ?? 0) + 1;
    if (seen[category] > 3) continue;

    const address = [
      tags["addr:housenumber"],
      tags["addr:street"],
      tags["addr:city"] || tags["addr:suburb"],
    ]
      .filter(Boolean)
      .join(" ");

    results.push({
      id: String(el.id),
      name,
      category,
      lat: elLat,
      lng: elLng,
      address: address || "See on map",
      distanceMiles: haversine(lat, lng, elLat, elLng),
    });
  }

  return results.sort((a, b) => a.distanceMiles - b.distanceMiles).slice(0, 24);
}

export function useOverpassEssentials(lat: number | null, lng: number | null) {
  return useQuery({
    queryKey: ["overpass-essentials", lat?.toFixed(4), lng?.toFixed(4)],
    queryFn: () => fetchOverpassEssentials(lat!, lng!),
    enabled: lat !== null && lng !== null,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
