# Mobile - AI CV Analyzer (React Native + Expo)

## Prérequis
- Node.js LTS
- Android Studio avec le SDK Android et un émulateur configuré.
- **Le backend doit tourner** (voir `backend/README.md`) : http://127.0.0.1:8000/health doit répondre.

## Installation et lancement

```powershell
cd mobile
npm install
npx expo start
```

Démarrez l'émulateur depuis Android Studio (Device Manager), puis appuyez sur `a` dans le terminal Expo.
Si l'app se comporte bizarrement après une mise à jour : `npx expo start -c` (vide le cache Metro).

## Configuration de l'API

Dans `src/services/api.ts` :

- **Émulateur Android :** `http://10.0.2.2:8000` (10.0.2.2 = le PC hôte)
- **Téléphone réel :** `http://IP_LOCALE_DU_PC:8000` (même Wi-Fi que le PC)

Si le backend est injoignable, l'application affiche une erreur après 6 secondes au lieu de tourner
indéfiniment.

> Conseil : placez le projet dans un dossier non synchronisé par OneDrive (ex: `C:\dev\`), car
> la synchronisation modifie des fichiers en continu et peut déclencher des rechargements Metro.
