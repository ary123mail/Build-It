import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? "dummy",
});

// Build next 8 upcoming date strings (e.g. "Sat Apr 5")
function upcomingDates(count: number): string[] {
  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const results: string[] = [];
  const now = new Date();
  for (let d = 1; results.length < count; d++) {
    const dt = new Date(now);
    dt.setDate(now.getDate() + d);
    results.push(`${days[dt.getDay()]} ${months[dt.getMonth()]} ${dt.getDate()}`);
  }
  return results;
}

router.post("/local-events", async (req, res) => {
  try {
    const { profile, location } = req.body as {
      profile?: { interests?: string; culturalBackground?: string };
      location?: { displayName?: string };
    };

    const city = location?.displayName ?? "London";
    const culture = profile?.culturalBackground ?? "mixed";
    const dates = upcomingDates(8).join(", ");

    const prompt = `Generate 6 local community events in ${city} for someone with ${culture} background.
Use these dates: ${dates}.
Respond ONLY with valid JSON array (no markdown):
[{"id":"ev1","name":"...","description":"one sentence","date":"Sat Apr 5","time":"2:00 PM","location":"Venue, ${city}","category":"Social","attendees":45,"price":"Free","emoji":"🎉","culturalNote":"optional"}]
Return exactly 6 events. Vary categories: Social, Wellness, Arts, Food, Music, Learning.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-nano",
      max_completion_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = response.choices[0]?.message?.content ?? "[]";
    console.log("local-events raw:", raw.slice(0, 200));

    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("local-events: no JSON array found in:", raw);
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }

    const events = JSON.parse(jsonMatch[0]);
    res.json({ events });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("local-events error:", msg);
    res.status(500).json({ error: "Event generation failed", detail: msg });
  }
});

export default router;
