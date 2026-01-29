export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (password.length < 8) {
    return { valid: false, message: 'La contraseña debe tener al menos 8 caracteres' };
  }
  return { valid: true };
};

export const validateAge = (age: number): boolean => {
  return age > 0 && age < 150;
};

export const validateWeight = (weight: number): boolean => {
  return weight > 0 && weight < 500;
};

export const validateHeight = (height: number): boolean => {
  return height > 0 && height < 300;
};

export const validateCalories = (calories: number): boolean => {
  return calories >= 0 && calories <= 10000;
};

export const validateMacro = (macro: number): boolean => {
  return macro >= 0 && macro <= 1000;
};
