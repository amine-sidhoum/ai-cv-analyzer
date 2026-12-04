# Mobile - AI CV Analyzer (React Native + Expo)

## Prerequisites
- Node.js LTS
- Android Studio with Android SDK and a configured Android Emulator.

## Installation and Setup

```powershell
cd mobile
npm install
npx expo start
```

Start the Android Emulator from Android Studio (Device Manager), then press `a` in the Expo terminal.

Alternatively, you can launch Expo directly on Android:

```bash
npx expo start --android
```

## API Configuration

In `src/services/api.ts`:

- **Android Emulator:** `http://10.0.2.2:8000`
- **Physical Android Device:** Replace the address with `http://LOCAL_PC_IP:8000` and connect both devices to the same Wi-Fi network.

The `usesCleartextTraffic` option is enabled for local HTTP development. For a published application, use HTTPS.