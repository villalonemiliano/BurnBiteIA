-- ============================================
-- Script para Corregir Políticas RLS
-- ============================================
-- Ejecuta esto si ves el error: "new row violates row-level security policy"
-- ============================================

-- Corregir políticas de profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas existentes
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Crear políticas correctas
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================
-- ✅ Políticas corregidas!
-- ============================================
-- Para verificar que se crearon correctamente, ejecuta:
-- SELECT policyname, cmd FROM pg_policies WHERE tablename = 'profiles';
-- ============================================
-- Deberías ver 3 políticas:
-- 1. "Users can view own profile" (SELECT)
-- 2. "Users can insert own profile" (INSERT)  
-- 3. "Users can update own profile" (UPDATE)
-- ============================================
-- Ahora intenta registrarte de nuevo en la app
-- ============================================
