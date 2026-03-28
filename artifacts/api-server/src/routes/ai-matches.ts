import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? "dummy",
});

router.post("/ai-matches", async (req, res) => {
  try {
    const { profile, location } = req.body as {
      profile: {
        name?: string;
        interests?: string;
        lifeStage?: string;
        vibe?: string;
        culturalBackground?: string;
        passions?: string;
      };
      location?: { lat?: number; lng?: number; displayName?: string };
    };

    const city = location?.displayName ?? "a city";

    const prompt = `Generate 5 neighbour match profiles for a community app. City: ${city}.
User: ${profile.name||"?"}, interests: ${profile.interests||"?"}, life stage: ${profile.lifeStage||"?"}, vibe: ${profile.vibe||"friendly"}, culture: ${profile.culturalBackground||"mixed"}, passions: ${profile.passions||"?"}.
Match on shared interests, culture, life stage. 1-2 same-culture matches, rest complementary.
Respond ONLY with a JSON array, no markdown:
[{"id":"n1","name":"...","age":28,"match":92,"desc":"one sentence bio","culturalBackground":"...","tags":["tag1","tag2"]}]
Return exactly 5 items.`;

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

    const neighbors = JSON.parse(jsonMatch[0]);
    res.json({ neighbors });
  } catch (err) {
    console.error("ai-matches error:", err);
    res.status(500).json({ error: "AI match generation failed" });
  }
});

export default router;
