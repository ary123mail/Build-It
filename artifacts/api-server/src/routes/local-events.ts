import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? "dummy",
});

router.post("/local-events", async (req, res) => {
  try {
    const { profile, location } = req.body as {
      profile?: { interests?: string; culturalBackground?: string; passions?: string };
      location?: { lat?: number; lng?: number; displayName?: string };
    };

    const city = location?.displayName ?? "a city";
    const culture = profile?.culturalBackground ?? "mixed";
    const interests = profile?.interests ?? "community events";

    // Get the next few weeks of dates for realistic event dates
    const now = new Date();
    const dates: string[] = [];
    for (let d = 1; d <= 21; d++) {
      const dt = new Date(now);
      dt.setDate(now.getDate() + d);
      const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      dates.push(`${days[dt.getDay()]} ${months[dt.getMonth()]} ${dt.getDate()}`);
    }
    const datePool = dates.slice(0, 14).join(", ");

    const prompt = `Generate 8 real-feeling local community events in ${city}.
User culture: ${culture}, interests: ${interests}.
Pick from these upcoming dates: ${datePool}.
Be specific: real venue names, realistic ticket prices (Free / $5 / $10-15), eventbrite-style URLs.
Include culturally relevant events: if South Asian → Diwali market, Bollywood night, etc.
Mix categories: Dance & Arts, Food & Cooking, Fitness & Wellness, Learning, Social, Music.
Respond ONLY with a JSON array, no markdown:
[{"id":"ev1","name":"...","description":"one sentence","date":"Sat Apr 5","time":"2:00 PM","location":"Venue Name, ${city}","category":"Social","attendees":45,"price":"Free","url":"https://www.eventbrite.com/e/...","emoji":"🎉","culturalNote":"optional"}]
Return exactly 8 events.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-nano",
      max_completion_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
    });

    const content = response.choices[0]?.message?.content ?? "[]";
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }
    res.json({ events: JSON.parse(jsonMatch[0]) });
  } catch (err: unknown) {
    console.error("local-events error:", err instanceof Error ? err.message : err);
    res.status(500).json({ error: "Event generation failed" });
  }
});

export default router;
