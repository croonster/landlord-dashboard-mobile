# landlord-dashboard-mobile

React Native app for Landlord Dashboard, built with Expo (SDK 58) and Expo Router.

- **Redux Toolkit** store and RTK Query API shared with the web app via `@croonster/landlord-store`.
  Only UI choices (tax year, selected landlord) are persisted on the device with redux-persist.
- **Sign-in** uses the Cognito hosted UI with OAuth + PKCE (`expo-auth-session`).
  Tokens are kept in the device keychain / keystore with `expo-secure-store`, never in AsyncStorage.
- **Screens:** dashboard (estimated tax for the year), add expense, sign in.

## Run locally

```sh
cp .env.example .env         # fill in from the dev stack outputs in landlord-dashboard-infra
export NODE_AUTH_TOKEN=...   # GitHub token with read:packages
npm install
npx expo start
```

Use `npx expo install <package>` to add Expo-compatible versions of native packages.

## Builds

`eas.json` defines development, preview and production profiles. Run `npx eas build --profile preview`
once you have an Expo account and have run `npx eas init`.
