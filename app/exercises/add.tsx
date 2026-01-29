import React, { useState } from 'react';
import { ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button, Text, Snackbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useExercises } from '@/hooks/useExercises';
import { ExerciseFormData } from '@/types/exercise';
import { EXERCISE_TYPES } from '@/utils/constants';

export default function AddExerciseScreen() {
  const router = useRouter();
  const { addExercise } = useExercises();
  
  const [formData, setFormData] = useState<ExerciseFormData>({
    exercise_type: '',
    duration_minutes: 0,
    calories_burned: 0,
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!formData.exercise_type.trim()) {
      setError('El tipo de ejercicio es requerido');
      return;
    }

    if (formData.duration_minutes <= 0) {
      setError('La duración debe ser mayor a 0');
      return;
    }

    if (formData.calories_burned < 0) {
      setError('Las calorías no pueden ser negativas');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await addExercise(formData);
      router.back();
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al guardar el ejercicio';
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <Text variant="headlineSmall" style={styles.title}>
            Agregar Ejercicio
          </Text>

          <TextInput
            label="Tipo de ejercicio *"
            value={formData.exercise_type}
            onChangeText={(text) => setFormData({ ...formData, exercise_type: text })}
            mode="outlined"
            style={styles.input}
            disabled={loading}
          />

          <TextInput
            label="Duración (minutos) *"
            value={formData.duration_minutes.toString()}
            onChangeText={(text) => setFormData({ ...formData, duration_minutes: parseInt(text) || 0 })}
            mode="outlined"
            keyboardType="numeric"
            style={styles.input}
            disabled={loading}
          />

          <TextInput
            label="Calorías quemadas *"
            value={formData.calories_burned.toString()}
            onChangeText={(text) => setFormData({ ...formData, calories_burned: parseFloat(text) || 0 })}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            disabled={loading}
          />

          <Button
            mode="contained"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.button}
          >
            Guardar
          </Button>
        </ScrollView>

        <Snackbar
          visible={!!error}
          onDismiss={() => setError(null)}
          duration={3000}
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 24,
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
    marginBottom: 16,
  },
});
