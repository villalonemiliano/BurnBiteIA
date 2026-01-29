export type Gender = 'male' | 'female' | 'other';
export type Goal = 'lose_weight' | 'maintain' | 'gain_mass';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Language = 'es' | 'en';
export type Units = 'metric' | 'imperial';

export interface Profile {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: Gender;
  weight_kg: number;
  height_cm: number;
  goal: Goal;
  daily_calorie_goal: number | null;
  daily_protein_goal: number | null;
  daily_carbs_goal: number | null;
  daily_fat_goal: number | null;
  activity_level: ActivityLevel;
  dark_mode: boolean;
  language: Language;
  units: Units;
  notifications_enabled: boolean;
  meal_reminders_enabled: boolean;
  exercise_reminders_enabled: boolean;
  meal_reminder_times: string[] | null;
  exercise_reminder_times: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface WeightHistory {
  id: string;
  user_id: string;
  weight_kg: number;
  recorded_at: string;
  notes: string | null;
  created_at: string;
}
