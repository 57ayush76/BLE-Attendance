# ESP32 Attendance System - Build Instructions

## Overview

This folder contains two firmware variants for the Attend system:
- **Classroom.cpp** — For lecture halls (device name: ESP32-Classroom)
- **Library.cpp** — For library spaces (device name: ESP32-Library)

Both variants share identical functionality but are pre-configured for different locations.

---

## Prerequisites

1. **PlatformIO** installed (VS Code extension or CLI)
2. **ESP32 development board** with USB cable
3. **Arduino framework** and **NimBLE** libraries

---

## Setup

### 1. Install Dependencies

In the `esp32/` directory, make sure `platformio.ini` includes:

```ini
[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
lib_deps =
    h2zero/NimBLE-Arduino
    bblanchon/ArduinoJson
```

### 2. Build Process

#### Option A: Build for Classroom

```bash
# Copy classroom firmware to src/
cp firmware/classroom.cpp src/main.cpp

# Build
pio run

# Upload to ESP32
pio run -t upload
```

#### Option B: Build for Library

```bash
# Copy library firmware to src/
cp firmware/library.cpp src/main.cpp

# Build
pio run

# Upload to ESP32
pio run -t upload
```

### 3. Verify Upload

After flashing, open the Serial Monitor:

```bash
pio device monitor --baud 115200
```

Expected output for Classroom:
```
========================================
Starting BLE Attendance System - CLASSROOM
Location: Classroom
Device: ESP32-Classroom
========================================

NimBLE initialized with device name: ESP32-Classroom
...
BLE Attendance System (CLASSROOM) is ready!
========================================
```

Expected output for Library:
```
========================================
Starting BLE Attendance System - LIBRARY
Location: Library
Device: ESP32-Library
========================================

NimBLE initialized with device name: ESP32-Library
...
BLE Attendance System (LIBRARY) is ready!
========================================
```

---

## Flashing Multiple ESP32 Boards

To have both a Classroom and Library device:

1. **Flash first ESP32 with Classroom firmware**:
   - Connect ESP32 #1 via USB
   - Follow "Build for Classroom" above
   - Disconnect

2. **Flash second ESP32 with Library firmware**:
   - Connect ESP32 #2 via USB
   - Follow "Build for Library" above
   - Disconnect

Now you have:
- **ESP32-Classroom** — Running in lecture hall entrance
- **ESP32-Library** — Running in library study room

---

## Customization

If you need to add more locations (e.g., Cafeteria, Lab) in the future:

1. Create a new file:
   ```cpp
   // firmware/cafeteria.cpp
   #define DEVICE_NAME "ESP32-Cafeteria"
   #define LOCATION_NAME "Cafeteria"
   // ... rest of code
   ```

2. Build and flash following the steps above

---

## Key Differences Between Variants

| Aspect | Classroom | Library |
|--------|-----------|---------|
| Device Name | ESP32-Classroom | ESP32-Library |
| Location Label | Classroom | Library |
| Serial Log Prefix | [CLASSROOM] | [LIBRARY] |
| Use Case | Lecture halls | Study spaces |

The location information is included in all BLE responses, allowing the mobile app to identify which ESP32 device was used for attendance.

---

## BLE Characteristics (Same for Both Variants)

All variants expose the same service UUID and characteristics:

- **Service UUID**: `4fafc201-1fb5-459e-8fcc-c5c9c331914b`

**Characteristics**:
1. `beb5483e-36e1-4688-b7f5-ea07361b26a8` — Create Attendance (WRITE)
2. `beb5483e-36e1-4688-b7f5-ea07361b26a9` — Mark Attendance (WRITE)
3. `beb5483e-36e1-4688-b7f5-ea07361b26aa` — Retrieve Attendances (READ)
4. `beb5483f-36e1-4688-b7f5-ea07361b26ab` — Retrieve Sessions (READ)

---

## Troubleshooting

### Device doesn't appear in app scan
- Verify ESP32 is powered on
- Check serial monitor for startup messages
- Ensure correct device name matches app expectations

### Connection drops after scan
- May be normal (BLE range limit) - ensure phone is within 1m for attendance
- Check for Bluetooth interference (WiFi, microwave, etc.)

### Multiple devices creating sessions
- Ensure only one lecturer is creating sessions at a time
- Max 5 concurrent sessions per device

---

## Testing Without Real Hardware

For development, the mobile app can mock the ESP32 responses:

1. Use test mode in `StudentAttendanceScreen.tsx`
2. Simulated RSSI values for distance testing
3. Mock BLE device responses

See [mobile-app/README.md](../mobile-app/README.md) for testing details.
