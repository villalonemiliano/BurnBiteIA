/**
 * Calculates BMR (Basal Metabolic Rate) using Mifflin-St Jeor formula
 */
export const calculateBMR = (
  weight_kg: number,
  height_cm: number,
  age: number,
  gender: 'male' | 'female' | 'other'
): number => {
  // For 'other', use average of male and female
  if (gender === 'male') {
    return 10 * weight_kg + 6.25 * height_cm - 5 * age + 5;
  } else if (gender === 'female') {
    return 10 * weight_kg + 6.25 * height_cm - 5 * age - 161;
  } else {
    // Average of male and female
    const maleBMR = 10 * weight_kg + 6.25 * height_cm - 5 * age + 5;
    const femaleBMR = 10 * weight_kg + 6.25 * height_cm - 5 * age - 161;
    return (maleBMR + femaleBMR) / 2;
  }
};
