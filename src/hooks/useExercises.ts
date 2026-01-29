import { useState, useEffect, useCallback } from 'react';
import { getExercisesForDate, createExercise, updateExercise, deleteExercise } from '@/services/api/exercises';
import { Exercise, ExerciseFormData } from '@/types/exercise';
import { useAuth } from '@/context/AuthContext';

export const useExercises = (date: Date = new Date()) => {
  const { user } = useAuth();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchExercises = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);
    try {
      const data = await getExercisesForDate(user.id, date);
      setExercises(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error fetching exercises'));
    } finally {
      setLoading(false);
    }
  }, [user, date]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  const addExercise = useCallback(async (exerciseData: ExerciseFormData) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const newExercise = await createExercise(user.id, exerciseData);
      setExercises(prev => [newExercise, ...prev]);
      return newExercise;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error creating exercise'));
      throw err;
    }
  }, [user]);

  const editExercise = useCallback(async (exerciseId: string, exerciseData: Partial<ExerciseFormData>) => {
    try {
      const updatedExercise = await updateExercise(exerciseId, exerciseData);
      setExercises(prev => prev.map(e => e.id === exerciseId ? updatedExercise : e));
      return updatedExercise;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error updating exercise'));
      throw err;
    }
  }, []);

  const removeExercise = useCallback(async (exerciseId: string) => {
    try {
      await deleteExercise(exerciseId);
      setExercises(prev => prev.filter(e => e.id !== exerciseId));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error deleting exercise'));
      throw err;
    }
  }, []);

  return {
    exercises,
    loading,
    error,
    refetch: fetchExercises,
    addExercise,
    editExercise,
    removeExercise,
  };
};
