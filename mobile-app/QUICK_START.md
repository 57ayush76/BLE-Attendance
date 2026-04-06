# Attend App - Quick Start Guide

## 🚀 Getting Started

All core features have been implemented. Follow these steps to complete the setup and start testing.

---

## Step 1: Add Visual Assets

### Mario Sprite
Place your Mario sprite image here:
```
mobile-app/src/assets/sprites/mario.png
```
- Size: 120x120 pixels (or smaller, will scale)
- Format: Transparent PNG
- The app currently shows a placeholder 🍄 emoji until you add this

### Knock Sound
Place the sound effect here:
```
mobile-app/src/assets/sounds/knock.mp3
```
- Format: MP3 or WAV
- Duration: 0.5-1 second
- This plays when Mario knocks the question block

---

## Step 2: Set Up Biometric Authentication

### What's Already Done
✅ Biometric service created with fingerprint + face support  
✅ AppLauncher screen ready to prompt on app launch  
✅ 3-attempt retry limit with OTP fallback  
✅ Preferences stored in AsyncStorage  

### What You Need to Do
1. **Connect physical Android/iOS device** (biometrics won't work on emulator)
2. **Enable biometric on your phone** (fingerprint or face recognition)
3. **Build and run the app** on your device
4. **Approve biometric permission** when prompted

---

## Step 3: Test Distance-Based BLE

### Prerequisites
- Two ESP32 boards (optional - can test with one)
- A Bluetooth Low Energy compatible phone (Android 5+, iOS 11+)
- The Attend app installed on phone

### Setup ESP32

**For Classroom (Lecture Hall):**
```bash
cd esp32/
cp firmware/classroom.cpp src/main.cpp
pio run -t upload
# Monitor output:
pio device monitor --baud 115200
# Expected: "ESP32-Classroom is ready!"
```

**For Library (Study Space):**  
```bash
cd esp32/
cp firmware/library.cpp src/main.cpp
pio run -t upload
# Monitor output:
pio device monitor --baud 115200
# Expected: "ESP32-Library is ready!"
```

### Distance Testing
With the ESP32 running:

1. Open the Attend app on your phone
2. Go to StudentAttendanceScreen
3. Watch the distance indicator as you move toward/away from ESP32
4. When distance ≤ 1 meter:
   - ✓ Status should show "Ready to mark attendance"
   - ✓ Mario animation should trigger
   - ✓ Knock sound should play (if sound file added)
   - ✓ +1 coin should be awarded

### Expected Distance States
- **FAR (>5m)** — Red indicator, Mario idle
- **MEDIUM (1-5m)** — Orange indicator, Mario approaching
- **NEAR (≤1m)** — Green indicator, Mario knocks, sound plays, coin awarded

---

## Step 4: Test Coin System

### Verify Coins Work
1. Mark attendance by getting ≤ 1m from ESP32
2. Check header in StudentAttendanceScreen
3. Should see: `💰 X Coins` where X increases
4. Coins persist after app restart

### Test UI
- Coin balance displays in header ✓
- "+1 Coin" toast notification shows ✓
- Transactions logged with timestamps ✓
- Multiple users tracked separately ✓

---

## Step 5: Create Coins Shop Screen (Optional)

To add a coin redemption interface:

Create `mobile-app/src/screens/CoinShopScreen.tsx`:

```typescript
import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Card, List, Button, Dialog, Portal, Text } from 'react-native-paper';
import { coinManager } from '../services/coinManager';
import Toast from 'react-native-toast-message';

export default function CoinShopScreen({ userId }: { userId: string }) {
  const [balance, setBalance] = useState(coinManager.getUserCoins(userId));
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDialog, setShowDialog] = useState(false);

  const items = coinManager.getCanteenItems();

  const handleRedeem = (item) => {
    if (balance >= item.cost) {
      const result = coinManager.redeemCoins(userId, item.cost, item.id, item.name);
      if (result.success) {
        setBalance(balance - item.cost);
        Toast.show({ type: 'success', text1: result.message });
      } else {
        Toast.show({ type: 'error', text1: result.message });
      }
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.balanceCard}>
        <Card.Content>
          <Text style={styles.balanceText}>💰 {balance} Coins</Text>
        </Card.Content>
      </Card>

      <ScrollView>
        {items.map((item) => (
          <List.Item
            key={item.id}
            title={item.name}
            description={`${item.cost} coins`}
            left={() => <Text style={styles.icon}>🍕</Text>}
            right={() => (
              <Button
                disabled={balance < item.cost}
                onPress={() => handleRedeem(item)}
              >
                Redeem
              </Button>
            )}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  balanceCard: { marginBottom: 16 },
  balanceText: { fontSize: 24, fontWeight: 'bold' },
  icon: { fontSize: 20 },
});
```

---

## Step 6: Complete App Integration

### Update App.tsx

Make AppLauncher the entry point:

```typescript
import React, { useState } from 'react';
import AppLauncher from './src/screens/AppLauncher';
import Login from './components/Login';
import HomeScreen from './components/HomeScreen'; // or your home

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  
  if (!isUnlocked) {
    return (
      <AppLauncher
        onBiometricSuccess={() => setIsUnlocked(true)}
        onBiometricFailure={() => {
          // Redirect to OTP login
          setIsUnlocked(false);
        }}
      />
    );
  }

  return <HomeScreen />;
}
```

### Update StudentAttendanceScreen

Import the new services:

```typescript
import BLEAttendanceService from '../services/bleAttendance';
import { marioAnimationService } from '../services/marioAnimation';
import { coinManager } from '../services/coinManager';
import MarioKnockBlock from '../components/MarioKnockBlock';

// In your component:
const bleAttendanceService = new BLEAttendanceService(bleManager);

// When handling BLE scan:
onDeviceFound = (device) => {
  const parsed = bleAttendanceService.parseScannedDevice(device);
  setDistance(parsed.distance);
  
  // Check if ready
  if (bleAttendanceService.isWithinAttendanceRange(parsed.distance)) {
    if (!bleAttendanceService.isDuplicateAttendanceMark(userId, sessionId)) {
      // Mark attendance
      handleAttendanceClick();
      // Award coin
      coinManager.awardCoin(userId, sessionId);
      bleAttendanceService.recordAttendanceMark(userId, sessionId);
    }
  }
};

// In JSX:
<MarioKnockBlock
  distance={distance}
  onKnock={() => playKnockSound()}
  distanceDisplay={bleAttendanceService.getDistanceDisplay(distance)}
/>
```

---

## Testing Checklist

### Phase 1: Biometric
- [ ] App launches with AppLauncher screen
- [ ] Biometric prompt appears on physical device
- [ ] Successful unlock leads to app
- [ ] Failed biometric shows retry message
- [ ] After 3 failures, OTP login works

### Phase 2: Distance
- [ ] StudentAttendanceScreen shows live distance
- [ ] Distance ≤ 1m enables attendance button
- [ ] Distance > 1m disables button
- [ ] Status color changes (red → orange → green)
- [ ] Mario animation plays when near

### Phase 3: Coins
- [ ] Coin balance shows in header
- [ ] Attendance marking awards 1 coin
- [ ] Coins persist after restart
- [ ] Coin history logged correctly

### Phase 4: Mario UI
- [ ] Mario sprite displays (or emoji placeholder)
- [ ] Mario knocks question block at 1m
- [ ] Block shakes on approach
- [ ] Knock sound plays
- [ ] Distance bar updates smoothly

### Phase 5: ESP32
- [ ] Classroom firmware flashes & broadcasts
- [ ] Library firmware flashes & broadcasts
- [ ] App discovers both devices via BLE scan
- [ ] Device names appear correctly in app

### Phase 6: End-to-End
- [ ] Unlock app with biometric ✓
- [ ] App finds ESP32 ✓
- [ ] Get within 1m ✓
- [ ] Mario knocks + sound plays ✓
- [ ] Coin awarded ✓
- [ ] Attendance recorded ✓

---

## Troubleshooting

### Biometric not working
- Ensure testing on physical device (not emulator)
- Verify biometric enabled in phone settings
- Check Android 6+ or iOS 11+
- Grant biometric permission when prompted

### ESP32 not found
- Verify USB cable connected
- Check serial monitor: `pio device monitor`
- Ensure NimBLE library installed: `pio lib install`
- Compare device names in app vs. firmware

### Distance always showing "FAR"
- Check RSSI values in serial monitor
- Verify BLE permissions granted on phone
- Try moving phone closer to ESP32
- Check Bluetooth not in low-energy mode

### Sound not playing
- Verify MP3 file in `src/assets/sounds/knock.mp3`
- Check audio permissions granted
- Ensure volume not muted on device
- Test with native Android/iOS audio first

### App crashes on startup
- Check all imports in App.tsx are correct
- Verify AsyncStorage initialized
- Check TypeScript compilation: `npm run lint`
- Clear React Native cache: `npx react-native start --reset-cache`

---

## Next: Advanced Features (Future)

After testing, you can add:

1. **Backend Sync** — Send attendance to auth-server
2. **Leaderboard** — Show top earners
3. **Admin Dashboard** — Lecturer analytics
4. **Push Notifications** — Attendance confirmations
5. **Canteen Integration** — Real coin redemption API
6. **Advanced Rewards** — Multipliers, bonuses, achievements

---

## Support

Refer to:
- [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) — Full technical details
- [esp32/BUILD_INSTRUCTIONS.md](../esp32/BUILD_INSTRUCTIONS.md) — ESP32 flashing guide
- Individual service files for API documentation

**Good luck! 🚀**
