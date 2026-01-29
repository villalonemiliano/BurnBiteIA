-- ============================================
-- Script de Configuración de Base de Datos
-- BurnBite - Supabase
-- ============================================
-- Ejecuta este script completo en el SQL Editor de Supabase
-- ============================================

-- 1. Crear tabla profiles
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

-- 2. Crear tabla weight_history
CREATE TABLE IF NOT EXISTS weight_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  weight_kg DECIMAL(5,2) NOT NULL CHECK (weight_kg > 0 AND weight_kg < 500),
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Crear tabla meals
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

-- 4. Crear tabla exercises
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

-- 5. Crear tabla ai_conversations
CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  conversation_type TEXT NOT NULL CHECK (conversation_type IN ('general', 'meal', 'exercise')),
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  context_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Crear tabla daily_summaries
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

-- ============================================
-- ÍNDICES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_weight_history_user_id ON weight_history(user_id);
CREATE INDEX IF NOT EXISTS idx_weight_history_recorded_at ON weight_history(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_meals_user_id ON meals(user_id);
CREATE INDEX IF NOT EXISTS idx_meals_consumed_at ON meals(consumed_at DESC);
CREATE INDEX IF NOT EXISTS idx_meals_user_consumed ON meals(user_id, consumed_at DESC);
CREATE INDEX IF NOT EXISTS idx_meals_is_favorite ON meals(user_id, is_favorite) WHERE is_favorite = true;
CREATE INDEX IF NOT EXISTS idx_exercises_user_id ON exercises(user_id);
CREATE INDEX IF NOT EXISTS idx_exercises_performed_at ON exercises(performed_at DESC);
CREATE INDEX IF NOT EXISTS idx_exercises_user_performed ON exercises(user_id, performed_at DESC);
CREATE INDEX IF NOT EXISTS idx_exercises_is_favorite ON exercises(user_id, is_favorite) WHERE is_favorite = true;
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id ON ai_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_created_at ON ai_conversations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_type ON ai_conversations(user_id, conversation_type);
CREATE INDEX IF NOT EXISTS idx_daily_summaries_user_id ON daily_summaries(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_summaries_date ON daily_summaries(date DESC);
CREATE INDEX IF NOT EXISTS idx_daily_summaries_user_date ON daily_summaries(user_id, date DESC);

-- ============================================
-- FUNCIONES Y TRIGGERS
-- ============================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_meals_updated_at ON meals;
CREATE TRIGGER update_meals_updated_at
  BEFORE UPDATE ON meals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_exercises_updated_at ON exercises;
CREATE TRIGGER update_exercises_updated_at
  BEFORE UPDATE ON exercises
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_daily_summaries_updated_at ON daily_summaries;
CREATE TRIGGER update_daily_summaries_updated_at
  BEFORE UPDATE ON daily_summaries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Función para actualizar resumen diario automáticamente
CREATE OR REPLACE FUNCTION update_daily_summary()
RETURNS TRIGGER AS $$
DECLARE
  summary_date DATE;
BEGIN
  -- Determinar la fecha según la tabla
  IF TG_TABLE_NAME = 'meals' THEN
    summary_date := DATE(NEW.consumed_at);
  ELSIF TG_TABLE_NAME = 'exercises' THEN
    summary_date := DATE(NEW.performed_at);
  END IF;

  -- Insertar o actualizar el resumen diario
  INSERT INTO daily_summaries (user_id, date, total_calories_consumed, total_protein, total_fat, total_carbs, total_fiber, meals_count)
  SELECT 
    user_id,
    DATE(consumed_at),
    COALESCE(SUM(calories), 0),
    COALESCE(SUM(protein), 0),
    COALESCE(SUM(fat), 0),
    COALESCE(SUM(carbs), 0),
    COALESCE(SUM(fiber), 0),
    COUNT(*)
  FROM meals
  WHERE user_id = NEW.user_id AND DATE(consumed_at) = summary_date
  GROUP BY user_id, DATE(consumed_at)
  ON CONFLICT (user_id, date) 
  DO UPDATE SET
    total_calories_consumed = EXCLUDED.total_calories_consumed,
    total_protein = EXCLUDED.total_protein,
    total_fat = EXCLUDED.total_fat,
    total_carbs = EXCLUDED.total_carbs,
    total_fiber = EXCLUDED.total_fiber,
    meals_count = EXCLUDED.meals_count,
    updated_at = NOW();

  -- Actualizar calorías quemadas si es ejercicio
  IF TG_TABLE_NAME = 'exercises' THEN
    UPDATE daily_summaries
    SET 
      total_calories_burned = (
        SELECT COALESCE(SUM(calories_burned), 0)
        FROM exercises
        WHERE user_id = NEW.user_id AND DATE(performed_at) = summary_date
      ),
      exercises_count = (
        SELECT COUNT(*)
        FROM exercises
        WHERE user_id = NEW.user_id AND DATE(performed_at) = summary_date
      ),
      updated_at = NOW()
    WHERE user_id = NEW.user_id AND date = summary_date;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para actualizar resúmenes
DROP TRIGGER IF EXISTS trigger_update_summary_on_meal ON meals;
CREATE TRIGGER trigger_update_summary_on_meal
  AFTER INSERT OR UPDATE OR DELETE ON meals
  FOR EACH ROW
  EXECUTE FUNCTION update_daily_summary();

DROP TRIGGER IF EXISTS trigger_update_summary_on_exercise ON exercises;
CREATE TRIGGER trigger_update_summary_on_exercise
  AFTER INSERT OR UPDATE OR DELETE ON exercises
  FOR EACH ROW
  EXECUTE FUNCTION update_daily_summary();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_summaries ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Políticas para weight_history
DROP POLICY IF EXISTS "Users can view own weight history" ON weight_history;
CREATE POLICY "Users can view own weight history"
  ON weight_history FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own weight history" ON weight_history;
CREATE POLICY "Users can insert own weight history"
  ON weight_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own weight history" ON weight_history;
CREATE POLICY "Users can update own weight history"
  ON weight_history FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own weight history" ON weight_history;
CREATE POLICY "Users can delete own weight history"
  ON weight_history FOR DELETE
  USING (auth.uid() = user_id);

-- Políticas para meals
DROP POLICY IF EXISTS "Users can view own meals" ON meals;
CREATE POLICY "Users can view own meals"
  ON meals FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own meals" ON meals;
CREATE POLICY "Users can insert own meals"
  ON meals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own meals" ON meals;
CREATE POLICY "Users can update own meals"
  ON meals FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own meals" ON meals;
CREATE POLICY "Users can delete own meals"
  ON meals FOR DELETE
  USING (auth.uid() = user_id);

-- Políticas para exercises
DROP POLICY IF EXISTS "Users can view own exercises" ON exercises;
CREATE POLICY "Users can view own exercises"
  ON exercises FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own exercises" ON exercises;
CREATE POLICY "Users can insert own exercises"
  ON exercises FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own exercises" ON exercises;
CREATE POLICY "Users can update own exercises"
  ON exercises FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own exercises" ON exercises;
CREATE POLICY "Users can delete own exercises"
  ON exercises FOR DELETE
  USING (auth.uid() = user_id);

-- Políticas para ai_conversations
DROP POLICY IF EXISTS "Users can view own conversations" ON ai_conversations;
CREATE POLICY "Users can view own conversations"
  ON ai_conversations FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own conversations" ON ai_conversations;
CREATE POLICY "Users can insert own conversations"
  ON ai_conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own conversations" ON ai_conversations;
CREATE POLICY "Users can delete own conversations"
  ON ai_conversations FOR DELETE
  USING (auth.uid() = user_id);

-- Políticas para daily_summaries
DROP POLICY IF EXISTS "Users can view own summaries" ON daily_summaries;
CREATE POLICY "Users can view own summaries"
  ON daily_summaries FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own summaries" ON daily_summaries;
CREATE POLICY "Users can insert own summaries"
  ON daily_summaries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own summaries" ON daily_summaries;
CREATE POLICY "Users can update own summaries"
  ON daily_summaries FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- FIN DEL SCRIPT
-- ============================================
-- Verifica que todas las tablas se hayan creado:
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
-- ============================================
