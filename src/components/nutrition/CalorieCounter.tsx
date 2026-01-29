import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, ProgressBar } from 'react-native-paper';
import { formatCalories, formatPercentage } from '@/utils/format';

interface CalorieCounterProps {
  consumed: number;
  burned: number;
  goal: number | null;
}

export const CalorieCounter: React.FC<CalorieCounterProps> = ({ consumed, burned, goal }) => {
  const balance = consumed - burned;
  const goalPercentage = goal ? (consumed / goal) * 100 : null;
  const progress = goalPercentage ? Math.min(goalPercentage / 100, 1) : 0;

  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleLarge" style={styles.title}>
          Resumen del Día
        </Text>

        <View style={styles.row}>
          <View style={styles.stat}>
            <Text variant="bodySmall" style={styles.label}>
              Consumidas
            </Text>
            <Text variant="headlineMedium" style={styles.value}>
              {formatCalories(consumed)}
            </Text>
          </View>

          <View style={styles.stat}>
            <Text variant="bodySmall" style={styles.label}>
              Quemadas
            </Text>
            <Text variant="headlineMedium" style={[styles.value, styles.burned]}>
              {formatCalories(burned)}
            </Text>
          </View>
        </View>

        <View style={styles.balanceContainer}>
          <Text variant="titleMedium" style={[styles.balance, balance >= 0 ? styles.positive : styles.negative]}>
            Balance: {formatCalories(Math.abs(balance))} {balance >= 0 ? '↑' : '↓'}
          </Text>
        </View>

        {goal && (
          <View style={styles.goalContainer}>
            <View style={styles.goalHeader}>
              <Text variant="bodyMedium">Meta diaria: {formatCalories(goal)}</Text>
              <Text variant="bodyMedium" style={styles.percentage}>
                {formatPercentage(consumed, goal)}
              </Text>
            </View>
            <ProgressBar progress={progress} color="#4CAF50" style={styles.progressBar} />
          </View>
        )}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 16,
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  title: {
    marginBottom: 20,
    fontWeight: '700',
    fontSize: 20,
    color: '#2C2C2C',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  stat: {
    alignItems: 'center',
  },
  label: {
    opacity: 0.6,
    marginBottom: 8,
    fontSize: 13,
    color: '#666666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontWeight: '700',
    fontSize: 32,
    color: '#2C2C2C',
  },
  burned: {
    color: '#66BB6A',
  },
  balanceContainer: {
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  balance: {
    fontWeight: '700',
    fontSize: 18,
  },
  positive: {
    color: '#4CAF50',
  },
  negative: {
    color: '#FF6B6B',
  },
  goalContainer: {
    marginTop: 8,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  percentage: {
    fontWeight: 'bold',
  },
  progressBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E8F5E9',
  },
});
