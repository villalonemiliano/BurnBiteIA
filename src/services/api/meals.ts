import { supabase } from '@/services/supabase/client';
import { Meal, MealFormData } from '@/types/meal';

export const getMealsForDate = async (userId: string, date: Date): Promise<Meal[]> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .eq('user_id', userId)
    .gte('consumed_at', startOfDay.toISOString())
    .lte('consumed_at', endOfDay.toISOString())
    .order('consumed_at', { ascending: false });

  if (error) {
    console.error('Error fetching meals:', error);
    throw error;
  }

  return (data || []) as Meal[];
};

export const createMeal = async (userId: string, mealData: MealFormData): Promise<Meal> => {
  // Verify profile exists before creating meal
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', userId)
    .maybeSingle();

  if (profileError) {
    console.error('Error checking profile:', profileError);
    throw new Error('Error al verificar perfil. Por favor, completa tu perfil primero.');
  }

  if (!profile) {
    throw new Error('No se encontró tu perfil. Por favor, completa tu información en la pantalla de perfil.');
  }

  const { data, error } = await supabase
    .from('meals')
    .insert({
      user_id: userId,
      ...mealData,
      consumed_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating meal:', error);
    if (error.code === '23503') {
      throw new Error('Error: Tu perfil no está completo. Por favor, completa tu información en la pantalla de perfil.');
    }
    throw error;
  }

  return data as Meal;
};

export const updateMeal = async (mealId: string, mealData: Partial<MealFormData>): Promise<Meal> => {
  const { data, error } = await supabase
    .from('meals')
    .update(mealData)
    .eq('id', mealId)
    .select()
    .single();

  if (error) {
    console.error('Error updating meal:', error);
    throw error;
  }

  return data as Meal;
};

export const deleteMeal = async (mealId: string): Promise<void> => {
  const { error } = await supabase
    .from('meals')
    .delete()
    .eq('id', mealId);

  if (error) {
    console.error('Error deleting meal:', error);
    throw error;
  }
};

export const getFavoriteMeals = async (userId: string): Promise<Meal[]> => {
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .eq('user_id', userId)
    .eq('is_favorite', true)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('Error fetching favorite meals:', error);
    throw error;
  }

  return (data || []) as Meal[];
};
