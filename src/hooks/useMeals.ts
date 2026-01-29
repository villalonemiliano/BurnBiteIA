import { useState, useEffect, useCallback } from 'react';
import { getMealsForDate, createMeal, updateMeal, deleteMeal } from '@/services/api/meals';
import { Meal, MealFormData } from '@/types/meal';
import { useAuth } from '@/context/AuthContext';

export const useMeals = (date: Date = new Date()) => {
  const { user } = useAuth();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchMeals = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);
    try {
      const data = await getMealsForDate(user.id, date);
      setMeals(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error fetching meals'));
    } finally {
      setLoading(false);
    }
  }, [user, date]);

  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);

  const addMeal = useCallback(async (mealData: MealFormData) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const newMeal = await createMeal(user.id, mealData);
      setMeals(prev => [newMeal, ...prev]);
      return newMeal;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error creating meal'));
      throw err;
    }
  }, [user]);

  const editMeal = useCallback(async (mealId: string, mealData: Partial<MealFormData>) => {
    try {
      const updatedMeal = await updateMeal(mealId, mealData);
      setMeals(prev => prev.map(m => m.id === mealId ? updatedMeal : m));
      return updatedMeal;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error updating meal'));
      throw err;
    }
  }, []);

  const removeMeal = useCallback(async (mealId: string) => {
    try {
      await deleteMeal(mealId);
      setMeals(prev => prev.filter(m => m.id !== mealId));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error deleting meal'));
      throw err;
    }
  }, []);

  return {
    meals,
    loading,
    error,
    refetch: fetchMeals,
    addMeal,
    editMeal,
    removeMeal,
  };
};
