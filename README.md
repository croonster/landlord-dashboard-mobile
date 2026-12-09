# landlord-dashboard-mobile

React Native app for Landlord Dashboard, built with Expo (SDK 58) and Expo Router.

- **Redux Toolkit** store and RTK Query API shared with the web app via `@croonster/landlord-store`.
  Only UI choices (tax year, selected landlord) are persisted on the device with redux-persist.
- **Sign-in** uses the Cognito hosted UI with OAuth + PKCE (`expo-auth-session`).
  Tokens are kept in the device keychain / keystore with `expo-secure-store`, never in AsyncStorage.
- **Screens:** dashboard (estimated tax for the year), add expense, sign in.

## Run locally

Start the API first (`pnpm dev:local` in landlord-dashboard-api), then:

```sh
export NODE_AUTH_TOKEN=ghp_...   # GitHub token with read:packages
cp .env.example .env             # set EXPO_PUBLIC_API_URL to your computer's network IP
npm install
npx expo start                   # scan the QR code with Expo Go, or press i / a for a simulator
```

With `EXPO_PUBLIC_AUTH_MODE=local` the app skips Cognito and signs in as the API's sample user
(development builds only).

Use `npx expo install <package>` to add Expo-compatible versions of native packages.

## Builds

`eas.json` defines development, preview and production profiles. Run `npx eas build --profile preview`
once you have an Expo account and have run `npx eas init`.
