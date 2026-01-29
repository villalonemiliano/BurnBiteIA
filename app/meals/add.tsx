import React, { useState } from 'react';
import { ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button, Text, Snackbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useMeals } from '@/hooks/useMeals';
import { MealFormData } from '@/types/meal';
import { validateCalories, validateMacro } from '@/utils/validation';
import { MEAL_UNITS } from '@/utils/constants';

export default function AddMealScreen() {
  const router = useRouter();
  const { addMeal } = useMeals();
  
  const [formData, setFormData] = useState<MealFormData>({
    name: '',
    quantity: 0,
    quantity_unit: 'g',
    calories: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
    fiber: 0,
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setError('El nombre del alimento es requerido');
      return;
    }

    if (formData.calories <= 0) {
      setError('Las calorías deben ser mayor a 0');
      return;
    }

    if (!validateCalories(formData.calories)) {
      setError('Las calorías son inválidas');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await addMeal(formData);
      router.back();
    } catch (err: any) {
      const errorMessage = err?.message || 'Error al guardar la comida';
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
            Agregar Comida
          </Text>

          <TextInput
            label="Nombre del alimento *"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            mode="outlined"
            style={styles.input}
            disabled={loading}
          />

          <TextInput
            label="Cantidad"
            value={formData.quantity.toString()}
            onChangeText={(text) => setFormData({ ...formData, quantity: parseFloat(text) || 0 })}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            disabled={loading}
          />

          <TextInput
            label="Calorías *"
            value={formData.calories.toString()}
            onChangeText={(text) => setFormData({ ...formData, calories: parseFloat(text) || 0 })}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            disabled={loading}
          />

          <TextInput
            label="Proteínas (g)"
            value={formData.protein?.toString() || '0'}
            onChangeText={(text) => setFormData({ ...formData, protein: parseFloat(text) || 0 })}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            disabled={loading}
          />

          <TextInput
            label="Grasas (g)"
            value={formData.fat?.toString() || '0'}
            onChangeText={(text) => setFormData({ ...formData, fat: parseFloat(text) || 0 })}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            disabled={loading}
          />

          <TextInput
            label="Carbohidratos (g)"
            value={formData.carbs?.toString() || '0'}
            onChangeText={(text) => setFormData({ ...formData, carbs: parseFloat(text) || 0 })}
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
