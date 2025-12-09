import { GoogleGenAI } from "@google/genai";
import { Worry, WorryStatus, AiInsight } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key not found");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const suggestWorryIcon = async (title: string, description: string): Promise<string> => {
  const ai = getClient();
  if (!ai) return "💭"; // Default fallback

  const prompt = `
    Analyze this health anxiety: "${title} - ${description}".
    Return exactly ONE single emoji that best represents the specific body part or cause (e.g., 🫀 for heart/liver, 🧠 for brain, 🦇 for rabies, 🐕 for dog bite, 🦠 for virus).
    If nothing specific fits, return 😰.
    Output ONLY the emoji character, no text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [{ text: prompt }]
      }
    });
    
    const icon = response.text?.trim() || "💭";
    // Basic validation to ensure it's likely an emoji (short string)
    return icon.length > 5 ? "💭" : icon;
  } catch (error) {
    console.error("Icon suggestion failed", error);
    return "💭";
  }
};

export const generatePatternInsight = async (worries: Worry[]): Promise<AiInsight | null> => {
  const ai = getClient();
  if (!ai) return null;

  const resolvedWorries = worries.filter(w => w.status === WorryStatus.RESOLVED);
  
  if (resolvedWorries.length === 0) {
    return {
      summary: "Keep tracking. Once you resolve some worries, I can help you see the patterns.",
      encouragement: "You're taking the first step by recording this.",
      statistics: "No data yet."
    };
  }

  // Format data for the prompt
  const historyText = resolvedWorries.map(w => 
    `- Feared: "${w.title}" (Intensity: ${w.intensity}/10). Outcome: ${w.resolutionOutcome}`
  ).join("\n");

  const activeCount = worries.filter(w => w.status === WorryStatus.ACTIVE).length;

  const prompt = `
    You are a compassionate cognitive behavioral therapy assistant. 
    Analyze this user's log of health anxieties. 
    
    Current Context: The user currently has ${activeCount} active worries.
    
    Past History (Resolved Worries):
    ${historyText}

    Task:
    1. Identify the pattern of "Catastrophizing" vs "Reality".
    2. Provide a specific reality check based on the data (e.g., "You have worried 5 times about X, and 5 times it was safe").
    3. Write a short, calming encouragement.

    Output as JSON with keys: "summary", "statistics", "encouragement".
    Do not use markdown blocks. Just raw JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response text");
    
    return JSON.parse(text) as AiInsight;

  } catch (error) {
    console.error("Gemini analysis failed", error);
    return {
      summary: "We couldn't analyze the patterns right now.",
      encouragement: "Remember that feelings are not facts.",
      statistics: "Analysis unavailable."
    };
  }
};

export const generateRealityImage = async (fear: string, reality: string): Promise<string | null> => {
  const ai = getClient();
  if (!ai) return null;

  const prompt = `
    Create a humorous, delightful, split-screen style illustration comparing "The Fear" vs "The Reality".
    
    IMPORTANT: To represent the user (the main character), DO NOT use a realistic human. Use a cute, expressive, yellow round EMOJI character (like a smiley face with arms and legs) or a simple stick figure. This avoids any race/gender confusion.

    Left Side (The Fear): The Emoji Character is looking terrified, surrounded by exaggerated, cartoonish monsters or storm clouds representing the fear: "${fear}". 
    
    Right Side (The Reality): The Emoji Character is looking relieved, happy, and safe. The reality is: "${reality}". The background is sunny and calm.
    
    Style: Whimsical, cute, colorful digital art, clean lines, funny and heartwarming. High quality.
  `;

  try {
    // Using gemini-2.5-flash-image for image generation
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        // Nano banana models do not support responseMimeType
      }
    });

    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;

  } catch (error) {
    console.error("Image generation failed", error);
    return null;
  }
};