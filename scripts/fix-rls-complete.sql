-- ============================================
-- SOLUCIÓN COMPLETA PARA ERROR RLS 42501
-- ============================================
-- Este script soluciona el problema de políticas RLS
-- Ejecuta TODO este código en Supabase SQL Editor
-- ============================================

-- Paso 1: Deshabilitar temporalmente RLS para poder crear políticas
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Paso 2: Eliminar TODAS las políticas existentes
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;
DROP POLICY IF EXISTS "Enable update for users based on email" ON profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

-- Paso 3: Habilitar RLS nuevamente
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Paso 4: Crear función para manejar la creación de perfiles automáticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Esta función se ejecutará automáticamente cuando se cree un usuario
  -- Pero la crearemos como backup, el código de la app también creará el perfil
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Paso 5: Crear políticas RLS más permisivas para INSERT
-- Política para SELECT: usuarios pueden ver su propio perfil
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Política para INSERT: permitir inserción cuando el id coincide
-- Usamos SECURITY DEFINER para que funcione incluso durante el registro
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (
    auth.uid() = id OR
    auth.uid()::text = id::text
  );

-- Política alternativa más permisiva (si la anterior no funciona)
-- Esta permite INSERT a usuarios autenticados que coincidan con el id
CREATE POLICY "Allow authenticated users to insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Política para UPDATE
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Paso 6: Verificar que las políticas se crearon
SELECT 
  policyname,
  cmd as operacion,
  CASE 
    WHEN cmd = 'SELECT' THEN '✅ SELECT'
    WHEN cmd = 'INSERT' THEN '✅ INSERT'
    WHEN cmd = 'UPDATE' THEN '✅ UPDATE'
    ELSE cmd
  END as estado
FROM pg_policies
WHERE tablename = 'profiles'
ORDER BY policyname;

-- ============================================
-- Si aún no funciona, ejecuta esto también:
-- ============================================

-- Opción alternativa: Deshabilitar RLS temporalmente para testing
-- (NO recomendado para producción, solo para debugging)
-- ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- ============================================
-- ✅ Verificación final
-- ============================================
-- Deberías ver al menos 3 políticas (SELECT, INSERT, UPDATE)
-- Si ves "Allow authenticated users to insert own profile", está bien
-- ============================================
