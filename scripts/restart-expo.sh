#!/bin/bash

# Script para reiniciar Expo limpiamente

echo "🛑 Deteniendo procesos de Expo..."

# Matar procesos en puerto 8081
lsof -ti:8081 | xargs kill -9 2>/dev/null

# Matar procesos de Expo
pkill -f "expo start" 2>/dev/null
pkill -f "metro" 2>/dev/null

echo "✅ Procesos detenidos"
echo ""
echo "🚀 Iniciando Expo con caché limpia..."
echo ""

# Limpiar caché y reiniciar
npx expo start --clear
