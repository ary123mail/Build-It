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

    const prompt = `You are generating AI-matched neighbour profiles for a community app.

The user lives in: ${city}

User profile:
- Name: ${profile.name || "Anonymous"}
- Interests: ${profile.interests || "general interests"}
- Life stage: ${profile.lifeStage || "not specified"}
- Personality: ${profile.vibe || "friendly"}
- Cultural background: ${profile.culturalBackground || "mixed / not specified"}
- Hobbies & passions: ${profile.passions || "various"}

Generate exactly 5 neighbour profiles that would be good AI matches. 
Make them feel like real people living nearby. Include cultural diversity but ensure meaningful compatibility points.
If the user has a specific cultural background, include 1-2 matches from similar backgrounds and the rest from complementary ones.
Consider: shared interests, life stage compatibility, personality fit, and potential for genuine friendship.

Respond ONLY with a valid JSON array. No markdown, no explanation. Example format:
[
  {
    "id": "n1",
    "name": "Anika Sharma",
    "age": 28,
    "match": 92,
    "desc": "Bharatanatyam dancer and food blogger who loves hosting dinner parties. Works in UX design.",
    "culturalBackground": "South Asian",
    "tags": ["Dance", "Food", "Design"]
  }
]

Return exactly 5 profiles as a JSON array.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 1500,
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
