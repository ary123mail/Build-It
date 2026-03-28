import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? "dummy",
});

router.post("/ai-activities", async (req, res) => {
  try {
    const { profile, location } = req.body as {
      profile: {
        interests?: string;
        lifeStage?: string;
        vibe?: string;
        culturalBackground?: string;
        passions?: string;
      };
      location?: { lat?: number; lng?: number; displayName?: string };
    };

    const city = location?.displayName ?? "a city";

    const prompt = `Generate 6 neighbourhood activity suggestions. City: ${city}.
User: interests: ${profile.interests||"?"}, culture: ${profile.culturalBackground||"mixed"}, passions: ${profile.passions||"?"}, vibe: ${profile.vibe||"?"}.
Be culturally specific (e.g. South Asian → Bharatanatyam/Bollywood, East Asian → dim sum workshop). Mix culture-specific and universal activities.
Respond ONLY with a JSON array, no markdown:
[{"id":"a1","name":"...","description":"one sentence","category":"Dance & Arts","time":"Sat 4:00 PM","rating":4.8,"culturalNote":"one sentence","emoji":"💃"}]
Categories: Dance & Arts, Food & Cooking, Fitness & Wellness, Learning, Social, Music. Return exactly 6.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-nano",
      max_completion_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
    });

    const content = response.choices[0]?.message?.content ?? "[]";
    const finishReason = response.choices[0]?.finish_reason;
    console.log("ai-activities raw:", content.slice(0, 200), "finish_reason:", finishReason);

    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("ai-activities no json match in:", content.slice(0, 500));
      res.status(500).json({ error: "Failed to parse AI response", raw: content.slice(0, 300) });
      return;
    }

    const activities = JSON.parse(jsonMatch[0]);
    res.json({ activities });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("ai-activities error:", msg);
    res.status(500).json({ error: "AI activity generation failed", detail: msg });
  }
});

export default router;
