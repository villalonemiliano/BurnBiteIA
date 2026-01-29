import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { TextInput, Button, Text, Snackbar, IconButton } from 'react-native-paper';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signIn } from '@/services/supabase/auth';
import { useAuth } from '@/context/AuthContext';
import { validateEmail } from '@/utils/validation';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const router = useRouter();
  const { refreshProfile } = useAuth();

  const validateEmailField = (value: string) => {
    if (value.trim() && !validateEmail(value)) {
      setEmailError('Email inválido');
    } else {
      setEmailError(null);
    }
  };

  const handleLogin = async () => {
    // Reset errors
    setError(null);
    setEmailError(null);

    // Validation
    if (!email.trim() || !password.trim()) {
      setError('Por favor completa todos los campos');
      return;
    }

    if (!validateEmail(email)) {
      setEmailError('Por favor ingresa un email válido');
      setError('Por favor corrige los errores antes de continuar');
      return;
    }

    setLoading(true);

    try {
      const { user, error: authError } = await signIn(email, password);
      
      if (authError) {
        // Handle specific Supabase errors
        let errorMessage = 'Error al iniciar sesión';
        if (authError.message.includes('Invalid login credentials')) {
          errorMessage = 'Email o contraseña incorrectos';
        } else if (authError.message.includes('Email not confirmed')) {
          errorMessage = 'Por favor verifica tu email antes de iniciar sesión';
        } else {
          errorMessage = authError.message;
        }
        setError(errorMessage);
        return;
      }

      if (user) {
        await refreshProfile();
        router.replace('/(tabs)');
      }
    } catch (err) {
      setError('Error inesperado. Por favor intenta de nuevo.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Logo/Title Section */}
            <View style={styles.header}>
              <MaterialCommunityIcons 
                name="food-apple" 
                size={64} 
                color="#4CAF50" 
                style={styles.logo}
              />
              <Text variant="displaySmall" style={styles.title}>
                BurnBite
              </Text>
              <Text variant="bodyLarge" style={styles.subtitle}>
                Inicia sesión en tu cuenta
              </Text>
            </View>

            {/* Form Section */}
            <View style={styles.form}>
              <TextInput
                label="Email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  validateEmailField(text);
                }}
                onBlur={() => validateEmailField(email)}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                left={<TextInput.Icon icon="email" />}
                error={!!emailError}
                style={styles.input}
                disabled={loading}
                contentStyle={styles.inputContent}
              />
              {emailError && (
                <Text variant="bodySmall" style={styles.errorText}>
                  {emailError}
                </Text>
              )}

              <View style={styles.passwordContainer}>
                <TextInput
                  label="Contraseña"
                  value={password}
                  onChangeText={setPassword}
                  mode="outlined"
                  secureTextEntry={!showPassword}
                  autoComplete="password"
                  left={<TextInput.Icon icon="lock" />}
                  right={
                    <TextInput.Icon
                      icon={showPassword ? 'eye-off' : 'eye'}
                      onPress={() => setShowPassword(!showPassword)}
                    />
                  }
                  style={styles.input}
                  disabled={loading}
                  contentStyle={styles.inputContent}
                />
              </View>

              <TouchableOpacity 
                style={styles.forgotPassword}
                onPress={() => {
                  // TODO: Implement forgot password
                  setError('Funcionalidad de recuperación de contraseña próximamente');
                }}
                disabled={loading}
              >
                <Text variant="bodySmall" style={styles.forgotPasswordText}>
                  ¿Olvidaste tu contraseña?
                </Text>
              </TouchableOpacity>

              <Button
                mode="contained"
                onPress={handleLogin}
                loading={loading}
                disabled={loading || !email.trim() || !password.trim()}
                style={styles.button}
                contentStyle={styles.buttonContent}
                labelStyle={styles.buttonLabel}
              >
                Iniciar Sesión
              </Button>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text variant="bodySmall" style={styles.dividerText}>
                  o
                </Text>
                <View style={styles.dividerLine} />
              </View>

              <View style={styles.linkContainer}>
                <Text variant="bodyMedium" style={styles.linkText}>
                  ¿No tienes cuenta?{' '}
                </Text>
                <Link href="/(auth)/register" asChild>
                  <TouchableOpacity>
                    <Text variant="bodyMedium" style={styles.link}>
                      Regístrate
                    </Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </View>
          </View>
        </ScrollView>

        <Snackbar
          visible={!!error}
          onDismiss={() => setError(null)}
          duration={4000}
          action={{
            label: 'Cerrar',
            onPress: () => setError(null),
          }}
          style={styles.snackbar}
        >
          {error}
        </Snackbar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F0',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '700',
    color: '#2C2C2C',
    fontSize: 32,
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.7,
  },
  form: {
    width: '100%',
  },
  input: {
    marginBottom: 8,
    backgroundColor: '#ffffff',
  },
  inputContent: {
    paddingVertical: 8,
  },
  passwordContainer: {
    marginBottom: 8,
  },
  errorText: {
    color: '#b00020',
    marginBottom: 8,
    marginLeft: 4,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
    marginTop: 4,
  },
  forgotPasswordText: {
    color: '#4CAF50',
    fontWeight: '500',
  },
  button: {
    marginTop: 8,
    marginBottom: 24,
    borderRadius: 8,
    elevation: 2,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  dividerText: {
    marginHorizontal: 16,
    opacity: 0.5,
  },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  linkText: {
    opacity: 0.7,
  },
  link: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  snackbar: {
    marginBottom: 16,
  },
});
