import { calculateBMR } from './bmr';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * Calculates TDEE (Total Daily Energy Expenditure)
 */
export const calculateTDEE = (
  bmr: number,
  activity_level: ActivityLevel
): number => {
  return bmr * ACTIVITY_MULTIPLIERS[activity_level];
};

/**
 * Calculates daily calorie goal based on BMR, activity level, and goal
 */
export const calculateDailyCalorieGoal = (
  weight_kg: number,
  height_cm: number,
  age: number,
  gender: 'male' | 'female' | 'other',
  activity_level: ActivityLevel,
  goal: 'lose_weight' | 'maintain' | 'gain_mass'
): number => {
  const bmr = calculateBMR(weight_kg, height_cm, age, gender);
  const tdee = calculateTDEE(bmr, activity_level);

  let goalMultiplier = 1.0;
  switch (goal) {
    case 'lose_weight':
      goalMultiplier = 0.85; // 15% deficit
      break;
    case 'gain_mass':
      goalMultiplier = 1.15; // 15% surplus
      break;
    case 'maintain':
    default:
      goalMultiplier = 1.0;
      break;
  }

  return Math.round(tdee * goalMultiplier);
};
