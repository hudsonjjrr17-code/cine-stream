import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini with the environment variable key as required
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getGeminiRecommendations = async (userQuery: string, currentMovieContext?: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash'; // Optimized for speed/chat
    
    let prompt = `Você é um assistente especialista em cinema para um aplicativo de streaming brasileiro. 
    Responda em português do Brasil. Seja conciso, amigável e entusiasmado.
    
    O usuário perguntou: "${userQuery}".`;

    if (currentMovieContext) {
      prompt += ` O usuário está atualmente visualizando o filme: "${currentMovieContext}".`;
    }

    prompt += ` Recomende filmes disponíveis popularmente. Se sugerir filmes, coloque o título entre aspas duplas, por exemplo: "Interestelar".`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        temperature: 0.7,
        topK: 40,
        systemInstruction: "Você é o CineBot, o assistente inteligente do CineStream.",
      }
    });

    return response.text || "Desculpe, não consegui processar sua solicitação no momento.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "O serviço de IA está temporariamente indisponível. Verifique sua chave API.";
  }
};

// Function to extract movie titles from Gemini response to potentially link them to search
// Uses JSON schema for structured output
export const extractMovieTitles = async (text: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Extract movie titles from this text: "${text}". Return only a JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    
    const jsonStr = response.text?.trim();
    if (jsonStr) {
      return JSON.parse(jsonStr);
    }
    return [];
  } catch (e) {
    return [];
  }
};
