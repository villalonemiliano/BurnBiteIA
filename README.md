# BurnBite - Aplicación de Nutrición y Fitness

Una aplicación móvil completa para el seguimiento de nutrición y ejercicio, con asistencia de IA.

## 🚀 Tech Stack

- **Frontend:** React Native con TypeScript, Expo y Expo Router
- **Backend/Base de datos:** Supabase (PostgreSQL)
- **UI Framework:** React Native Paper
- **Procesamiento de IA:** DeepSeek (próximamente)

## 📋 Características

- ✅ Registro de comidas (manual y con IA)
- ✅ Registro de ejercicios (manual y con IA)
- ✅ Dashboard con resumen diario
- ✅ Seguimiento de calorías y macronutrientes
- ✅ Autenticación y perfiles de usuario
- ✅ Estadísticas y gráficos (en desarrollo)
- ✅ Chat con IA (en desarrollo)

## 🛠️ Instalación

1. **Clonar el repositorio:**
   ```bash
   git clone <repository-url>
   cd BurnBiteIA
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   
   Copia el archivo de ejemplo y configura tus credenciales:
   ```bash
   cp .env.example .env
   ```
   
   Edita el archivo `.env` y agrega tus credenciales de Supabase:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima_aqui
   ```

   **⚠️ IMPORTANTE:** 
   - El archivo `.env` NO debe ser commiteado al repositorio (ya está en `.gitignore`)
   - Las variables DEBEN tener el prefijo `EXPO_PUBLIC_` para que Expo las lea
   - Después de crear/editar `.env`, reinicia el servidor con `npm start -- --clear`

4. **Configurar Supabase:**
   
   Ejecuta los scripts SQL del esquema de base de datos que se encuentra en `docs/CONTEXT.md` en tu proyecto de Supabase:
   - Ve a tu proyecto en [Supabase](https://supabase.com)
   - Abre el SQL Editor
   - Ejecuta todos los scripts de creación de tablas, índices, triggers y políticas RLS
   - Verifica que todas las tablas se hayan creado correctamente

5. **Ejecutar la aplicación:**
   ```bash
   # Desarrollo
   npm start
   
   # Luego presiona:
   # - 'i' para iOS Simulator
   # - 'a' para Android Emulator
   # - 'w' para web
   
   # Si cambiaste el .env, limpia la caché:
   npm start -- --clear
   ```

## 🔐 Configuración de Variables de Entorno

### Variables Requeridas

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `EXPO_PUBLIC_SUPABASE_URL` | URL de tu proyecto Supabase | `https://xxxxx.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Clave anónima de Supabase | `eyJhbGci...` |

### Cómo Obtener las Credenciales

1. Ve a tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. Navega a **Settings** → **API**
3. Copia:
   - **Project URL** → `EXPO_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `EXPO_PUBLIC_SUPABASE_ANON_KEY`

### Notas Importantes

- ✅ Las variables con prefijo `EXPO_PUBLIC_` son accesibles en el cliente
- ✅ Expo lee automáticamente el archivo `.env` en la raíz del proyecto
- ✅ Después de modificar `.env`, reinicia el servidor con `--clear`
- ❌ NO commitees el archivo `.env` al repositorio
- ❌ NO uses variables sensibles sin el prefijo `EXPO_PUBLIC_` (se exponen al cliente)

## 📁 Estructura del Proyecto

```
BurnBiteIA/
├── app/                    # Expo Router - Rutas de la app
│   ├── (auth)/            # Pantallas de autenticación
│   ├── (tabs)/            # Tabs principales
│   ├── meals/             # Rutas de comidas
│   └── exercises/         # Rutas de ejercicios
├── src/
│   ├── components/        # Componentes reutilizables
│   ├── services/          # Servicios y APIs
│   │   ├── supabase/     # Cliente y configuración Supabase
│   │   ├── api/          # Funciones API
│   │   └── ai/           # Servicios de IA
│   ├── hooks/             # Custom hooks
│   ├── utils/             # Utilidades
│   ├── types/             # Definiciones TypeScript
│   ├── constants/         # Constantes
│   ├── context/           # React Context providers
│   └── lib/               # Configuraciones
├── assets/                # Recursos estáticos
├── .env                   # Variables de entorno (NO commiteado)
├── .env.example           # Ejemplo de variables de entorno
└── docs/                  # Documentación
```

## 🗄️ Configuración de Base de Datos

1. Crea un proyecto en [Supabase](https://supabase.com)
2. Ejecuta el esquema de base de datos del archivo `docs/CONTEXT.md`:
   - Tablas: `profiles`, `meals`, `exercises`, `daily_summaries`, `ai_conversations`, `weight_history`
   - Índices para optimización
   - Triggers para actualización automática de resúmenes
   - Políticas RLS (Row Level Security) para seguridad
3. Verifica que todas las tablas se hayan creado correctamente
4. Configura las credenciales en tu archivo `.env`

## 🧪 Verificar Configuración

Para verificar que las variables de entorno están configuradas correctamente:

```bash
# Verificar que el archivo .env existe
cat .env

# Deberías ver:
# EXPO_PUBLIC_SUPABASE_URL=https://...
# EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Si las variables no se cargan:
1. Verifica que el archivo `.env` esté en la raíz del proyecto
2. Verifica que las variables tengan el prefijo `EXPO_PUBLIC_`
3. Reinicia el servidor con `npm start -- --clear`
4. Verifica que no haya espacios alrededor del `=` en el `.env`

## 📝 Próximos Pasos

- [ ] Implementar integración con DeepSeek AI
- [ ] Completar pantalla de estadísticas con gráficos
- [ ] Implementar chat con IA
- [ ] Agregar funcionalidad de edición de comidas/ejercicios
- [ ] Implementar sistema de favoritos
- [ ] Agregar notificaciones
- [ ] Implementar modo oscuro completo
- [ ] Agregar exportación de reportes

## 🐛 Solución de Problemas

### Las variables de entorno no se cargan

1. Verifica que el archivo `.env` esté en la raíz del proyecto
2. Verifica que las variables tengan el prefijo `EXPO_PUBLIC_`
3. Reinicia el servidor: `npm start -- --clear`
4. Verifica que no haya espacios en el `.env`: `VARIABLE=valor` (no `VARIABLE = valor`)

### Error de conexión a Supabase

1. Verifica que las credenciales en `.env` sean correctas
2. Verifica que tu proyecto de Supabase esté activo
3. Verifica que las políticas RLS estén configuradas correctamente
4. Revisa la consola para mensajes de error específicos

### Error al iniciar sesión/registrarse

1. Verifica que las tablas de la base de datos estén creadas
2. Verifica que las políticas RLS permitan INSERT en `profiles`
3. Verifica que el trigger de creación de perfil funcione correctamente

## 🤝 Contribución

Este proyecto está en desarrollo activo. Las contribuciones son bienvenidas.

## 📄 Licencia

Este proyecto es privado.

---

**Nota:** Asegúrate de tener configurada correctamente tu base de datos de Supabase y las variables de entorno antes de ejecutar la aplicación.
