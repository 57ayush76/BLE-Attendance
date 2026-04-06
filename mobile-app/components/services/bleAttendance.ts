import { BleManager, Device } from 'react-native-ble-plx';
import { BLEDeviceInfo } from '../types';

// RSSI to distance calculation constants
// Typical TX power for BLE devices at 1 meter is -41 dBm
const TX_POWER_AT_1M = -41;
// Path loss exponent (typically 2.0 for free space, up to 4.0 for obstacles)
const PATH_LOSS_EXPONENT = 2.5;

// Distance thresholds in meters
const DISTANCE_THRESHOLD_NEAR = 1.0; // <= 1m for attendance
const DISTANCE_THRESHOLD_MEDIUM = 5.0; // 1-5m for medium animation
const DISTANCE_THRESHOLD_FAR = 10.0; // > 5m for idle state

// Anti-spam: prevent marking attendance twice within this time window (30 seconds)
const DUPLICATE_PREVENTION_WINDOW_MS = 30000;

interface AttendanceMarkEntry {
  sessionId: string;
  timestamp: number;
}

class BLEAttendanceService {
  private lastAttendanceMarks: Map<string, AttendanceMarkEntry> = new Map();
  private bleManager: BleManager;

  constructor(bleManager: BleManager) {
    this.bleManager = bleManager;
  }

  /**
   * Convert RSSI (Received Signal Strength Indicator) to approximate distance in meters
   * Uses the path loss model: distance = 10^((TxPower - RSSI) / (10 * N))
   * where N is the path loss exponent
   */
  rssiToDistance(rssi: number): number {
    const distance = Math.pow(
      10,
      (TX_POWER_AT_1M - rssi) / (10 * PATH_LOSS_EXPONENT)
    );
    return Math.max(0.1, distance); // Ensure minimum 0.1m
  }

  /**
   * Get distance category for UI/animation purposes
   */
  getDistanceCategory(distance: number): 'far' | 'medium' | 'near' {
    if (distance <= DISTANCE_THRESHOLD_NEAR) {
      return 'near'; // Ready to mark attendance
    } else if (distance <= DISTANCE_THRESHOLD_MEDIUM) {
      return 'medium'; // Getting closer
    } else {
      return 'far'; // Too far
    }
  }

  /**
   * Check if distance is within acceptable range for attendance marking
   */
  isWithinAttendanceRange(distance: number): boolean {
    return distance <= DISTANCE_THRESHOLD_NEAR;
  }

  /**
   * Check if this attendance mark is a duplicate (within 30 second window)
   * Returns true if duplicate, false if allowed to mark
   */
  isDuplicateAttendanceMark(userId: string, sessionId: string): boolean {
    const key = `${userId}_${sessionId}`;
    const lastMark = this.lastAttendanceMarks.get(key);

    if (!lastMark) {
      // No previous mark, allow it
      return false;
    }

    const timeSinceLastMark = Date.now() - lastMark.timestamp;
    return timeSinceLastMark < DUPLICATE_PREVENTION_WINDOW_MS;
  }

  /**
   * Record an attendance mark to prevent duplicates
   */
  recordAttendanceMark(userId: string, sessionId: string): void {
    const key = `${userId}_${sessionId}`;
    this.lastAttendanceMarks.set(key, {
      sessionId,
      timestamp: Date.now(),
    });

    // Cleanup old entries after window expires
    setTimeout(() => {
      this.lastAttendanceMarks.delete(key);
    }, DUPLICATE_PREVENTION_WINDOW_MS);
  }

  /**
   * Parse a scanned BLE device into our BLEDeviceInfo interface
   */
  parseScannedDevice(device: Device, location?: string): BLEDeviceInfo {
    const distance = device.rssi ? this.rssiToDistance(device.rssi) : undefined;

    return {
      id: device.id,
      name: device.name || 'Unknown Device',
      rssi: device.rssi || 0,
      distance,
      isConnectable: device.connectable ?? true,
      location,
    };
  }

  /**
   * Filter scan results to only show BLE devices within attendance range
   */
  filterDevicesInRange(devices: BLEDeviceInfo[]): BLEDeviceInfo[] {
    return devices.filter(device => this.isWithinAttendanceRange(device.distance || Infinity));
  }

  /**
   * Calculate signal strength percentage for UI display (0-100%)
   * RSSI ranges typically from -30 (very strong) to -100 (very weak)
   */
  getRSSIStrengthPercentage(rssi: number): number {
    // Normalize RSSI to 0-100%
    // Strong signal: -30 dBm -> 100%
    // Weak signal: -100 dBm -> 0%
    const percentage = ((rssi + 100) / 70) * 100;
    return Math.max(0, Math.min(100, percentage));
  }

  /**
   * Get user-friendly distance display string
   */
  getDistanceDisplay(distance: number): string {
    if (distance < 0.5) {
      return '< 0.5m';
    } else if (distance < 1) {
      return `${distance.toFixed(1)}m`;
    } else if (distance < 5) {
      return `${distance.toFixed(1)}m`;
    } else {
      return `${Math.round(distance)}m`;
    }
  }

  /**
   * Get distance status message for UI
   */
  getDistanceStatus(distance: number): { message: string; color: string } {
    if (distance <= DISTANCE_THRESHOLD_NEAR) {
      return {
        message: '✓ Ready to mark attendance',
        color: '#4caf50', // Green
      };
    } else if (distance <= DISTANCE_THRESHOLD_MEDIUM) {
      return {
        message: '◐ Getting closer...',
        color: '#ff9800', // Orange
      };
    } else {
      return {
        message: '✗ Too far away',
        color: '#f44336', // Red
      };
    }
  }

  /**
   * Clear all recorded attendance marks (useful for testing or logout)
   */
  clearAttendanceMarks(): void {
    this.lastAttendanceMarks.clear();
  }
}

export default BLEAttendanceService;
export { DISTANCE_THRESHOLD_NEAR, DISTANCE_THRESHOLD_MEDIUM, DISTANCE_THRESHOLD_FAR };
