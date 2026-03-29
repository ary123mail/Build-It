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

    const city = location?.displayName ?? "a city";

    const prompt = `Generate 10 neighbourhood feed posts for ${city}. Make them feel like real, diverse neighbour posts — friendly, casual, authentic.
Mix categories: Help, Lost & Found, Safety, Local Tips, Community, Market.
Use culturally diverse author names. Posts under 110 characters each.
Vary timestamps (5m ago, 23m ago, 1h ago, 2h ago, 4h ago, 8h ago, 1d ago etc) randomly.
Respond ONLY with a JSON array, no markdown:
[{"id":"f1","author":"...","content":"...","timestamp":"12m ago","likes":8,"verified":true,"category":"Help","emoji":"🙏"}]
Return exactly 10 posts, randomise order of categories.`;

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
    res.json({ posts: JSON.parse(jsonMatch[0]) });
  } catch (err: unknown) {
    console.error("ai-feed error:", err instanceof Error ? err.message : err);
    res.status(500).json({ error: "Feed generation failed" });
  }
});

export default router;
