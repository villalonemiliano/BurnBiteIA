import { supabase } from '@/services/supabase/client';
import { DailySummary, DailySummaryView } from '@/types/statistics';

export const getDailySummary = async (userId: string, date: Date): Promise<DailySummaryView | null> => {
  const dateStr = date.toISOString().split('T')[0];

  // Try to get from daily_summaries first
  const { data: summary, error: summaryError } = await supabase
    .from('daily_summaries')
    .select('*, profiles!inner(daily_calorie_goal)')
    .eq('user_id', userId)
    .eq('date', dateStr)
    .single();

  if (summaryError && summaryError.code !== 'PGRST116') {
    console.error('Error fetching daily summary:', summaryError);
  }

  if (summary) {
    const dailyGoal = (summary as any).profiles?.daily_calorie_goal || null;
    const calorieBalance = summary.total_calories_consumed - summary.total_calories_burned;
    const calorieGoalPercentage = dailyGoal 
      ? (summary.total_calories_consumed / dailyGoal) * 100 
      : null;

    return {
      ...summary,
      calorie_balance: calorieBalance,
      daily_calorie_goal: dailyGoal,
      calorie_goal_percentage: calorieGoalPercentage,
    } as DailySummaryView;
  }

  // If no summary exists, calculate from meals and exercises
  const { data: profile } = await supabase
    .from('profiles')
    .select('daily_calorie_goal')
    .eq('id', userId)
    .single();

  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const [mealsResult, exercisesResult] = await Promise.all([
    supabase
      .from('meals')
      .select('calories, protein, fat, carbs, fiber')
      .eq('user_id', userId)
      .gte('consumed_at', startOfDay.toISOString())
      .lte('consumed_at', endOfDay.toISOString()),
    supabase
      .from('exercises')
      .select('calories_burned')
      .eq('user_id', userId)
      .gte('performed_at', startOfDay.toISOString())
      .lte('performed_at', endOfDay.toISOString()),
  ]);

  const meals = mealsResult.data || [];
  const exercises = exercisesResult.data || [];

  const totalCaloriesConsumed = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
  const totalCaloriesBurned = exercises.reduce((sum, e) => sum + (e.calories_burned || 0), 0);
  const totalProtein = meals.reduce((sum, m) => sum + (m.protein || 0), 0);
  const totalFat = meals.reduce((sum, m) => sum + (m.fat || 0), 0);
  const totalCarbs = meals.reduce((sum, m) => sum + (m.carbs || 0), 0);
  const totalFiber = meals.reduce((sum, m) => sum + (m.fiber || 0), 0);

  const dailyGoal = profile?.daily_calorie_goal || null;
  const calorieBalance = totalCaloriesConsumed - totalCaloriesBurned;
  const calorieGoalPercentage = dailyGoal 
    ? (totalCaloriesConsumed / dailyGoal) * 100 
    : null;

  return {
    id: '',
    user_id: userId,
    date: dateStr,
    total_calories_consumed: totalCaloriesConsumed,
    total_calories_burned: totalCaloriesBurned,
    total_protein: totalProtein,
    total_fat: totalFat,
    total_carbs: totalCarbs,
    total_fiber: totalFiber,
    meals_count: meals.length,
    exercises_count: exercises.length,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    calorie_balance: calorieBalance,
    daily_calorie_goal: dailyGoal,
    calorie_goal_percentage: calorieGoalPercentage,
  };
};

export const getDailySummaries = async (
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<DailySummaryView[]> => {
  const startStr = startDate.toISOString().split('T')[0];
  const endStr = endDate.toISOString().split('T')[0];

  // Get profile for daily goal
  const { data: profile } = await supabase
    .from('profiles')
    .select('daily_calorie_goal')
    .eq('id', userId)
    .maybeSingle();

  const dailyGoal = profile?.daily_calorie_goal || null;

  // Try to get from daily_summaries first
  const { data: summariesData, error: summariesError } = await supabase
    .from('daily_summaries')
    .select('*')
    .eq('user_id', userId)
    .gte('date', startStr)
    .lte('date', endStr)
    .order('date', { ascending: true });

  // Get all meals and exercises in the date range
  const startOfRange = new Date(startDate);
  startOfRange.setHours(0, 0, 0, 0);
  const endOfRange = new Date(endDate);
  endOfRange.setHours(23, 59, 59, 999);

  const [mealsResult, exercisesResult] = await Promise.all([
    supabase
      .from('meals')
      .select('calories, protein, fat, carbs, fiber, consumed_at')
      .eq('user_id', userId)
      .gte('consumed_at', startOfRange.toISOString())
      .lte('consumed_at', endOfRange.toISOString()),
    supabase
      .from('exercises')
      .select('calories_burned, performed_at')
      .eq('user_id', userId)
      .gte('performed_at', startOfRange.toISOString())
      .lte('performed_at', endOfRange.toISOString()),
  ]);

  const meals = mealsResult.data || [];
  const exercises = exercisesResult.data || [];

  // Group by date
  const summariesByDate: { [key: string]: DailySummaryView } = {};

  // Initialize all dates in range
  const currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    const dateStr = currentDate.toISOString().split('T')[0];
    summariesByDate[dateStr] = {
      id: '',
      user_id: userId,
      date: dateStr,
      total_calories_consumed: 0,
      total_calories_burned: 0,
      total_protein: 0,
      total_fat: 0,
      total_carbs: 0,
      total_fiber: 0,
      meals_count: 0,
      exercises_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      calorie_balance: 0,
      daily_calorie_goal: dailyGoal,
      calorie_goal_percentage: null,
    };
    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Fill from daily_summaries if available
  if (summariesData && summariesData.length > 0) {
    summariesData.forEach((summary: any) => {
      const dateStr = summary.date;
      if (summariesByDate[dateStr]) {
        summariesByDate[dateStr] = {
          ...summary,
          calorie_balance: summary.total_calories_consumed - summary.total_calories_burned,
          daily_calorie_goal: dailyGoal,
          calorie_goal_percentage: dailyGoal 
            ? (summary.total_calories_consumed / dailyGoal) * 100 
            : null,
        };
      }
    });
  }

  // Add meals data
  meals.forEach((meal: any) => {
    const mealDate = new Date(meal.consumed_at);
    const dateStr = mealDate.toISOString().split('T')[0];
    if (summariesByDate[dateStr]) {
      summariesByDate[dateStr].total_calories_consumed += Number(meal.calories || 0);
      summariesByDate[dateStr].total_protein += Number(meal.protein || 0);
      summariesByDate[dateStr].total_fat += Number(meal.fat || 0);
      summariesByDate[dateStr].total_carbs += Number(meal.carbs || 0);
      summariesByDate[dateStr].total_fiber += Number(meal.fiber || 0);
      summariesByDate[dateStr].meals_count += 1;
    }
  });

  // Add exercises data
  exercises.forEach((exercise: any) => {
    const exerciseDate = new Date(exercise.performed_at);
    const dateStr = exerciseDate.toISOString().split('T')[0];
    if (summariesByDate[dateStr]) {
      summariesByDate[dateStr].total_calories_burned += Number(exercise.calories_burned || 0);
      summariesByDate[dateStr].exercises_count += 1;
    }
  });

  // Calculate final values
  const result = Object.values(summariesByDate).map((summary) => {
    const calorieBalance = summary.total_calories_consumed - summary.total_calories_burned;
    const calorieGoalPercentage = dailyGoal 
      ? (summary.total_calories_consumed / dailyGoal) * 100 
      : null;

    return {
      ...summary,
      calorie_balance: calorieBalance,
      calorie_goal_percentage: calorieGoalPercentage,
    };
  });

  // Return all days, even if they have no data (for better chart visualization)
  return result;
};
