import React from 'react';
import { ScrollView, StyleSheet, View, RefreshControl } from 'react-native';
import { Text, FAB, Button, Card } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useDailySummary } from '@/hooks/useStatistics';
import { useMeals } from '@/hooks/useMeals';
import { useExercises } from '@/hooks/useExercises';
import { useAuth } from '@/context/AuthContext';
import { CalorieCounter } from '@/components/nutrition/CalorieCounter';
import { MacroProgress } from '@/components/nutrition/MacroProgress';
import { Loading } from '@/components/common/Loading';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { formatDate } from '@/utils/date';

export default function DashboardScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { summary, loading: summaryLoading, error: summaryError, refetch: refetchSummary } = useDailySummary();
  const { meals, loading: mealsLoading } = useMeals();
  const { exercises, loading: exercisesLoading } = useExercises();

  const loading = summaryLoading || mealsLoading || exercisesLoading;
  const today = new Date();

  const handleRefresh = async () => {
    await refetchSummary();
  };

  // Si no hay perfil, mostrar mensaje de bienvenida
  if (!profile && !loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.emptyContent}>
          <Card style={styles.welcomeCard}>
            <Card.Content>
              <Text variant="headlineSmall" style={styles.welcomeTitle}>
                ¡Bienvenido a BurnBite!
              </Text>
              <Text variant="bodyLarge" style={styles.welcomeText}>
                Parece que tu perfil no está completo. Por favor, completa tu información en la pantalla de perfil.
              </Text>
              <Button
                mode="contained"
                onPress={() => router.push('/(tabs)/profile')}
                style={styles.welcomeButton}
              >
                Ir a Perfil
              </Button>
            </Card.Content>
          </Card>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (loading && !summary) {
    return <Loading />;
  }

  if (summaryError) {
    return (
      <SafeAreaView style={styles.container}>
        <ErrorMessage message={summaryError.message} onRetry={handleRefresh} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={true}
        bounces={true}
        scrollEventThrottle={16}
        nestedScrollEnabled={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text variant="headlineSmall" style={styles.greeting}>
            ¡Hola, {profile?.name || 'Usuario'}!
          </Text>
          <Text variant="bodyMedium" style={styles.date}>
            {formatDate(today, 'EEEE, d \'de\' MMMM')}
          </Text>
        </View>

        {summary && (
          <>
            <CalorieCounter
              consumed={summary.total_calories_consumed}
              burned={summary.total_calories_burned}
              goal={summary.daily_calorie_goal}
            />

            <MacroProgress
              protein={summary.total_protein}
              fat={summary.total_fat}
              carbs={summary.total_carbs}
              proteinGoal={profile?.daily_protein_goal || null}
              fatGoal={profile?.daily_fat_goal || null}
              carbsGoal={profile?.daily_carbs_goal || null}
            />
          </>
        )}

        <Card style={styles.actionsCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.actionsTitle}>
              Acciones Rápidas
            </Text>

            <View style={styles.actionsGrid}>
              <Button
                mode="contained"
                icon="silverware-fork-knife"
                onPress={() => router.push('/meals/add')}
                style={styles.actionButton}
                contentStyle={styles.actionButtonContent}
              >
                Registrar Comida
              </Button>

              <Button
                mode="contained"
                icon="dumbbell"
                onPress={() => router.push('/exercises/add')}
                style={[styles.actionButton, styles.exerciseButton]}
                contentStyle={styles.actionButtonContent}
              >
                Registrar Ejercicio
              </Button>
            </View>

            <View style={styles.actionsGrid}>
              <Button
                mode="outlined"
                icon="robot"
                onPress={() => router.push('/meals/add-ai')}
                style={styles.actionButton}
                contentStyle={styles.actionButtonContent}
              >
                Comida con IA
              </Button>

              <Button
                mode="outlined"
                icon="robot"
                onPress={() => router.push('/exercises/add-ai')}
                style={styles.actionButton}
                contentStyle={styles.actionButtonContent}
              >
                Ejercicio con IA
              </Button>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.quickStatsCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.quickStatsTitle}>
              Resumen del Día
            </Text>

            <View style={styles.quickStats}>
              <View style={styles.quickStat}>
                <MaterialCommunityIcons name="silverware-fork-knife" size={24} color="#4CAF50" />
                <Text variant="headlineMedium" style={styles.quickStatValue}>
                  {meals.length}
                </Text>
                <Text variant="bodySmall" style={styles.quickStatLabel}>
                  Comidas
                </Text>
              </View>

              <View style={styles.quickStat}>
                <MaterialCommunityIcons name="dumbbell" size={24} color="#66BB6A" />
                <Text variant="headlineMedium" style={styles.quickStatValue}>
                  {exercises.length}
                </Text>
                <Text variant="bodySmall" style={styles.quickStatLabel}>
                  Ejercicios
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => {
          // Quick action - could show a menu
          router.push('/meals/add');
        }}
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
    paddingBottom: 80,
  },
  header: {
    padding: 16,
    paddingTop: 8,
  },
  greeting: {
    fontWeight: '700',
    marginBottom: 4,
    color: '#2C2C2C',
    fontSize: 24,
  },
  date: {
    opacity: 0.6,
    textTransform: 'capitalize',
    color: '#666666',
    fontSize: 14,
  },
  actionsCard: {
    margin: 16,
    marginTop: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  actionsTitle: {
    marginBottom: 16,
    fontWeight: '600',
    color: '#2C2C2C',
    fontSize: 18,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
    elevation: 0,
  },
  exerciseButton: {
    backgroundColor: '#66BB6A',
  },
  actionButtonContent: {
    paddingVertical: 12,
    minHeight: 56,
  },
  quickStatsCard: {
    margin: 16,
    marginTop: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  quickStatsTitle: {
    marginBottom: 16,
    fontWeight: '600',
    color: '#2C2C2C',
    fontSize: 18,
  },
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickStat: {
    alignItems: 'center',
  },
  quickStatValue: {
    fontWeight: '700',
    marginTop: 8,
    color: '#2C2C2C',
    fontSize: 28,
  },
  quickStatLabel: {
    opacity: 0.6,
    marginTop: 4,
    color: '#666666',
    fontSize: 12,
  },
  fab: {
    position: 'absolute',
    margin: 20,
    right: 0,
    bottom: 0,
    backgroundColor: '#4CAF50',
    borderRadius: 28,
    elevation: 4,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  emptyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  welcomeCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  welcomeTitle: {
    marginBottom: 16,
    fontWeight: '700',
    color: '#2C2C2C',
    textAlign: 'center',
  },
  welcomeText: {
    marginBottom: 24,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
  },
  welcomeButton: {
    borderRadius: 12,
    paddingVertical: 4,
  },
});
