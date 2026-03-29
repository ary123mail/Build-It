import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? "dummy",
});

router.post("/ai-feed", async (req, res) => {
  try {
    const { location } = req.body as {
      location?: { displayName?: string };
    };

    const city = location?.displayName?.split(",")[0] ?? "London";

    const prompt = `Write 7 short neighbourhood posts for ${city}. Mix: Help, Safety, "Lost & Found", "Local Tips", Community.
Use diverse names. Each post under 90 characters. Vary timestamps (5m ago to 6h ago).
JSON array only, no markdown:
[{"id":"f1","author":"...","content":"...","timestamp":"12m ago","likes":8,"verified":true,"category":"Help","emoji":"🙏"}]
Return exactly 7 posts.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-nano",
      max_completion_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = response.choices[0]?.message?.content ?? "[]";
    console.log("ai-feed raw:", raw.slice(0, 150));

    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("ai-feed: no JSON array found in:", raw.slice(0, 300));
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }

    res.json({ posts: JSON.parse(jsonMatch[0]) });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("ai-feed error:", msg);
    res.status(500).json({ error: "Feed generation failed", detail: msg });
  }
});

export default router;
