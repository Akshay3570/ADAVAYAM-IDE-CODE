# Board Connection Detection and Matching System

This document outlines the implementation details and architecture of the board auto-detection and connection status system introduced in the Advayam IDE.

## 1. Problem Statement
Previously, the Board Manager view's connection status was bound to checking if the configured port (`advayam.port`) matched an active COM/tty port. If the port was unconfigured (e.g. when opening a new project) or changed after unplugging/replugging, the Board Manager showed the status as **Disconnected** even if the board was connected to the computer. 

## 2. Implemented Architecture
To make the detection dynamic and automatic, we updated the backend of the `advayam-extension` using the `serialport` module.

### Helper: USB Port Filtering (`isUsbPort`)
Standard serial port listing (`SerialPort.list()`) can return virtual serial controllers or legacy motherboard COM ports (e.g., COM1, COM2) that do not represent target microcontrollers. The `isUsbPort` filter isolates real USB-to-Serial devices by checking:
- Presence of a valid `vendorId` or `productId`.
- PNP ID strings containing `USB`.
- Manufacturer names matching common USB-serial chips (`Silicon Labs`, `FTDI`, `WCH`, `CP210x`, `CH340`, `Raspberry Pi`, etc.).

### Helper: Board Matcher (`findMatchingPort`)
When a board is selected in the UI (e.g., `'ESP32DevKit'`, `'ESP32 S3 DevKit M1'`, `'Arduino Uno'`, `'Arduino Nano'`, `'Raspberry Pi Pico'`), the matcher scans the filtered active USB ports:
- **Raspberry Pi Pico**: Matches `vendorId` `'2e8a'` (RP2040) or manufacturer containing `raspberry`/`pico`.
- **Arduino Uno**: Matches `vendorId` `'2341'` (official Arduino) or name/PNP ID.
- **Arduino Nano**: Matches `vendorId` `'0403'` (FTDI) or `'1a86'` (CH340).
- **ESP32 DevKit V1**: Matches `vendorId` `'10c4'` (CP210x) or `'1a86'` (CH340/CH9102).
- **ESP32-S3 DevKit M1**: Matches `vendorId` `'303a'` (native ESP CDC), `'10c4'`, or `'1a86'`.

#### Fallbacks
1. **Single USB Device Fallback**: If exactly one USB-to-Serial port is connected, the system automatically matches it to the selected board, regardless of the brand. This provides maximum compatibility for cloned boards using generic converter chips.
2. **General Vendor Match**: If multiple USB devices are connected, it prioritizes based on matching chip manufacturers (e.g., matching Silicon Labs/WCH for ESP32, and Arduino/FTDI for Arduino).

---

## 3. Configuration & UI Integration
When the Board Manager view polls `advayam.checkConnection` every 3 seconds:
1. The command verifies if the currently configured port is still connected.
2. If the configured port is missing or empty, it executes `findMatchingPort(boardId, ports)`.
3. If a match is found:
   - The workspace/global configuration `'advayam.port'` is updated automatically with the matched path.
   - The command returns the path (e.g. `'COM3'`), triggering the Board Manager badge to transition to **Active**.
4. If no device matches or is connected, it returns `'No Device'`, transitioning the badge to **Disconnected**.

---

## 4. Modified Files

1. **[`extensions/advayam-extension/extension.js`](file:///c:/Users/Akshay/Desktop/vscode-git2/ADAVAYAM-IDE-CODE-main/extensions/advayam-extension/extension.js)**:
   - Added `isUsbPort(port)` and `findMatchingPort(boardId, ports)`.
   - Updated `'advayam.checkConnection'` command handler.
2. **[`extensions/advayam-extension/package.json`](file:///c:/Users/Akshay/Desktop/vscode-git2/ADAVAYAM-IDE-CODE-main/extensions/advayam-extension/package.json)**:
   - Added `'onCommand:advayam.checkConnection'` activation event.
