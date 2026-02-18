import { GoogleGenAI, Type } from "@google/genai";
import { AppMode, SurveyData, Recipe, FridgeAnalysisResponse, MissingIngredient } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

// APIキーの取得優先順位を設定（ViteのVITE_プレフィックスを優先）
const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export const getRecipeSuggestions = async (mode: AppMode, survey: SurveyData, country?: string): Promise<Recipe[]> => {
  const model = 'gemini-3-flash-preview';
  
  const modeInstructions = {
    [AppMode.FAMILY]: '家族全員が満足でき、タンパク質とカルシウムをバランスよく摂取できる献立',
    [AppMode.CHILD_GROWTH]: '子供の成長に特化した、カルシウムと鉄分を豊富に含み、食べやすい味付けの献立',
    [AppMode.ADULT_CARE]: '大人向けに最適化された、高タンパクで効率的な献立。一人分でも作りやすい内容',
    [AppMode.WORLD_CUISINE]: country ? `${country}の伝統的または人気のある献立` : '世界各地の珍しい献立',
    [AppMode.CHEAT_DAY]: ''
  };

  const prompt = `
    以下の条件に基づいた料理の献立を3つ提案してください。必ず日本語で出力してください。
    モード: ${modeInstructions[mode]}
    人数: ${survey.peopleCount}人分
    好み: ${survey.flavorStyle}
    調理時間: ${survey.timeConstraint}
  `;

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
              nutrients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.STRING }
                  }
                }
              }
            },
            required: ["name", "description", "ingredients", "steps", "prepTime", "nutrients"]
          }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Gemini Suggestion Error:", error);
    return [];
  }
};

export const analyzeFridge = async (base64Image: string): Promise<FridgeAnalysisResponse> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `この冷蔵庫の中身の画像を分析してください。主な食材のリストアップと、レシピを2つ提案してください。`;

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
    return {
      detectedIngredients: parsed.detectedIngredients || [],
      suggestedRecipes: parsed.suggestedRecipes || []
    };
  } catch (error) {
    console.error("Fridge Analysis Error:", error);
    return { detectedIngredients: [], suggestedRecipes: [] };
  }
};

export const generateShoppingList = async (recipeIngredients: string[], currentFridgeItems: string[]): Promise<MissingIngredient[]> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `レシピ材料: ${recipeIngredients.join(', ')} / 冷蔵庫内: ${currentFridgeItems.join(', ')}。足りないものを抽出してください。`;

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
            properties: { name: { type: Type.STRING }, amount: { type: Type.STRING } }
          }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Shopping List Error:", error);
    return [];
  }
};

export const generateDishImage = async (recipeName: string, description: string): Promise<string> => {
  const prompt = `A professional food photography shot of ${recipeName}. ${description}.`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // プロンプトに従い指定
      contents: [{ text: prompt }],
    });
    const part = response.candidates[0].content.parts.find((p: any) => p.inlineData);
    return part ? `data:image/png;base64,${part.inlineData.data}` : "";
  } catch (error) {
    console.error("Image Gen Error:", error);
    return "";
  }
};

export const generateCookingTutorialVideo = async (recipeName: string, step: string): Promise<string> => {
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `Cooking tutorial: ${recipeName}, ${step}`,
    });
    while (!operation.done) {
      await new Promise(r => setTimeout(r, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    return `${operation.response?.generatedVideos?.[0]?.video?.uri}&key=${apiKey}`;
  } catch (error) {
    console.error("Video Gen Error:", error);
    throw error;
  }
};
