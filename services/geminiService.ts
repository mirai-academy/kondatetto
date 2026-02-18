import { GoogleGenAI, Type } from "@google/genai";
import { AppMode, SurveyData, Recipe, FridgeAnalysisResponse, MissingIngredient } from "../types";

// Vite の標準的な方法で環境変数を取得
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export const getRecipeSuggestions = async (mode: AppMode, survey: SurveyData, country?: string): Promise<Recipe[]> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `献立を3つ日本語で提案してください。モード: ${mode}, 人数: ${survey.peopleCount}, 好み: ${survey.flavorStyle}`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              prepTime: { type: Type.STRING },
              calories: { type: Type.STRING },
              nutrients: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { label: { type: Type.STRING }, value: { type: Type.STRING } } } }
            },
            required: ["name", "description", "ingredients", "steps", "prepTime", "nutrients"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Suggestion Error:", error);
    return [];
  }
};

export const analyzeFridge = async (base64Image: string): Promise<FridgeAnalysisResponse> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `冷蔵庫の画像を分析して食材リストとレシピを2つ提案してください。`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: prompt }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedRecipes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                  steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  prepTime: { type: Type.STRING },
                  calories: { type: Type.STRING },
                  nutrients: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { label: { type: Type.STRING }, value: { type: Type.STRING } } } },
                  missingIngredients: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, amount: { type: Type.STRING } } } }
                }
              }
            }
          }
        }
      }
    });
    const parsed = JSON.parse(response.text || '{}');
    return { detectedIngredients: parsed.detectedIngredients || [], suggestedRecipes: parsed.suggestedRecipes || [] };
  } catch (error) {
    console.error("Fridge Error:", error);
    return { detectedIngredients: [], suggestedRecipes: [] };
  }
};

export const generateShoppingList = async (recipeIngredients: string[], currentFridgeItems: string[]): Promise<MissingIngredient[]> => {
  const model = 'gemini-3-flash-preview';
  try {
    const response = await ai.models.generateContent({
      model,
      contents: `材料: ${recipeIngredients.join(', ')} / 在庫: ${currentFridgeItems.join(', ')}。不足分をリスト化してください。`,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || '[]');
  } catch (error) {
    return [];
  }
};

export const generateDishImage = async (recipeName: string, description: string): Promise<string> => {
  const prompt = `Food photography of ${recipeName}. ${description}.`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [{ text: prompt }],
    });
    const part = response.candidates[0].content.parts.find((p: any) => p.inlineData);
    return part ? `data:image/png;base64,${part.inlineData.data}` : "";
  } catch (error: any) {
    // 429 エラー（クォータ制限）への対応
    if (error.message?.includes("429")) {
      console.warn("画像生成の無料枠を超えました。少し時間を置いてください。");
    }
    throw error;
  }
};

export const generateCookingTutorialVideo = async (recipeName: string, step: string): Promise<string> => {
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `Cooking step: ${recipeName}, ${step}`,
    });
    while (!operation.done) {
      await new Promise(r => setTimeout(r, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    return `${operation.response?.generatedVideos?.[0]?.video?.uri}&key=${apiKey}`;
  } catch (error) {
    throw error;
  }
};
