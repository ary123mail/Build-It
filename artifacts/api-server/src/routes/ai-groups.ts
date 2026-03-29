import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? "dummy",
});

router.post("/ai-groups", async (req, res) => {
  try {
    const { profile, location } = req.body as {
      profile: { interests?: string; lifeStage?: string; vibe?: string; culturalBackground?: string; passions?: string };
      location?: { displayName?: string };
    };

    const city = location?.displayName ?? "a city";

    const prompt = `Generate 5 neighbourhood community groups for ${city}.
User: interests: ${profile.interests||"?"}, life stage: ${profile.lifeStage||"?"}, culture: ${profile.culturalBackground||"mixed"}, passions: ${profile.passions||"?"}.
Mix cultural-specific groups (e.g. South Asian Cultural Society) with universal ones (Dog Walkers, Parents Network).
Respond ONLY with a JSON array, no markdown:
[{"id":"g1","name":"...","description":"one sentence","members":142,"category":"...","aiMatch":94,"events":3,"emoji":"🐕","culturalNote":"optional one sentence or omit"}]
Return exactly 5 groups.`;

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
    res.json({ groups: JSON.parse(jsonMatch[0]) });
  } catch (err: unknown) {
    console.error("ai-groups error:", err instanceof Error ? err.message : err);
    res.status(500).json({ error: "AI group generation failed" });
  }
});

export default router;
