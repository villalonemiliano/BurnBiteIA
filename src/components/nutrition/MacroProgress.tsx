import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, ProgressBar } from 'react-native-paper';
import { formatMacro, formatPercentage } from '@/utils/format';

interface MacroProgressProps {
  protein: number;
  fat: number;
  carbs: number;
  proteinGoal?: number | null;
  fatGoal?: number | null;
  carbsGoal?: number | null;
}

export const MacroProgress: React.FC<MacroProgressProps> = ({
  protein,
  fat,
  carbs,
  proteinGoal,
  fatGoal,
  carbsGoal,
}) => {
  const renderMacro = (
    label: string,
    value: number,
    goal: number | null | undefined,
    color: string
  ) => {
    const percentage = goal ? (value / goal) * 100 : null;
    const progress = percentage ? Math.min(percentage / 100, 1) : 0;

    return (
      <View style={styles.macroItem}>
        <View style={styles.macroHeader}>
          <Text variant="bodyMedium" style={[styles.macroLabel, { color }]}>
            {label}
          </Text>
          <View style={styles.macroValues}>
            <Text variant="bodyMedium" style={styles.macroValue}>
              {formatMacro(value)}
            </Text>
            {goal && (
              <Text variant="bodySmall" style={styles.macroGoal}>
                / {formatMacro(goal)} ({formatPercentage(value, goal)})
              </Text>
            )}
          </View>
        </View>
        {goal && (
          <ProgressBar progress={progress} color={color} style={styles.progressBar} />
        )}
      </View>
    );
  };

  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleMedium" style={styles.title}>
          Macronutrientes
        </Text>

        {renderMacro('Proteínas', protein, proteinGoal, '#42A5F5')}
        {renderMacro('Grasas', fat, fatGoal, '#FFA726')}
        {renderMacro('Carbohidratos', carbs, carbsGoal, '#66BB6A')}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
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
  title: {
    marginBottom: 20,
    fontWeight: '700',
    fontSize: 18,
    color: '#2C2C2C',
  },
  macroItem: {
    marginBottom: 20,
  },
  macroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  macroLabel: {
    fontWeight: '600',
    fontSize: 15,
  },
  macroValues: {
    alignItems: 'flex-end',
  },
  macroValue: {
    fontWeight: '700',
    fontSize: 16,
    color: '#2C2C2C',
  },
  macroGoal: {
    opacity: 0.6,
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    backgroundColor: '#F5F5F0',
  },
});
