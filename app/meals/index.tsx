import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Card, Button, FAB } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useMeals } from '@/hooks/useMeals';
import { Loading } from '@/components/common/Loading';

export default function MealsScreen() {
  const router = useRouter();
  const { meals, loading } = useMeals();

  if (loading) {
    return <Loading />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text variant="headlineSmall" style={styles.title}>
          Comidas del Día
        </Text>

        {meals.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text variant="bodyLarge" style={styles.emptyText}>
                No hay comidas registradas hoy
              </Text>
              <Button
                mode="contained"
                onPress={() => router.push('/meals/add')}
                style={styles.emptyButton}
              >
                Agregar Primera Comida
              </Button>
            </Card.Content>
          </Card>
        ) : (
          meals.map((meal) => (
            <Card key={meal.id} style={styles.mealCard}>
              <Card.Content>
                <Text variant="titleMedium">{meal.name}</Text>
                <Text variant="bodyMedium">{meal.calories} kcal</Text>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/meals/add')}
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
  mealCard: {
    marginBottom: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#4CAF50',
  },
});
