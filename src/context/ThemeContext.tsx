import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider, Theme } from 'react-native-paper';
import { lightTheme, darkTheme } from '@/lib/react-native-paper';
import { supabase } from '@/services/supabase/client';

interface ThemeContextType {
  isDark: boolean;
  theme: Theme;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
  initialDarkMode?: boolean;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ 
  children, 
  initialDarkMode 
}) => {
  const systemColorScheme = useColorScheme();
  const [isDark, setIsDark] = useState(initialDarkMode ?? systemColorScheme === 'dark');

  useEffect(() => {
    // Load theme preference from profile if available
    const loadThemePreference = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data } = await supabase
          .from('profiles')
          .select('dark_mode')
          .eq('id', session.user.id)
          .single();
        
        if (data?.dark_mode !== undefined) {
          setIsDark(data.dark_mode);
        }
      }
    };

    loadThemePreference();
  }, []);

  const toggleTheme = async () => {
    const newTheme = !isDark;
    setIsDark(newTheme);

    // Save to profile
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await supabase
        .from('profiles')
        .update({ dark_mode: newTheme })
        .eq('id', session.user.id);
    }
  };

  const theme = isDark ? darkTheme : lightTheme;

  const value: ThemeContextType = {
    isDark,
    theme,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      <PaperProvider theme={theme}>
        {children}
      </PaperProvider>
    </ThemeContext.Provider>
  );
};
