import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Card, Button, FAB } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useExercises } from '@/hooks/useExercises';
import { Loading } from '@/components/common/Loading';

export default function ExercisesScreen() {
  const router = useRouter();
  const { exercises, loading } = useExercises();

  if (loading) {
    return <Loading />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text variant="headlineSmall" style={styles.title}>
          Ejercicios del Día
        </Text>

        {exercises.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text variant="bodyLarge" style={styles.emptyText}>
                No hay ejercicios registrados hoy
              </Text>
              <Button
                mode="contained"
                onPress={() => router.push('/exercises/add')}
                style={styles.emptyButton}
              >
                Agregar Primer Ejercicio
              </Button>
            </Card.Content>
          </Card>
        ) : (
          exercises.map((exercise) => (
            <Card key={exercise.id} style={styles.exerciseCard}>
              <Card.Content>
                <Text variant="titleMedium">{exercise.exercise_type}</Text>
                <Text variant="bodyMedium">
                  {exercise.duration_minutes} min - {exercise.calories_burned} kcal
                </Text>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/exercises/add')}
      />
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
    marginBottom: 16,
  },
  emptyCard: {
    marginTop: 32,
  },
  emptyText: {
    textAlign: 'center',
    marginBottom: 16,
    opacity: 0.7,
  },
  emptyButton: {
    marginTop: 8,
  },
  exerciseCard: {
    marginBottom: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#66BB6A',
  },
});
