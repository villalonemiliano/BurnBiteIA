import { supabase } from './client';
import { Session, User, AuthError } from '@supabase/supabase-js';

export interface AuthResponse {
  user: User | null;
  session: Session | null;
  error: AuthError | null;
}

export const signUp = async (
  email: string,
  password: string,
  name: string,
  age: number,
  gender: 'male' | 'female' | 'other',
  weight_kg: number,
  height_cm: number,
  goal: 'lose_weight' | 'maintain' | 'gain_mass',
  activity_level: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active' = 'moderate'
): Promise<AuthResponse> => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return { user: null, session: null, error };
  }

  if (data.user) {
    // Wait a bit to ensure auth context is fully established
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Calculate daily calorie goal
    const { calculateDailyCalorieGoal } = await import('@/services/calculations/tdee');
    const { calculateProteinGoal, calculateFatGoal, calculateCarbsGoal } = await import('@/services/calculations/macros');
    
    const dailyCalorieGoal = calculateDailyCalorieGoal(
      weight_kg,
      height_cm,
      age,
      gender,
      activity_level,
      goal
    );
    
    const dailyProteinGoal = calculateProteinGoal(weight_kg, goal);
    const dailyFatGoal = calculateFatGoal(dailyCalorieGoal);
    const dailyCarbsGoal = calculateCarbsGoal(dailyCalorieGoal, dailyProteinGoal, dailyFatGoal);

    // Create profile - try with explicit user context
    const profileData = {
      id: data.user.id,
      name,
      email,
      age,
      gender,
      weight_kg,
      height_cm,
      goal,
      activity_level,
      daily_calorie_goal: dailyCalorieGoal,
      daily_protein_goal: dailyProteinGoal,
      daily_fat_goal: dailyFatGoal,
      daily_carbs_goal: dailyCarbsGoal,
    };

    // Try to insert profile with retry logic
    let profileError = null;
    let retries = 3;
    
    while (retries > 0) {
      const { error } = await supabase
        .from('profiles')
        .insert(profileData);
      
      if (!error) {
        profileError = null;
        break;
      }
      
      profileError = error;
      
      // If it's an RLS error, wait and retry
      if (error.code === '42501') {
        await new Promise(resolve => setTimeout(resolve, 1000));
        retries--;
      } else {
        break;
      }
    }

    if (profileError) {
      // If profile creation fails, we should handle it
      console.error('Error creating profile:', profileError);
      
      // Check if it's a table not found error
      if (profileError.code === 'PGRST205' || profileError.message?.includes('Could not find the table')) {
        const errorMessage = `⚠️ ERROR: La tabla 'profiles' no existe en la base de datos.

Para solucionarlo:
1. Ve a tu proyecto en Supabase Dashboard: https://app.supabase.com
2. Abre el SQL Editor
3. Copia y ejecuta el script completo de: scripts/setup-database-simple.sql
4. Verifica que todas las tablas se hayan creado
5. Reinicia la aplicación

El script creará todas las tablas necesarias, índices, triggers y políticas RLS.`;
        
        console.error(errorMessage);
        
        // Return a more helpful error
        const helpfulError = {
          ...profileError,
          message: 'La base de datos no está configurada. Por favor ejecuta el script SQL en Supabase. Revisa la consola para más detalles.',
        } as AuthError;
        
        return { user: data.user, session: data.session, error: helpfulError };
      }
      
      // Check if it's a RLS policy error
      if (profileError.code === '42501' || profileError.message?.includes('row-level security policy')) {
        const errorMessage = `⚠️ ERROR: La política de seguridad (RLS) está bloqueando la inserción.

Para solucionarlo:
1. Ve a Supabase Dashboard → SQL Editor
2. Ejecuta el script completo: scripts/fix-rls-complete.sql
3. O ejecuta este SQL directamente:

ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

4. Reinicia la aplicación`;
        
        console.error(errorMessage);
        
        const helpfulError = {
          ...profileError,
          message: 'Error de política de seguridad. Por favor ejecuta el script fix-rls-complete.sql en Supabase. Revisa la consola para más detalles.',
        } as AuthError;
        
        return { user: data.user, session: data.session, error: helpfulError };
      }
      
      return { user: data.user, session: data.session, error: profileError as AuthError };
    }
  }

  return { user: data.user, session: data.session, error: null };
};

export const signIn = async (email: string, password: string): Promise<AuthResponse> => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  return { user: data.user, session: data.session, error };
};

export const signOut = async (): Promise<{ error: AuthError | null }> => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async (): Promise<User | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const getCurrentSession = async (): Promise<Session | null> => {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};

export const onAuthStateChange = (callback: (session: Session | null) => void) => {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
};
