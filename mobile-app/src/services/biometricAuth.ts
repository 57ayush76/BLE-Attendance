import RNBiometrics from 'react-native-biometrics';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface BiometricState {
  isAvailable: boolean;
  biometryType: 'Fingerprint' | 'Face' | 'GenericBiometric' | null;
  isBiometricEnabled: boolean;
}

export interface BiometricAuthResult {
  success: boolean;
  error?: string;
}

const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';
const MAX_RETRY_ATTEMPTS = 3;
const BIOMETRIC_RETRY_KEY = 'biometric_retry_attempts';

class BiometricAuthService {
  private rnBiometrics: RNBiometrics;

  constructor() {
    this.rnBiometrics = new RNBiometrics({
      allowDeviceFallback: true,
    });
  }

  /**
   * Check if device supports biometric authentication
   */
  async checkBiometricAvailability(): Promise<BiometricState> {
    try {
      const biometricAvailable = await this.rnBiometrics.isSensorAvailable();
      const isBiometricEnabled = await this.isBiometricEnabled();

      return {
        isAvailable: biometricAvailable.available,
        biometryType: biometricAvailable.biometryType,
        isBiometricEnabled,
      };
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      return {
        isAvailable: false,
        biometryType: null,
        isBiometricEnabled: false,
      };
    }
  }

  /**
   * Enable biometric authentication for the app
   */
  async enableBiometric(): Promise<void> {
    try {
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, 'true');
    } catch (error) {
      console.error('Error enabling biometric:', error);
      throw error;
    }
  }

  /**
   * Disable biometric authentication for the app
   */
  async disableBiometric(): Promise<void> {
    try {
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, 'false');
      await AsyncStorage.removeItem(BIOMETRIC_RETRY_KEY);
    } catch (error) {
      console.error('Error disabling biometric:', error);
      throw error;
    }
  }

  /**
   * Check if biometric is enabled in app settings
   */
  async isBiometricEnabled(): Promise<boolean> {
    try {
      const enabled = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
      return enabled === 'true';
    } catch (error) {
      console.error('Error checking biometric status:', error);
      return false;
    }
  }

  /**
   * Authenticate user with biometric (fingerprint or face)
   * Returns success or fallback to pin/password if desired
   */
  async authenticateWithBiometric(): Promise<BiometricAuthResult> {
    try {
      const isBiometricEnabled = await this.isBiometricEnabled();
      if (!isBiometricEnabled) {
        return { success: false, error: 'Biometric authentication is not enabled' };
      }

      // Get current retry attempts
      const retriesStr = await AsyncStorage.getItem(BIOMETRIC_RETRY_KEY);
      const retries = parseInt(retriesStr || '0', 10);

      if (retries >= MAX_RETRY_ATTEMPTS) {
        await this.disableBiometric();
        return {
          success: false,
          error: `Max biometric attempts exceeded. Please use OTP to login.`,
        };
      }

      // Trigger biometric prompt
      const result = await this.rnBiometrics.simplePrompt({
        promptMessage: 'Unlock Attend',
        fallbackPromptMessage: 'Use passcode',
      });

      if (result.success) {
        // Reset retry attempts on success
        await AsyncStorage.removeItem(BIOMETRIC_RETRY_KEY);
        return { success: true };
      } else {
        // Increment retry attempts on failure
        const newRetries = retries + 1;
        await AsyncStorage.setItem(BIOMETRIC_RETRY_KEY, newRetries.toString());

        if (newRetries >= MAX_RETRY_ATTEMPTS) {
          return {
            success: false,
            error: `Biometric authentication failed ${newRetries} times. Please use OTP to login.`,
          };
        }

        return {
          success: false,
          error: `Biometric authentication failed. Attempt ${newRetries}/${MAX_RETRY_ATTEMPTS}`,
        };
      }
    } catch (error) {
      console.error('Error during biometric authentication:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown biometric error',
      };
    }
  }

  /**
   * Reset biometric retry counter (call after successful OTP login)
   */
  async resetRetryCounter(): Promise<void> {
    try {
      await AsyncStorage.removeItem(BIOMETRIC_RETRY_KEY);
    } catch (error) {
      console.error('Error resetting retry counter:', error);
    }
  }
}

// Export singleton instance
export const biometricAuthService = new BiometricAuthService();
