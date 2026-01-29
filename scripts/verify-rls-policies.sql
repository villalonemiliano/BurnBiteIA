-- ============================================
-- Script para Verificar Políticas RLS
-- ============================================
-- Ejecuta esto para verificar que las políticas se crearon correctamente
-- ============================================

-- Verificar políticas de profiles
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd as operacion,
  qual as condicion_using,
  with_check as condicion_check
FROM pg_policies
WHERE tablename = 'profiles'
ORDER BY policyname;

-- ============================================
-- Deberías ver 3 políticas:
-- 1. "Users can view own profile" (SELECT)
-- 2. "Users can insert own profile" (INSERT)
-- 3. "Users can update own profile" (UPDATE)
-- ============================================
