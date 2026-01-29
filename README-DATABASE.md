# 🗄️ Configuración de Base de Datos - BurnBite

## ⚠️ ERROR: "Could not find the table 'public.profiles'"

**Si estás viendo este error en la consola, significa que las tablas de la base de datos no han sido creadas en Supabase.**

### 🔴 Solución Rápida

1. **Abre Supabase Dashboard**: https://app.supabase.com
2. **Selecciona tu proyecto**
3. **Ve a SQL Editor** (menú lateral izquierdo)
4. **Haz clic en "New Query"**
5. **Copia TODO el contenido** del archivo `scripts/setup-database.sql`
6. **Pega y ejecuta** (botón Run o `Cmd/Ctrl + Enter`)
7. **Espera a que termine** (puede tardar unos segundos)
8. **Reinicia tu app Expo**

¡Listo! El error debería desaparecer.

## 📋 Pasos para Configurar la Base de Datos

### 1. Acceder al SQL Editor de Supabase

1. Ve a tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. En el menú lateral, haz clic en **SQL Editor**
3. Haz clic en **New Query**

### 2. Ejecutar el Script SQL

1. Abre el archivo `scripts/setup-database.sql` en este proyecto
2. Copia **TODO** el contenido del archivo
3. Pega el contenido en el SQL Editor de Supabase
4. Haz clic en **Run** (o presiona `Cmd/Ctrl + Enter`)

### 3. Verificar que las Tablas se Crearon

**Opción A - Script de Verificación (Recomendado):**
1. Abre el archivo `scripts/verify-database.sql`
2. Copia y ejecuta el contenido en el SQL Editor de Supabase
3. Verifica que todas las tablas tengan ✅

**Opción B - Consulta Manual:**
Ejecuta esta consulta en el SQL Editor:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

Deberías ver estas 6 tablas:
- ✅ `ai_conversations`
- ✅ `daily_summaries`
- ✅ `exercises`
- ✅ `meals`
- ✅ `profiles` ← **Esta es la más importante**
- ✅ `weight_history`

### 4. Verificar las Políticas RLS

Ejecuta esta consulta para verificar que las políticas RLS estén activas:

```sql
SELECT tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

## 🔍 Solución de Problemas

### Error: "relation already exists"

Si alguna tabla ya existe, el script usa `CREATE TABLE IF NOT EXISTS`, así que debería funcionar. Si aún así hay problemas:

1. Elimina las tablas existentes manualmente (si no tienen datos importantes)
2. Vuelve a ejecutar el script completo

### Error: "permission denied"

Asegúrate de estar ejecutando el script como el usuario correcto. En Supabase, deberías tener permisos de administrador automáticamente.

### Las tablas se crearon pero aún hay errores

1. Verifica que las políticas RLS estén habilitadas
2. Verifica que los triggers se hayan creado correctamente
3. Revisa la consola del navegador para ver errores específicos

## 📝 Notas Importantes

- **RLS (Row Level Security)**: Todas las tablas tienen RLS habilitado para seguridad
- **Triggers**: Los triggers actualizan automáticamente los resúmenes diarios
- **Índices**: Los índices optimizan las consultas frecuentes
- **Constraints**: Las validaciones aseguran la integridad de los datos

## ✅ Después de Configurar

Una vez que hayas ejecutado el script:

1. Reinicia tu aplicación Expo
2. Intenta registrarte nuevamente
3. El error debería desaparecer

Si aún tienes problemas, verifica:
- Que las credenciales en `.env` sean correctas
- Que tu proyecto de Supabase esté activo
- Los logs en la consola de Supabase
