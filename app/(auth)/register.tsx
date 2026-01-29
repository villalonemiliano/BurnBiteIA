import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { TextInput, Button, Text, Snackbar, SegmentedButtons, Card } from 'react-native-paper';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signUp } from '@/services/supabase/auth';
import { useAuth } from '@/context/AuthContext';
import { validateEmail, validatePassword, validateAge, validateWeight, validateHeight } from '@/utils/validation';
import { goals } from '@/constants/goals';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const activityLevels = [
  { value: 'sedentary', label: 'Sedentario' },
  { value: 'light', label: 'Ligero' },
  { value: 'moderate', label: 'Moderado' },
  { value: 'active', label: 'Activo' },
  { value: 'very_active', label: 'Muy Activo' },
];

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [goal, setGoal] = useState('maintain');
  const [activityLevel, setActivityLevel] = useState('moderate');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const router = useRouter();
  const { refreshProfile } = useAuth();

  const validateField = (field: string, value: string) => {
    const errors = { ...fieldErrors };
    
    switch (field) {
      case 'email':
        if (value.trim() && !validateEmail(value)) {
          errors.email = 'Email inválido';
        } else {
          delete errors.email;
        }
        break;
      case 'password':
        if (value.trim()) {
          const validation = validatePassword(value);
          if (!validation.valid) {
            errors.password = validation.message || 'Contraseña inválida';
          } else {
            delete errors.password;
          }
        } else {
          delete errors.password;
        }
        break;
      case 'confirmPassword':
        if (value.trim() && value !== password) {
          errors.confirmPassword = 'Las contraseñas no coinciden';
        } else {
          delete errors.confirmPassword;
        }
        break;
      case 'age':
        if (value.trim()) {
          const ageNum = parseInt(value, 10);
          if (!validateAge(ageNum)) {
            errors.age = 'Edad debe estar entre 1 y 149 años';
          } else {
            delete errors.age;
          }
        } else {
          delete errors.age;
        }
        break;
      case 'weight':
        if (value.trim()) {
          const weightNum = parseFloat(value);
          if (!validateWeight(weightNum)) {
            errors.weight = 'Peso debe estar entre 1 y 500 kg';
          } else {
            delete errors.weight;
          }
        } else {
          delete errors.weight;
        }
        break;
      case 'height':
        if (value.trim()) {
          const heightNum = parseInt(value, 10);
          if (!validateHeight(heightNum)) {
            errors.height = 'Estatura debe estar entre 1 y 300 cm';
          } else {
            delete errors.height;
          }
        } else {
          delete errors.height;
        }
        break;
    }
    
    setFieldErrors(errors);
  };

  const handleRegister = async () => {
    // Reset errors
    setError(null);
    
    // Validate all fields
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim() || !age || !weight || !height) {
      setError('Por favor completa todos los campos requeridos');
      return;
    }

    // Validate email
    if (!validateEmail(email)) {
      setError('Por favor ingresa un email válido');
      validateField('email', email);
      return;
    }

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.message || 'Contraseña inválida');
      validateField('password', password);
      return;
    }

    // Validate password match
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      validateField('confirmPassword', confirmPassword);
      return;
    }

    // Validate numeric fields
    const ageNum = parseInt(age, 10);
    if (!validateAge(ageNum)) {
      setError('Edad inválida');
      validateField('age', age);
      return;
    }

    const weightNum = parseFloat(weight);
    if (!validateWeight(weightNum)) {
      setError('Peso inválido');
      validateField('weight', weight);
      return;
    }

    const heightNum = parseInt(height, 10);
    if (!validateHeight(heightNum)) {
      setError('Estatura inválida');
      validateField('height', height);
      return;
    }

    // Check for any field errors
    if (Object.keys(fieldErrors).length > 0) {
      setError('Por favor corrige los errores en el formulario');
      return;
    }

    setLoading(true);

    try {
      const { user, error: authError } = await signUp(
        email,
        password,
        name,
        ageNum,
        gender as 'male' | 'female' | 'other',
        weightNum,
        heightNum,
        goal as 'lose_weight' | 'maintain' | 'gain_mass',
        activityLevel as 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
      );

      if (authError) {
        let errorMessage = 'Error al registrar usuario';
        
        if (authError.code === 'PGRST205' || authError.message?.includes('Could not find the table')) {
          errorMessage = `⚠️ La base de datos no está configurada.

Por favor:
1. Ve a Supabase Dashboard → SQL Editor
2. Ejecuta el script: scripts/setup-database-simple.sql
3. Reinicia la app

Revisa README-DATABASE.md para más detalles.`;
        } else if (authError.code === '42501' || authError.message?.includes('row-level security policy')) {
          errorMessage = `⚠️ Error de política de seguridad (RLS).

Para solucionarlo:
1. Ve a Supabase Dashboard → SQL Editor
2. Ejecuta el script: scripts/SOLUCION-RLS-FINAL.sql
3. Reinicia la app

Este script corregirá las políticas de seguridad.`;
        } else if (authError.message.includes('User already registered')) {
          errorMessage = 'Este email ya está registrado. Inicia sesión en su lugar.';
        } else if (authError.message.includes('Password')) {
          errorMessage = 'La contraseña no cumple con los requisitos';
        } else if (authError.message.includes('base de datos no está configurada')) {
          errorMessage = authError.message;
        } else {
          errorMessage = authError.message || 'Error al registrar usuario';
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
      console.error('Register error:', err);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    return (
      name.trim() &&
      email.trim() &&
      password.trim() &&
      confirmPassword.trim() &&
      age.trim() &&
      weight.trim() &&
      height.trim() &&
      Object.keys(fieldErrors).length === 0
    );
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
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <MaterialCommunityIcons 
                name="account-plus" 
                size={56} 
                color="#4CAF50" 
                style={styles.logo}
              />
              <Text variant="displaySmall" style={styles.title}>
                Crear Cuenta
              </Text>
              <Text variant="bodyMedium" style={styles.subtitle}>
                Regístrate para comenzar tu viaje
              </Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <Card style={styles.sectionCard}>
                <Card.Content>
                  <Text variant="titleMedium" style={styles.sectionTitle}>
                    Información Personal
                  </Text>

                  <TextInput
                    label="Nombre completo *"
                    value={name}
                    onChangeText={setName}
                    mode="outlined"
                    left={<TextInput.Icon icon="account" />}
                    style={styles.input}
                    disabled={loading}
                    contentStyle={styles.inputContent}
                  />

                  <TextInput
                    label="Email *"
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      validateField('email', text);
                    }}
                    onBlur={() => validateField('email', email)}
                    mode="outlined"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    left={<TextInput.Icon icon="email" />}
                    error={!!fieldErrors.email}
                    style={styles.input}
                    disabled={loading}
                    contentStyle={styles.inputContent}
                  />
                  {fieldErrors.email && (
                    <Text variant="bodySmall" style={styles.errorText}>
                      {fieldErrors.email}
                    </Text>
                  )}

                  <TextInput
                    label="Contraseña (mín. 8 caracteres) *"
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      validateField('password', text);
                      if (confirmPassword) {
                        validateField('confirmPassword', confirmPassword);
                      }
                    }}
                    mode="outlined"
                    secureTextEntry={!showPassword}
                    left={<TextInput.Icon icon="lock" />}
                    right={
                      <TextInput.Icon
                        icon={showPassword ? 'eye-off' : 'eye'}
                        onPress={() => setShowPassword(!showPassword)}
                      />
                    }
                    error={!!fieldErrors.password}
                    style={styles.input}
                    disabled={loading}
                    contentStyle={styles.inputContent}
                  />
                  {fieldErrors.password && (
                    <Text variant="bodySmall" style={styles.errorText}>
                      {fieldErrors.password}
                    </Text>
                  )}

                  <TextInput
                    label="Confirmar contraseña *"
                    value={confirmPassword}
                    onChangeText={(text) => {
                      setConfirmPassword(text);
                      validateField('confirmPassword', text);
                    }}
                    mode="outlined"
                    secureTextEntry={!showConfirmPassword}
                    left={<TextInput.Icon icon="lock-check" />}
                    right={
                      <TextInput.Icon
                        icon={showConfirmPassword ? 'eye-off' : 'eye'}
                        onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      />
                    }
                    error={!!fieldErrors.confirmPassword}
                    style={styles.input}
                    disabled={loading}
                    contentStyle={styles.inputContent}
                  />
                  {fieldErrors.confirmPassword && (
                    <Text variant="bodySmall" style={styles.errorText}>
                      {fieldErrors.confirmPassword}
                    </Text>
                  )}
                </Card.Content>
              </Card>

              <Card style={styles.sectionCard}>
                <Card.Content>
                  <Text variant="titleMedium" style={styles.sectionTitle}>
                    Datos Físicos
                  </Text>

                  <TextInput
                    label="Edad *"
                    value={age}
                    onChangeText={(text) => {
                      setAge(text);
                      validateField('age', text);
                    }}
                    onBlur={() => validateField('age', age)}
                    mode="outlined"
                    keyboardType="numeric"
                    left={<TextInput.Icon icon="calendar" />}
                    error={!!fieldErrors.age}
                    style={styles.input}
                    disabled={loading}
                    contentStyle={styles.inputContent}
                  />
                  {fieldErrors.age && (
                    <Text variant="bodySmall" style={styles.errorText}>
                      {fieldErrors.age}
                    </Text>
                  )}

                  <Text variant="labelLarge" style={styles.label}>
                    Sexo *
                  </Text>
                  <SegmentedButtons
                    value={gender}
                    onValueChange={setGender}
                    buttons={[
                      { value: 'male', label: 'Masculino' },
                      { value: 'female', label: 'Femenino' },
                      { value: 'other', label: 'Otro' },
                    ]}
                    style={styles.segmented}
                  />

                  <TextInput
                    label="Peso (kg) *"
                    value={weight}
                    onChangeText={(text) => {
                      setWeight(text);
                      validateField('weight', text);
                    }}
                    onBlur={() => validateField('weight', weight)}
                    mode="outlined"
                    keyboardType="decimal-pad"
                    left={<TextInput.Icon icon="scale-bathroom" />}
                    error={!!fieldErrors.weight}
                    style={styles.input}
                    disabled={loading}
                    contentStyle={styles.inputContent}
                  />
                  {fieldErrors.weight && (
                    <Text variant="bodySmall" style={styles.errorText}>
                      {fieldErrors.weight}
                    </Text>
                  )}

                  <TextInput
                    label="Estatura (cm) *"
                    value={height}
                    onChangeText={(text) => {
                      setHeight(text);
                      validateField('height', text);
                    }}
                    onBlur={() => validateField('height', height)}
                    mode="outlined"
                    keyboardType="numeric"
                    left={<TextInput.Icon icon="human-male-height" />}
                    error={!!fieldErrors.height}
                    style={styles.input}
                    disabled={loading}
                    contentStyle={styles.inputContent}
                  />
                  {fieldErrors.height && (
                    <Text variant="bodySmall" style={styles.errorText}>
                      {fieldErrors.height}
                    </Text>
                  )}
                </Card.Content>
              </Card>

              <Card style={styles.sectionCard}>
                <Card.Content>
                  <Text variant="titleMedium" style={styles.sectionTitle}>
                    Objetivos
                  </Text>

                  <Text variant="labelLarge" style={styles.label}>
                    Objetivo *
                  </Text>
                  <SegmentedButtons
                    value={goal}
                    onValueChange={setGoal}
                    buttons={goals.map(g => ({ value: g.value, label: g.label }))}
                    style={styles.segmented}
                  />

                  <Text variant="labelLarge" style={styles.label}>
                    Nivel de Actividad *
                  </Text>
                  <SegmentedButtons
                    value={activityLevel}
                    onValueChange={setActivityLevel}
                    buttons={activityLevels.map(a => ({ value: a.value, label: a.label }))}
                    style={styles.segmented}
                  />
                </Card.Content>
              </Card>

              <Button
                mode="contained"
                onPress={handleRegister}
                loading={loading}
                disabled={loading || !isFormValid()}
                style={styles.button}
                contentStyle={styles.buttonContent}
                labelStyle={styles.buttonLabel}
              >
                Crear Cuenta
              </Button>

              <View style={styles.linkContainer}>
                <Text variant="bodyMedium" style={styles.linkText}>
                  ¿Ya tienes cuenta?{' '}
                </Text>
                <Link href="/(auth)/login" asChild>
                  <TouchableOpacity>
                    <Text variant="bodyMedium" style={styles.link}>
                      Inicia sesión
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
          duration={8000}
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
    paddingVertical: 20,
  },
  content: {
    paddingHorizontal: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    marginBottom: 12,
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
  sectionCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    elevation: 0,
    borderRadius: 12,
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: '600',
    color: '#2C2C2C',
    fontSize: 18,
  },
  input: {
    marginBottom: 8,
    backgroundColor: '#ffffff',
  },
  inputContent: {
    paddingVertical: 8,
  },
  label: {
    marginBottom: 8,
    marginTop: 8,
    fontWeight: '600',
  },
  segmented: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  errorText: {
    color: '#b00020',
    marginBottom: 8,
    marginLeft: 4,
    fontSize: 12,
  },
  button: {
    marginTop: 8,
    marginBottom: 24,
    borderRadius: 12,
    elevation: 0,
    backgroundColor: '#4CAF50',
    paddingVertical: 4,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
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
