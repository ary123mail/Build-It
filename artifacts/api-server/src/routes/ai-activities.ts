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

    const prompt = `You are an AI activity suggester for a neighbourhood community app.

The user lives in: ${city}

User profile:
- Interests: ${profile.interests || "general activities"}
- Life stage: ${profile.lifeStage || "not specified"}
- Personality: ${profile.vibe || "open to anything"}
- Cultural background: ${profile.culturalBackground || "mixed"}
- Hobbies & passions: ${profile.passions || "various"}

Generate exactly 6 activity suggestions for this person to do with their neighbours. 
Be specific and culturally relevant! For example:
- If user is South Asian and loves dance → suggest Bharatanatyam or Bollywood dance classes
- If user is East Asian and loves cooking → suggest a dim sum cooking workshop
- If user loves reading → suggest a neighbourhood book exchange
- Mix culturally specific suggestions with universal community activities
- Activities should be realistic things people actually do in neighbourhoods

Respond ONLY with a valid JSON array. No markdown, no explanation:
[
  {
    "id": "a1",
    "name": "Bharatanatyam Workshop",
    "description": "Weekly classical Indian dance workshop at the community centre. All levels welcome.",
    "category": "Dance & Arts",
    "time": "Sat 4:00 PM",
    "rating": 4.8,
    "culturalNote": "Rooted in South Indian classical tradition — great for connecting with cultural heritage.",
    "emoji": "💃"
  }
]

Return exactly 6 activities. Categories must be one of: Dance & Arts, Food & Cooking, Fitness & Wellness, Learning, Social, Music.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 1800,
      messages: [{ role: "user", content: prompt }],
    });

    const content = response.choices[0]?.message?.content ?? "[]";

    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }

    const activities = JSON.parse(jsonMatch[0]);
    res.json({ activities });
  } catch (err) {
    console.error("ai-activities error:", err);
    res.status(500).json({ error: "AI activity generation failed" });
  }
});

export default router;
