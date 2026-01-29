export const formatNumber = (value: number, decimals: number = 0): string => {
  return value.toFixed(decimals);
};

export const formatCalories = (calories: number): string => {
  return `${formatNumber(calories, 0)} kcal`;
};

export const formatWeight = (weight: number, units: 'metric' | 'imperial' = 'metric'): string => {
  if (units === 'imperial') {
    const pounds = weight * 2.20462;
    return `${formatNumber(pounds, 1)} lb`;
  }
  return `${formatNumber(weight, 1)} kg`;
};

export const formatHeight = (height: number, units: 'metric' | 'imperial' = 'metric'): string => {
  if (units === 'imperial') {
    const totalInches = height / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${feet}'${inches}"`;
  }
  return `${height} cm`;
};

export const formatMacro = (value: number): string => {
  return `${formatNumber(value, 1)} g`;
};

export const formatPercentage = (value: number, total: number): string => {
  if (total === 0) return '0%';
  const percentage = (value / total) * 100;
  return `${formatNumber(percentage, 1)}%`;
};
