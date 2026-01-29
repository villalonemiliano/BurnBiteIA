import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, Card, Button, Divider } from 'react-native-paper';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const { user, profile, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="headlineSmall" style={styles.title}>
              Perfil
            </Text>
            <Divider style={styles.divider} />
            
            {profile && (
              <>
                <Text variant="bodyLarge" style={styles.label}>
                  Nombre
                </Text>
                <Text variant="bodyMedium" style={styles.value}>
                  {profile.name}
                </Text>

                <Text variant="bodyLarge" style={styles.label}>
                  Email
                </Text>
                <Text variant="bodyMedium" style={styles.value}>
                  {profile.email}
                </Text>

                <Text variant="bodyLarge" style={styles.label}>
                  Edad
                </Text>
                <Text variant="bodyMedium" style={styles.value}>
                  {profile.age} años
                </Text>

                <Text variant="bodyLarge" style={styles.label}>
                  Peso
                </Text>
                <Text variant="bodyMedium" style={styles.value}>
                  {profile.weight_kg} kg
                </Text>

                <Text variant="bodyLarge" style={styles.label}>
                  Estatura
                </Text>
                <Text variant="bodyMedium" style={styles.value}>
                  {profile.height_cm} cm
                </Text>
              </>
            )}

            <Divider style={styles.divider} />
            
            <Button
              mode="contained"
              onPress={() => {
                // TODO: Navigate to edit profile screen
              }}
              style={styles.button}
            >
              Editar Perfil
            </Button>

            <Button
              mode="outlined"
              onPress={handleSignOut}
              style={styles.button}
            >
              Cerrar Sesión
            </Button>
          </Card.Content>
        </Card>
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
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  divider: {
    marginVertical: 16,
  },
  label: {
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 4,
  },
  value: {
    opacity: 0.7,
    marginBottom: 8,
  },
  button: {
    marginTop: 16,
  },
});
