#!/usr/bin/env node

/**
 * Script para verificar que las variables de entorno estén configuradas correctamente
 * Ejecuta: node scripts/check-env.js
 */

const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env');
const envExamplePath = path.join(__dirname, '..', '.env.example');

console.log('🔍 Verificando configuración de variables de entorno...\n');

// Verificar si existe .env
if (!fs.existsSync(envPath)) {
  console.error('❌ ERROR: No se encontró el archivo .env');
  console.log('\n📝 Pasos para solucionarlo:');
  console.log('1. Copia el archivo .env.example a .env:');
  console.log('   cp .env.example .env');
  console.log('2. Edita .env y agrega tus credenciales de Supabase');
  console.log('3. Vuelve a ejecutar este script\n');
  process.exit(1);
}

// Leer .env
const envContent = fs.readFileSync(envPath, 'utf8');
const lines = envContent.split('\n').filter(line => line.trim() && !line.startsWith('#'));

// Verificar variables requeridas
const requiredVars = [
  'EXPO_PUBLIC_SUPABASE_URL',
  'EXPO_PUBLIC_SUPABASE_ANON_KEY',
];

const foundVars = {};
const missingVars = [];

lines.forEach(line => {
  const [key, ...valueParts] = line.split('=');
  const varName = key.trim();
  const varValue = valueParts.join('=').trim();
  
  if (requiredVars.includes(varName)) {
    foundVars[varName] = varValue;
  }
});

requiredVars.forEach(varName => {
  if (!foundVars[varName] || foundVars[varName] === '') {
    missingVars.push(varName);
  }
});

// Mostrar resultados
console.log('📋 Variables encontradas:');
requiredVars.forEach(varName => {
  if (foundVars[varName]) {
    const value = foundVars[varName];
    const displayValue = varName.includes('KEY') 
      ? `${value.substring(0, 20)}...` 
      : value;
    console.log(`  ✅ ${varName}: ${displayValue}`);
  } else {
    console.log(`  ❌ ${varName}: NO ENCONTRADA`);
  }
});

if (missingVars.length > 0) {
  console.log('\n❌ ERROR: Faltan las siguientes variables requeridas:');
  missingVars.forEach(varName => console.log(`   - ${varName}`));
  console.log('\n📝 Asegúrate de que el archivo .env contenga:');
  console.log('   EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co');
  console.log('   EXPO_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima\n');
  process.exit(1);
}

// Validar formato de URL
const url = foundVars['EXPO_PUBLIC_SUPABASE_URL'];
if (!url.startsWith('https://') || !url.includes('.supabase.co')) {
  console.log('\n⚠️  ADVERTENCIA: La URL de Supabase parece incorrecta');
  console.log('   Debería ser: https://xxxxx.supabase.co\n');
}

// Validar formato de key (JWT)
const key = foundVars['EXPO_PUBLIC_SUPABASE_ANON_KEY'];
if (!key.startsWith('eyJ')) {
  console.log('\n⚠️  ADVERTENCIA: La clave anónima parece incorrecta');
  console.log('   Debería empezar con "eyJ" (formato JWT)\n');
}

console.log('\n✅ ¡Configuración correcta!');
console.log('💡 Recuerda reiniciar el servidor de Expo después de modificar .env:');
console.log('   npm start -- --clear\n');
