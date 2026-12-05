# DriveTN Mobile

Application mobile iOS/Android pour DriveTN, plateforme de location de voitures en Tunisie.

## Stack Technique

- **Expo SDK 58** avec Expo Router (file-based routing) — compatible Expo Go SDK 58
- **React Native Paper** (Material Design)
- **TanStack Query v5** (server state management)
- **Zustand** (UI state management)
- **React Hook Form** + Zod (validation avec schémas partagés)
- **Expo SecureStore** (stockage sécurisé des tokens)
- **Axios** (API client avec interceptors)

## Développement

### Prérequis

- Node.js ≥ 22
- pnpm ≥ 9.15

### Installation

Depuis la racine du monorepo :

```bash
pnpm install
```

### Variables d'environnement

Copier `.env.local.example` → `.env.local` et configurer :

```bash
EXPO_PUBLIC_API_URL=http://localhost:4000/api/v1
EXPO_PUBLIC_MEDIA_URL=http://localhost:9000/drivetn-public
```

Pour tester sur un appareil physique, remplacer `localhost` par l'IP locale de votre machine.

### Démarrer l'app

```bash
cd apps/mobile
pnpm start
```

Options :

- Presser `i` pour iOS Simulator
- Presser `a` pour Android Emulator
- Scanner le QR code avec Expo Go (iOS) ou Expo Go (Android)

### Scripts disponibles

```bash
pnpm start          # Démarrer Metro bundler
pnpm android        # Ouvrir sur Android
pnpm ios            # Ouvrir sur iOS
pnpm typecheck      # Vérifier les types TypeScript
pnpm test           # Lancer les tests
```

## Architecture

### Structure de navigation

```
app/
├── _layout.tsx                 # Root layout avec auth guard
├── (auth)/                     # Groupe non authentifié
│   ├── _layout.tsx
│   ├── login.tsx
│   └── signup.tsx
└── (tabs)/                     # Groupe authentifié
    ├── _layout.tsx
    ├── index.tsx               # Recherche
    ├── bookings.tsx            # Réservations
    └── profile.tsx             # Profil
```

### Authentification

L'authentification mobile utilise des **tokens Bearer** au lieu de cookies httpOnly :

1. **Login** → API renvoie `accessToken` + `refreshToken` dans le body
2. **Stockage** → SecureStore (Keychain iOS / Keystore Android)
3. **Requêtes** → Header `Authorization: Bearer <token>` + `X-Platform: mobile`
4. **Refresh** → Interceptor Axios gère le refresh automatique sur 401

### API Client

Le client Axios (`src/api/client.ts`) :

- Injecte automatiquement le header `X-Platform: mobile`
- Injecte automatiquement le token d'accès depuis SecureStore
- Gère le refresh automatique des tokens expirés
- Redirige vers login si le refresh échoue

### State Management

- **TanStack Query** : cache des données serveur (users, bookings, vehicles)
- **Zustand** : state UI local (auth, navigation)

### Types partagés

Les schémas Zod sont partagés depuis `@drivetn/types` :

```typescript
import { loginSchema, type LoginInput } from '@drivetn/types';
```

Ceci garantit que la validation côté mobile est identique à celle du backend.

## Build Production

### EAS Build (recommandé)

```bash
# Installer EAS CLI
npm install -g eas-cli

# Login
eas login

# Configurer le projet
eas build:configure

# Build iOS
eas build --platform ios

# Build Android
eas build --platform android

# Build les deux
eas build --platform all
```

### Configuration EAS

Voir `eas.json` pour les profiles de build (development, preview, production).

## Tests

```bash
# Tests unitaires
pnpm test

# Tests avec watch mode
pnpm test:watch
```

## CI/CD

La pipeline Jenkins (définie dans le plan parent) :

1. Vérifie les types (`typecheck`)
2. Lance les tests
3. Build via EAS pour preview/production
4. Publie les updates OTA avec Expo Updates

## Troubleshooting

### L'app ne se connecte pas à l'API locale

- Sur Android Emulator : utiliser `10.0.2.2` au lieu de `localhost`
- Sur iOS Simulator : `localhost` fonctionne
- Sur appareil physique : utiliser l'IP locale de votre machine (ex: `192.168.1.100`)

### Erreur SecureStore

SecureStore nécessite un appareil/simulateur authentifié. Ne fonctionne pas sur Expo Go en production.
Utiliser un Development Build pour tester SecureStore.

### Metro bundler cache issues

```bash
npx expo start --clear
```

## Ressources

- [Expo Documentation](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [React Native Paper](https://callstack.github.io/react-native-paper/)
- [TanStack Query](https://tanstack.com/query/latest)
