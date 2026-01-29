export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          age: number;
          gender: 'male' | 'female' | 'other';
          weight_kg: number;
          height_cm: number;
          goal: 'lose_weight' | 'maintain' | 'gain_mass';
          daily_calorie_goal: number | null;
          daily_protein_goal: number | null;
          daily_carbs_goal: number | null;
          daily_fat_goal: number | null;
          activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
          dark_mode: boolean;
          language: 'es' | 'en';
          units: 'metric' | 'imperial';
          notifications_enabled: boolean;
          meal_reminders_enabled: boolean;
          exercise_reminders_enabled: boolean;
          meal_reminder_times: string[] | null;
          exercise_reminder_times: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      meals: {
        Row: {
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
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'other' | null;
          is_favorite: boolean;
          created_by_ai: boolean;
          ai_prompt: string | null;
          consumed_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['meals']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['meals']['Insert']>;
      };
      exercises: {
        Row: {
          id: string;
          user_id: string;
          exercise_type: string;
          duration_minutes: number;
          calories_burned: number;
          intensity: 'low' | 'moderate' | 'high' | 'very_high' | null;
          notes: string | null;
          is_favorite: boolean;
          created_by_ai: boolean;
          ai_prompt: string | null;
          performed_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['exercises']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['exercises']['Insert']>;
      };
      daily_summaries: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          total_calories_consumed: number;
          total_calories_burned: number;
          total_protein: number;
          total_fat: number;
          total_carbs: number;
          total_fiber: number;
          meals_count: number;
          exercises_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['daily_summaries']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['daily_summaries']['Insert']>;
      };
      ai_conversations: {
        Row: {
          id: string;
          user_id: string;
          conversation_type: 'general' | 'meal' | 'exercise';
          user_message: string;
          ai_response: string;
          context_data: Json | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['ai_conversations']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['ai_conversations']['Insert']>;
      };
      weight_history: {
        Row: {
          id: string;
          user_id: string;
          weight_kg: number;
          recorded_at: string;
          notes: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['weight_history']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['weight_history']['Insert']>;
      };
    };
  };
}
