-- ============================================
-- SCRIPT SIMPLE - Copia y pega TODO esto en Supabase SQL Editor
-- ============================================

-- Paso 1: Crear tabla profiles (LA MÁS IMPORTANTE)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  age INTEGER NOT NULL CHECK (age > 0 AND age < 150),
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  weight_kg DECIMAL(5,2) NOT NULL CHECK (weight_kg > 0 AND weight_kg < 500),
  height_cm INTEGER NOT NULL CHECK (height_cm > 0 AND height_cm < 300),
  goal TEXT NOT NULL CHECK (goal IN ('lose_weight', 'maintain', 'gain_mass')),
  daily_calorie_goal INTEGER,
  daily_protein_goal INTEGER,
  daily_carbs_goal INTEGER,
  daily_fat_goal INTEGER,
  activity_level TEXT DEFAULT 'moderate' CHECK (activity_level IN ('sedentary', 'light', 'moderate', 'active', 'very_active')),
  dark_mode BOOLEAN DEFAULT false,
  language TEXT DEFAULT 'es' CHECK (language IN ('es', 'en')),
  units TEXT DEFAULT 'metric' CHECK (units IN ('metric', 'imperial')),
  notifications_enabled BOOLEAN DEFAULT true,
  meal_reminders_enabled BOOLEAN DEFAULT true,
  exercise_reminders_enabled BOOLEAN DEFAULT true,
  meal_reminder_times TIME[],
  exercise_reminder_times TIME[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Paso 2: Habilitar RLS y crear políticas para profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas existentes si las hay
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;
DROP POLICY IF EXISTS "Enable update for users based on email" ON profiles;

-- Política para SELECT: usuarios pueden ver su propio perfil
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Política para INSERT: permitir inserción cuando el id coincide con el usuario autenticado
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Política para UPDATE: usuarios pueden actualizar su propio perfil
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Paso 3: Crear las demás tablas básicas
CREATE TABLE IF NOT EXISTS meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  quantity DECIMAL(8,2) NOT NULL CHECK (quantity > 0),
  quantity_unit TEXT NOT NULL DEFAULT 'g',
  calories DECIMAL(8,2) NOT NULL CHECK (calories >= 0),
  protein DECIMAL(8,2) DEFAULT 0 CHECK (protein >= 0),
  fat DECIMAL(8,2) DEFAULT 0 CHECK (fat >= 0),
  carbs DECIMAL(8,2) DEFAULT 0 CHECK (carbs >= 0),
  fiber DECIMAL(8,2) DEFAULT 0 CHECK (fiber >= 0),
  meal_type TEXT CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack', 'other')),
  is_favorite BOOLEAN DEFAULT false,
  created_by_ai BOOLEAN DEFAULT false,
  ai_prompt TEXT,
  consumed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  exercise_type TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  calories_burned DECIMAL(8,2) NOT NULL CHECK (calories_burned >= 0),
  intensity TEXT CHECK (intensity IN ('low', 'moderate', 'high', 'very_high')),
  notes TEXT,
  is_favorite BOOLEAN DEFAULT false,
  created_by_ai BOOLEAN DEFAULT false,
  ai_prompt TEXT,
  performed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS daily_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_calories_consumed DECIMAL(10,2) DEFAULT 0,
  total_calories_burned DECIMAL(10,2) DEFAULT 0,
  total_protein DECIMAL(10,2) DEFAULT 0,
  total_fat DECIMAL(10,2) DEFAULT 0,
  total_carbs DECIMAL(10,2) DEFAULT 0,
  total_fiber DECIMAL(10,2) DEFAULT 0,
  meals_count INTEGER DEFAULT 0,
  exercises_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  conversation_type TEXT NOT NULL CHECK (conversation_type IN ('general', 'meal', 'exercise')),
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  context_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS weight_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  weight_kg DECIMAL(5,2) NOT NULL CHECK (weight_kg > 0 AND weight_kg < 500),
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Paso 4: Habilitar RLS en todas las tablas
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_history ENABLE ROW LEVEL SECURITY;

-- Paso 5: Políticas básicas de RLS (SELECT, INSERT, UPDATE, DELETE para cada tabla)
-- Meals
CREATE POLICY "Users can manage own meals" ON meals FOR ALL USING (auth.uid() = user_id);

-- Exercises
CREATE POLICY "Users can manage own exercises" ON exercises FOR ALL USING (auth.uid() = user_id);

-- Daily summaries
CREATE POLICY "Users can manage own summaries" ON daily_summaries FOR ALL USING (auth.uid() = user_id);

-- AI conversations
CREATE POLICY "Users can manage own conversations" ON ai_conversations FOR ALL USING (auth.uid() = user_id);

-- Weight history
CREATE POLICY "Users can manage own weight history" ON weight_history FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- ✅ LISTO! Ahora reinicia tu app Expo
-- ============================================
