-- ============================================
-- Script de Verificación de Base de Datos
-- BurnBite - Supabase
-- ============================================
-- Ejecuta este script para verificar que todas las tablas existan
-- ============================================

-- Verificar que todas las tablas existan
SELECT 
  'Tablas encontradas:' as info,
  table_name,
  CASE 
    WHEN table_name IN ('profiles', 'meals', 'exercises', 'daily_summaries', 'ai_conversations', 'weight_history')
    THEN '✅'
    ELSE '⚠️'
  END as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Verificar políticas RLS
SELECT 
  'Políticas RLS:' as info,
  tablename,
  policyname,
  CASE WHEN cmd = 'SELECT' THEN 'SELECT' 
       WHEN cmd = 'INSERT' THEN 'INSERT'
       WHEN cmd = 'UPDATE' THEN 'UPDATE'
       WHEN cmd = 'DELETE' THEN 'DELETE'
       ELSE cmd END as operacion
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Verificar triggers
SELECT 
  'Triggers:' as info,
  trigger_name,
  event_object_table as tabla,
  action_timing as cuando,
  event_manipulation as evento
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- Verificar índices
SELECT 
  'Índices:' as info,
  tablename,
  indexname
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- ============================================
-- RESUMEN
-- ============================================
-- Si ves todas las tablas con ✅, la base de datos está configurada correctamente
-- Si falta alguna tabla, ejecuta el script setup-database.sql completo
-- ============================================
