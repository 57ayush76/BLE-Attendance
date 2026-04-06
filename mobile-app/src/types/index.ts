export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  matricNumber: string;
  userType: 'student' | 'lecturer';
  createdAt: number;
}

export interface AttendanceSession {
  id: string;
  courseCode: string;
  courseName: string;
  createdBy: string; // lecturer user id
  createdAt: number;
  expiresAt: number;
  location?: string; // For identifying which ESP32 location
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  userId: string;
  markedAt: number;
  coinsEarned: number; // Should be 1 per attendance
}

export interface StudentAttendance {
  id: string;
  sessionId: string;
  userId: string;
  markedAt: number;
  courseName: string;
  courseCode: string;
}

export interface Coin {
  id: string;
  userId: string;
  amount: number;
  earnedAt: number;
  sessionId?: string; // Reference to which session earned this coin
  source: 'attendance' | 'bonus' | 'other';
}

export interface CoinRedemption {
  id: string;
  userId: string;
  coinsSpent: number;
  item: string;
  redeemedAt: number;
  status: 'pending' | 'completed' | 'failed';
}

export interface CanteenItem {
  id: string;
  name: string;
  description: string;
  cost: number; // in coins
  category: 'food' | 'beverage' | 'snack' | 'other';
  imageUrl?: string;
}

export interface BLEDeviceInfo {
  id: string;
  name: string;
  rssi: number;
  distance?: number; // calculated distance in meters
  isConnectable: boolean;
  location?: string; // classroom, library, etc.
}

export interface BLECharacteristicData {
  command: string;
  payload: Record<string, unknown>;
}
