# Mobile - AI CV Analyzer (React Native + Expo)

## Prérequis
- Node.js LTS
- Android Studio avec Android SDK et un Android Emulator configuré

## Installer et lancer
```powershell
cd mobile
npm install
npx expo start
```
Démarrez l'Android Emulator depuis Android Studio (Device Manager), puis dans le terminal Expo appuyez sur `a`.

## Adresse API
Dans `src/services/api.ts` :
- Android Emulator : `http://10.0.2.2:8000`
- Téléphone Android réel : remplacez par `http://IP_LOCALE_DU_PC:8000` et connectez les deux appareils au même Wi-Fi.

L'option `usesCleartextTraffic` est activée pour le développement HTTP local. Pour une application publiée, utilisez HTTPS.

// npx expo start --android