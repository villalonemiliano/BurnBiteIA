import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleMedium" style={styles.message}>
          {message}
        </Text>
        {onRetry && (
          <Button mode="contained" onPress={onRetry} style={styles.button}>
            Reintentar
          </Button>
        )}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  message: {
    marginBottom: 16,
    color: '#b00020',
  },
  button: {
    marginTop: 8,
  },
});
