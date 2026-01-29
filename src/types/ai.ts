export type ConversationType = 'general' | 'meal' | 'exercise';

export interface AIConversation {
  id: string;
  user_id: string;
  conversation_type: ConversationType;
  user_message: string;
  ai_response: string;
  context_data: Record<string, any> | null;
  created_at: string;
}

export interface AIMealSuggestion {
  name: string;
  quantity: number;
  quantity_unit: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  meal_type?: string;
}

export interface AIExerciseSuggestion {
  exercise_type: string;
  duration_minutes: number;
  calories_burned: number;
  intensity?: string;
}
