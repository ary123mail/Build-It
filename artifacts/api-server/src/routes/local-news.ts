import { Router, type IRouter } from "express";

const router: IRouter = Router();

const CRIME_ACCIDENT_KEYWORDS = [
  "crime", "criminal", "arrest", "arrested", "police", "shooting", "shot",
  "stabbing", "stabbed", "robbery", "robber", "burglar", "burglary", "theft",
  "stolen", "homicide", "murder", "killed", "assault", "attack", "attacked",
  "accident", "crash", "collision", "injured", "injuries", "fatal", "fire",
  "explosion", "overdose", "drug", "drugs", "suspect", "charged", "indicted",
  "fleeing", "pursuit", "manhunt", "gang", "violence", "shooting", "victim",
  "hit-and-run", "hit and run", "pedestrian struck", "dead", "fatally",
  "missing", "abducted", "kidnap", "sexual assault", "rape",
];

function extractCDATA(s: string): string {
  return s.replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1").trim();
}

function extractTag(xml: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = xml.match(re);
  return m ? extractCDATA(m[1]).trim() : "";
}

function extractAttr(xml: string, tag: string, attr: string): string {
  const re = new RegExp(`<${tag}[^>]*\\s${attr}=["']([^"']*)["']`, "i");
  const m = xml.match(re);
  return m ? m[1].trim() : "";
}

interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  pubDate: string;
}

function parseRSS(xml: string): NewsItem[] {
  const items: NewsItem[] = [];
  const itemRe = /<item[\s>]([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = itemRe.exec(xml)) !== null) {
    const block = match[1];
    const title = extractTag(block, "title");
    // Google News RSS sometimes puts the URL in <link> (text) or <guid>
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
    const link = linkMatch ? extractCDATA(linkMatch[1]).trim() : "";
    const guid = extractTag(block, "guid");
    const url = link || guid || "";
    const source = extractTag(block, "source") || extractAttr(block, "source", "url") || "";
    const pubDate = extractTag(block, "pubDate");

    if (title && url) {
      items.push({ id: `n${idx++}`, title, url, source, pubDate });
    }
  }

  return items;
}

function isCrimeOrAccident(title: string): boolean {
  const lower = title.toLowerCase();
  return CRIME_ACCIDENT_KEYWORDS.some((kw) => lower.includes(kw));
}

function mentionsCity(title: string, city: string): boolean {
  if (!city) return true;
  const lower = title.toLowerCase();
  return lower.includes(city.toLowerCase());
}

function deterministicOffset(str: string, seed: number): number {
  let h = seed * 2654435761;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 2246822519);
    h ^= h >>> 13;
  }
  return ((h >>> 0) % 10000) / 10000 - 0.5;
}

async function fetchGoogleNewsRSS(query: string): Promise<string> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; AOBApp/1.0; +https://aob.app)",
      Accept: "application/rss+xml, application/xml, text/xml, */*",
    },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Google News RSS returned ${res.status}`);
  return res.text();
}

router.get("/local-news", async (req, res) => {
  const city = String(req.query.city ?? "").trim();
  const lat = parseFloat(String(req.query.lat ?? ""));
  const lng = parseFloat(String(req.query.lng ?? ""));

  if (!city || isNaN(lat) || isNaN(lng)) {
    res.status(400).json({ error: "city, lat, and lng are required" });
    return;
  }

  try {
    // Query 1: strict — city name + crime/accident terms
    const strictQuery = `"${city}" (crime OR accident OR shooting OR stabbing OR robbery OR murder OR arrest OR assault OR crash OR fire OR explosion OR overdose OR theft OR homicide OR burglary OR suspect OR violence OR police)`;

    let xml = await fetchGoogleNewsRSS(strictQuery);
    let items = parseRSS(xml)
      .filter((item) => isCrimeOrAccident(item.title))
      .filter((item) => mentionsCity(item.title, city));

    // Fallback: if we got fewer than 4 results, broaden without strict city filter
    if (items.length < 4) {
      const broadQuery = `${city} crime OR accident OR shooting OR robbery OR murder OR arrest OR assault OR crash OR fire`;
      xml = await fetchGoogleNewsRSS(broadQuery);
      const broader = parseRSS(xml).filter((item) => isCrimeOrAccident(item.title));
      // Merge, deduplicating by url
      const seen = new Set(items.map((i) => i.url));
      for (const item of broader) {
        if (!seen.has(item.url)) {
          items.push(item);
          seen.add(item.url);
        }
      }
    }

    // Format date
    const formatDate = (raw: string) => {
      try {
        const d = new Date(raw);
        if (isNaN(d.getTime())) return "Recent";
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      } catch {
        return "Recent";
      }
    };

    // Add map coordinates (scattered near user, deterministic)
    const result = items.slice(0, 12).map((item, i) => ({
      id: `news-${i}`,
      title: item.title,
      url: item.url,
      source: item.source || "Local News",
      seenDate: formatDate(item.pubDate),
      lat: lat + deterministicOffset(item.url + String(i), 1) * 0.032,
      lng: lng + deterministicOffset(item.url + String(i), 2) * 0.042,
    }));

    res.json({ items: result, city, count: result.length });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: "Failed to fetch local news", detail: message });
  }
});

export default router;
