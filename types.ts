
export enum AppMode {
  FAMILY = 'FAMILY',
  CHILD_GROWTH = 'CHILD_GROWTH',
  ADULT_CARE = 'ADULT_CARE',
  CHEAT_DAY = 'CHEAT_DAY',
  WORLD_CUISINE = 'WORLD_CUISINE'
}

export interface SurveyData {
  peopleCount: string;
  flavorStyle: string;
  timeConstraint: string;
}

export interface MissingIngredient {
  name: string;
  amount: string;
}

export interface Recipe {
  name: string;
  description: string;
  ingredients: string[];
  steps: string[];
  nutrients: {
    label: string;
    value: string;
  }[];
  prepTime: string;
  calories: string;
  missingIngredients?: MissingIngredient[];
}

export interface FridgeAnalysisResponse {
  detectedIngredients: string[];
  suggestedRecipes: Recipe[];
}

export interface TrendingDish {
  id: string;
  name: string;
  image: string;
  tag: string;
}
