-- ============================================
-- SOLUCIÓN DEFINITIVA PARA ERROR RLS 42501
-- ============================================
-- Copia y pega TODO este código en Supabase SQL Editor
-- ============================================

-- Paso 1: Deshabilitar RLS temporalmente
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Paso 2: Eliminar TODAS las políticas existentes
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Allow authenticated users to insert own profile" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;
DROP POLICY IF EXISTS "Enable update for users based on email" ON profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

-- Paso 3: Habilitar RLS nuevamente
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Paso 4: Crear políticas correctas
-- IMPORTANTE: Usamos TO authenticated para que funcione durante el registro

-- Política para SELECT
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Política para INSERT (LA MÁS IMPORTANTE)
-- Esta es la que permite crear el perfil durante el registro
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Política para UPDATE
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================
-- VERIFICACIÓN
-- ============================================
-- Ejecuta esto para verificar que se crearon las políticas:
SELECT 
  policyname,
  cmd as operacion,
  roles
FROM pg_policies
WHERE tablename = 'profiles'
ORDER BY policyname;

-- Deberías ver 3 políticas con roles = {authenticated}
-- ============================================
-- ✅ LISTO! Ahora intenta registrarte de nuevo
-- ============================================
