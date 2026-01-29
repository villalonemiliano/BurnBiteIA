/**
 * Calculates recommended daily protein goal (in grams)
 * Standard recommendation: 1.6-2.2g per kg of body weight for active individuals
 */
export const calculateProteinGoal = (weight_kg: number, goal: 'lose_weight' | 'maintain' | 'gain_mass'): number => {
  let proteinPerKg = 1.6; // Default for maintain
  switch (goal) {
    case 'lose_weight':
      proteinPerKg = 2.0; // Higher protein helps preserve muscle during deficit
      break;
    case 'gain_mass':
      proteinPerKg = 2.2; // Higher protein for muscle gain
      break;
    case 'maintain':
    default:
      proteinPerKg = 1.6;
      break;
  }
  return Math.round(weight_kg * proteinPerKg);
};

/**
 * Calculates recommended daily fat goal (in grams)
 * Standard recommendation: 20-35% of total calories from fat
 */
export const calculateFatGoal = (calorieGoal: number, percentage: number = 0.25): number => {
  // Fat has 9 calories per gram
  const fatCalories = calorieGoal * percentage;
  return Math.round(fatCalories / 9);
};

/**
 * Calculates recommended daily carbs goal (in grams)
 * Carbs fill the remaining calories after protein and fat
 */
export const calculateCarbsGoal = (
  calorieGoal: number,
  proteinGoal: number,
  fatGoal: number
): number => {
  // Protein and carbs have 4 calories per gram, fat has 9
  const proteinCalories = proteinGoal * 4;
  const fatCalories = fatGoal * 9;
  const remainingCalories = calorieGoal - proteinCalories - fatCalories;
  return Math.max(0, Math.round(remainingCalories / 4));
};
