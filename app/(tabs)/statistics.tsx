import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, View, Dimensions, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Card, SegmentedButtons } from 'react-native-paper';
import { useFocusEffect } from 'expo-router';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useDailySummaries } from '@/hooks/useStatistics';
import { useAuth } from '@/context/AuthContext';
import { Loading } from '@/components/common/Loading';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { formatDate } from '@/utils/date';
import { formatCalories, formatMacro } from '@/utils/format';

const screenWidth = Dimensions.get('window').width;

type DateFilter = 'week' | 'month';

export default function StatisticsScreen() {
  const { profile } = useAuth();
  const [filter, setFilter] = useState<DateFilter>('week');
  
  const endDate = new Date();
  const startDate = new Date();
  
  if (filter === 'week') {
    startDate.setDate(endDate.getDate() - 7);
  } else {
    startDate.setMonth(endDate.getMonth() - 1);
  }

  const { summaries, loading, error, refetch } = useDailySummaries(startDate, endDate);

  // Refresh data when screen comes into focus (e.g., after adding meal/exercise)
  // Only refresh if not already loading to avoid unnecessary updates
  useFocusEffect(
    React.useCallback(() => {
      if (!loading) {
        refetch();
      }
    }, [refetch, loading])
  );

  // Also refresh when filter changes
  useEffect(() => {
    if (!loading) {
      refetch();
    }
  }, [filter]);

  const handleRefresh = async () => {
    await refetch();
  };

  if (loading && summaries.length === 0) {
    return <Loading />;
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <ErrorMessage message={error.message} onRetry={handleRefresh} />
      </SafeAreaView>
    );
  }

  // Preparar datos para gráficos - filtrar días sin datos si hay muchos días vacíos
  const sortedSummaries = [...summaries]
    .filter(s => s.meals_count > 0 || s.exercises_count > 0)
    .sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

  // Gráfico de Calorías (Línea)
  const calorieLabels = sortedSummaries.map(s => {
    const date = new Date(s.date);
    return `${date.getDate()}/${date.getMonth() + 1}`;
  });
  const calorieConsumed = sortedSummaries.map(s => Number(s.total_calories_consumed));
  const calorieBurned = sortedSummaries.map(s => Number(s.total_calories_burned));
  const calorieGoal = sortedSummaries.map(() => profile?.daily_calorie_goal || 0);

  // Gráfico de Balance Calórico (Barras)
  const calorieBalance = sortedSummaries.map(s => 
    Number(s.total_calories_consumed) - Number(s.total_calories_burned)
  );

  // Gráfico de Macronutrientes (Pie Chart) - Promedio del período
  const avgProtein = summaries.reduce((sum, s) => sum + Number(s.total_protein), 0) / Math.max(summaries.length, 1);
  const avgFat = summaries.reduce((sum, s) => sum + Number(s.total_fat), 0) / Math.max(summaries.length, 1);
  const avgCarbs = summaries.reduce((sum, s) => sum + Number(s.total_carbs), 0) / Math.max(summaries.length, 1);

  const macroData = [
    {
      name: 'Proteínas',
      population: avgProtein,
      color: '#42A5F5',
      legendFontColor: '#2C2C2C',
      legendFontSize: 12,
    },
    {
      name: 'Grasas',
      population: avgFat,
      color: '#FFA726',
      legendFontColor: '#2C2C2C',
      legendFontSize: 12,
    },
    {
      name: 'Carbohidratos',
      population: avgCarbs,
      color: '#66BB6A',
      legendFontColor: '#2C2C2C',
      legendFontSize: 12,
    },
  ];

  const chartConfig = {
    backgroundColor: '#FFFFFF',
    backgroundGradientFrom: '#FFFFFF',
    backgroundGradientTo: '#FFFFFF',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(44, 44, 44, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#4CAF50',
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: '#E0E0E0',
      strokeWidth: 1,
    },
  };

  const hasData = sortedSummaries.length > 0;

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
      >
        <View style={styles.header}>
          <Text variant="headlineSmall" style={styles.title}>
            Estadísticas
          </Text>
          <SegmentedButtons
            value={filter}
            onValueChange={(value) => setFilter(value as DateFilter)}
            buttons={[
              { value: 'week', label: '7 días' },
              { value: 'month', label: '30 días' },
            ]}
            style={styles.filter}
          />
        </View>

        {!hasData ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text variant="bodyLarge" style={styles.emptyText}>
                No hay datos para mostrar
              </Text>
              <Text variant="bodyMedium" style={styles.emptySubtext}>
                Agrega comidas y ejercicios para ver tus estadísticas
              </Text>
            </Card.Content>
          </Card>
        ) : (
          <>
            {/* Gráfico de Calorías Consumidas vs Quemadas */}
            <Card style={styles.chartCard}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.chartTitle}>
                  Calorías Consumidas vs Quemadas
                </Text>
                <LineChart
                  data={{
                    labels: calorieLabels,
                    datasets: [
                      {
                        data: calorieConsumed,
                        color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
                        strokeWidth: 2,
                      },
                      {
                        data: calorieBurned,
                        color: (opacity = 1) => `rgba(102, 187, 106, ${opacity})`,
                        strokeWidth: 2,
                      },
                      {
                        data: calorieGoal,
                        color: (opacity = 0.3) => `rgba(255, 152, 0, ${opacity})`,
                        strokeWidth: 1,
                      },
                    ],
                    legend: ['Consumidas', 'Quemadas', 'Meta'],
                  }}
                  width={screenWidth - 64}
                  height={220}
                  chartConfig={chartConfig}
                  bezier
                  style={styles.chart}
                  withInnerLines={true}
                  withOuterLines={false}
                  withVerticalLabels={true}
                  withHorizontalLabels={true}
                  segments={4}
                />
              </Card.Content>
            </Card>

            {/* Gráfico de Balance Calórico */}
            <Card style={styles.chartCard}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.chartTitle}>
                  Balance Calórico Diario
                </Text>
                <BarChart
                  data={{
                    labels: calorieLabels,
                    datasets: [
                      {
                        data: calorieBalance,
                      },
                    ],
                  }}
                  width={screenWidth - 64}
                  height={220}
                  chartConfig={{
                    ...chartConfig,
                    color: (opacity = 1, index?: number) => {
                      if (index === undefined || index < 0 || index >= calorieBalance.length) {
                        return `rgba(76, 175, 80, ${opacity})`;
                      }
                      const value = calorieBalance[index] || 0;
                      if (value > 0) {
                        return `rgba(76, 175, 80, ${opacity})`; // Verde para positivo
                      } else {
                        return `rgba(255, 107, 107, ${opacity})`; // Rojo para negativo
                      }
                    },
                  }}
                  style={styles.chart}
                  yAxisLabel=""
                  yAxisSuffix=" kcal"
                  showValuesOnTopOfBars
                  fromZero
                />
              </Card.Content>
            </Card>

            {/* Gráfico de Macronutrientes */}
            {avgProtein > 0 || avgFat > 0 || avgCarbs > 0 ? (
              <Card style={styles.chartCard}>
                <Card.Content>
                  <Text variant="titleMedium" style={styles.chartTitle}>
                    Promedio de Macronutrientes
                  </Text>
                  <View style={styles.macroInfo}>
                    <Text variant="bodySmall" style={styles.macroText}>
                      Proteínas: {formatMacro(avgProtein)}g
                    </Text>
                    <Text variant="bodySmall" style={styles.macroText}>
                      Grasas: {formatMacro(avgFat)}g
                    </Text>
                    <Text variant="bodySmall" style={styles.macroText}>
                      Carbohidratos: {formatMacro(avgCarbs)}g
                    </Text>
                  </View>
                  <PieChart
                    data={macroData}
                    width={screenWidth - 64}
                    height={220}
                    chartConfig={chartConfig}
                    accessor="population"
                    backgroundColor="transparent"
                    paddingLeft="15"
                    style={styles.chart}
                    absolute
                  />
                </Card.Content>
              </Card>
            ) : null}

            {/* Resumen de Estadísticas */}
            <Card style={styles.summaryCard}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.summaryTitle}>
                  Resumen del Período
                </Text>
                <View style={styles.summaryRow}>
                  <View style={styles.summaryItem}>
                    <Text variant="headlineMedium" style={styles.summaryValue}>
                      {formatCalories(
                        summaries.reduce((sum, s) => sum + Number(s.total_calories_consumed), 0)
                      )}
                    </Text>
                    <Text variant="bodySmall" style={styles.summaryLabel}>
                      Calorías Consumidas
                    </Text>
                  </View>
                  <View style={styles.summaryItem}>
                    <Text variant="headlineMedium" style={styles.summaryValue}>
                      {formatCalories(
                        summaries.reduce((sum, s) => sum + Number(s.total_calories_burned), 0)
                      )}
                    </Text>
                    <Text variant="bodySmall" style={styles.summaryLabel}>
                      Calorías Quemadas
                    </Text>
                  </View>
                </View>
                <View style={styles.summaryRow}>
                  <View style={styles.summaryItem}>
                    <Text variant="headlineMedium" style={styles.summaryValue}>
                      {summaries.reduce((sum, s) => sum + s.meals_count, 0)}
                    </Text>
                    <Text variant="bodySmall" style={styles.summaryLabel}>
                      Comidas Registradas
                    </Text>
                  </View>
                  <View style={styles.summaryItem}>
                    <Text variant="headlineMedium" style={styles.summaryValue}>
                      {summaries.reduce((sum, s) => sum + s.exercises_count, 0)}
                    </Text>
                    <Text variant="bodySmall" style={styles.summaryLabel}>
                      Ejercicios Registrados
                    </Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          </>
        )}
      </ScrollView>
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
    paddingBottom: 20,
  },
  header: {
    padding: 16,
    paddingBottom: 8,
  },
  title: {
    fontWeight: '700',
    color: '#2C2C2C',
    fontSize: 24,
    marginBottom: 16,
  },
  filter: {
    marginTop: 8,
  },
  chartCard: {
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
  chartTitle: {
    fontWeight: '600',
    color: '#2C2C2C',
    fontSize: 18,
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  macroInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  macroText: {
    color: '#666666',
    fontSize: 12,
  },
  summaryCard: {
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
  summaryTitle: {
    fontWeight: '600',
    color: '#2C2C2C',
    fontSize: 18,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryValue: {
    fontWeight: '700',
    color: '#2C2C2C',
    fontSize: 24,
    marginBottom: 4,
  },
  summaryLabel: {
    color: '#666666',
    fontSize: 12,
    textAlign: 'center',
  },
  emptyCard: {
    margin: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    elevation: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: '#2C2C2C',
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: 'center',
    color: '#666666',
    opacity: 0.7,
  },
});
