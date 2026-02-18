import { GoogleGenAI, Type } from "@google/genai";
import { AppMode, SurveyData, Recipe, FridgeAnalysisResponse, MissingIngredient } from "../types";

// APIキーの取得優先順位を設定
const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || "";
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
    人数: ${survey.peopleCount}
    好み: ${survey.flavorStyle}
    調理時間: ${survey.timeConstraint}
    各レシピには栄養価のポイント（例：「タンパク質」「カルシウム」「塩分」など）を必ず含めてください。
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
  const prompt = `この冷蔵庫の中身の画像を分析してください。主な食材のリストアップと、健康的なレシピを2つ提案してください。足りない食材リストも作成してください。`;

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