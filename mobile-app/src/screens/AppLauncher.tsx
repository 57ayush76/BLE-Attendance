import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Button, Card, Paragraph, Text } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { biometricAuthService, BiometricState } from '../services/biometricAuth';
import { User } from '../types';

interface AppLauncherProps {
  onBiometricSuccess: () => void;
  onBiometricFailure: () => void;
}

const AppLauncher: React.FC<AppLauncherProps> = ({ onBiometricSuccess, onBiometricFailure }) => {
  const [biometricState, setBiometricState] = useState<BiometricState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
  const [biometricError, setBiometricError] = useState<string | null>(null);

  useEffect(() => {
    initializeBiometric();
  }, []);

  const initializeBiometric = async () => {
    try {
      // Check if user is logged in
      const userJson = await AsyncStorage.getItem('user');
      if (!userJson) {
        // No logged-in user, proceed to login flow
        onBiometricFailure();
        return;
      }

      const user = JSON.parse(userJson) as User;
      setLoggedInUser(user);

      // Check biometric availability
      const state = await biometricAuthService.checkBiometricAvailability();
      setBiometricState(state);

      if (!state.isBiometricEnabled || !state.isAvailable) {
        // Biometric not enabled or available, go to login
        onBiometricFailure();
        return;
      }

      // Trigger biometric authentication
      setIsLoading(true);
      const result = await biometricAuthService.authenticateWithBiometric();

      if (result.success) {
        Toast.show({
          type: 'success',
          text1: 'Welcome back!',
          text2: `Unlocked with ${state.biometryType}`,
        });
        setIsLoading(false);
        onBiometricSuccess();
      } else {
        setBiometricError(result.error || 'Biometric authentication failed');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error during app launcher initialization:', error);
      setBiometricError('An error occurred during biometric authentication');
      setIsLoading(false);
    }
  };

  const handleRetry = async () => {
    setBiometricError(null);
    setIsLoading(true);
    const result = await biometricAuthService.authenticateWithBiometric();

    if (result.success) {
      Toast.show({
        type: 'success',
        text1: 'Welcome back!',
        text2: `Unlocked with ${biometricState?.biometryType}`,
      });
      setIsLoading(false);
      onBiometricSuccess();
    } else {
      setBiometricError(result.error);
      setIsLoading(false);
    }
  };

  const handleUseOTP = async () => {
    // Reset retry counter and go to OTP login
    await biometricAuthService.resetRetryCounter();
    onBiometricFailure();
  };

  if (isLoading && !biometricError) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6200ee" />
        <Text style={styles.loadingText}>Unlocking Attend...</Text>
      </View>
    );
  }

  if (biometricError) {
    return (
      <View style={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.title}>Biometric Authentication</Text>
            <Paragraph style={styles.errorText}>{biometricError}</Paragraph>

            {loggedInUser && (
              <Paragraph style={styles.userInfo}>
                User: {loggedInUser.email}
              </Paragraph>
            )}

            <View style={styles.buttonContainer}>
              <Button
                mode="contained"
                onPress={handleRetry}
                style={styles.button}
              >
                Try Again
              </Button>
              <Button
                mode="outlined"
                onPress={handleUseOTP}
                style={styles.button}
              >
                Use OTP Instead
              </Button>
            </View>
          </Card.Content>
        </Card>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#6200ee" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  card: {
    width: '100%',
    borderRadius: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 14,
    color: '#d32f2f',
    marginBottom: 8,
  },
  userInfo: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    marginBottom: 16,
  },
  buttonContainer: {
    gap: 12,
    marginTop: 16,
  },
  button: {
    borderRadius: 8,
  },
});

export default AppLauncher;
