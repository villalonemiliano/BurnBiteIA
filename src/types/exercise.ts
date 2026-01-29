export type ExerciseIntensity = 'low' | 'moderate' | 'high' | 'very_high';

export interface Exercise {
  id: string;
  user_id: string;
  exercise_type: string;
  duration_minutes: number;
  calories_burned: number;
  intensity: ExerciseIntensity | null;
  notes: string | null;
  is_favorite: boolean;
  created_by_ai: boolean;
  ai_prompt: string | null;
  performed_at: string;
  created_at: string;
  updated_at: string;
}

export interface ExerciseFormData {
  exercise_type: string;
  duration_minutes: number;
  calories_burned: number;
  intensity?: ExerciseIntensity;
  notes?: string;
}
