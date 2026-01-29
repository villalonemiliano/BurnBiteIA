import { Goal } from '@/types/profile';

export const goals: { value: Goal; label: string }[] = [
  { value: 'lose_weight', label: 'Bajar peso' },
  { value: 'maintain', label: 'Mantener' },
  { value: 'gain_mass', label: 'Subir masa' },
];

export const goalLabels: Record<Goal, string> = {
  lose_weight: 'Bajar peso',
  maintain: 'Mantener',
  gain_mass: 'Subir masa',
};
