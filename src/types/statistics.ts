export interface DailySummary {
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
}

export interface DailySummaryView extends DailySummary {
  calorie_balance: number;
  daily_calorie_goal: number | null;
  calorie_goal_percentage: number | null;
}

export type DateFilter = 'day' | 'week' | 'month' | 'custom';
