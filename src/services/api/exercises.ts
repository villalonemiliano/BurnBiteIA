import { supabase } from '@/services/supabase/client';
import { Exercise, ExerciseFormData } from '@/types/exercise';

export const getExercisesForDate = async (userId: string, date: Date): Promise<Exercise[]> => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const { data, error } = await supabase
    .from('exercises')
    .select('*')
    .eq('user_id', userId)
    .gte('performed_at', startOfDay.toISOString())
    .lte('performed_at', endOfDay.toISOString())
    .order('performed_at', { ascending: false });

  if (error) {
    console.error('Error fetching exercises:', error);
    throw error;
  }

  return (data || []) as Exercise[];
};

export const createExercise = async (userId: string, exerciseData: ExerciseFormData): Promise<Exercise> => {
  // Verify profile exists before creating exercise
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
    .from('exercises')
    .insert({
      user_id: userId,
      ...exerciseData,
      performed_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating exercise:', error);
    if (error.code === '23503') {
      throw new Error('Error: Tu perfil no está completo. Por favor, completa tu información en la pantalla de perfil.');
    }
    throw error;
  }

  return data as Exercise;
};

export const updateExercise = async (exerciseId: string, exerciseData: Partial<ExerciseFormData>): Promise<Exercise> => {
  const { data, error } = await supabase
    .from('exercises')
    .update(exerciseData)
    .eq('id', exerciseId)
    .select()
    .single();

  if (error) {
    console.error('Error updating exercise:', error);
    throw error;
  }

  return data as Exercise;
};

export const deleteExercise = async (exerciseId: string): Promise<void> => {
  const { error } = await supabase
    .from('exercises')
    .delete()
    .eq('id', exerciseId);

  if (error) {
    console.error('Error deleting exercise:', error);
    throw error;
  }
};

export const getFavoriteExercises = async (userId: string): Promise<Exercise[]> => {
  const { data, error } = await supabase
    .from('exercises')
    .select('*')
    .eq('user_id', userId)
    .eq('is_favorite', true)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('Error fetching favorite exercises:', error);
    throw error;
  }

  return (data || []) as Exercise[];
};
