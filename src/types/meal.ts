export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'other';

export interface Meal {
  id: string;
  user_id: string;
  name: string;
  quantity: number;
  quantity_unit: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  meal_type: MealType | null;
  is_favorite: boolean;
  created_by_ai: boolean;
  ai_prompt: string | null;
  consumed_at: string;
  created_at: string;
  updated_at: string;
}

export interface MealFormData {
  name: string;
  quantity: number;
  quantity_unit: string;
  calories: number;
  protein?: number;
  fat?: number;
  carbs?: number;
  fiber?: number;
  meal_type?: MealType;
}
