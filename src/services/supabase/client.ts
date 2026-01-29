import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Expo reads EXPO_PUBLIC_* variables from .env automatically
// Priority: Constants.expoConfig.extra > process.env > fallback
const supabaseUrl = 
  Constants.expoConfig?.extra?.supabaseUrl || 
  process.env.EXPO_PUBLIC_SUPABASE_URL || 
  '';

const supabaseAnonKey = 
  Constants.expoConfig?.extra?.supabaseAnonKey || 
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 
  '';

// Validate credentials
if (!supabaseUrl || !supabaseAnonKey) {
  const errorMessage = `
⚠️ Missing Supabase credentials!

Please ensure you have:
1. Created a .env file in the root directory with:
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

2. Restarted the Expo server after creating/editing .env:
   npm start -- --clear

Current values:
- URL: ${supabaseUrl ? '✓ Set' : '✗ Missing'}
- Key: ${supabaseAnonKey ? '✓ Set' : '✗ Missing'}
  `;
  console.error(errorMessage);
  
  // In development, show a more helpful error
  if (process.env.NODE_ENV === 'development') {
    console.warn('Supabase credentials are missing. The app may not work correctly.');
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
