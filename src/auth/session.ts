import * as AuthSession from "expo-auth-session";
import * as SecureStore from "expo-secure-store";

/**
 * Cognito sign-in through its hosted UI using OAuth with PKCE.
 * Tokens live only in the device keychain / keystore via expo-secure-store.
 */
const domain = process.env.EXPO_PUBLIC_COGNITO_DOMAIN!;
const clientId = process.env.EXPO_PUBLIC_COGNITO_CLIENT_ID!;
const KEY = "landlord.tokens";

export const discovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: `${domain}/oauth2/authorize`,
  tokenEndpoint: `${domain}/oauth2/token`,
  revocationEndpoint: `${domain}/oauth2/revoke`,
};

export const redirectUri = AuthSession.makeRedirectUri({ scheme: "landlorddashboard", path: "auth" });

export const authRequestConfig: AuthSession.AuthRequestConfig = {
  clientId,
  redirectUri,
  scopes: ["openid", "email"],
  usePKCE: true,
};

interface StoredTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

const save = (t: StoredTokens) =>
  SecureStore.setItemAsync(KEY, JSON.stringify(t), { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });

export const exchangeCode = async (code: string, codeVerifier: string) => {
  const res = await AuthSession.exchangeCodeAsync(
    { clientId, code, redirectUri, extraParams: { code_verifier: codeVerifier } },
    discovery,
  );
  await save({
    accessToken: res.accessToken,
    refreshToken: res.refreshToken,
    expiresAt: Date.now() + (res.expiresIn ?? 3600) * 1000,
  });
};

/** "local" talks to an API started with AUTH_MODE=local; no Cognito needed. Development builds only. */
export const isLocalAuth = __DEV__ && process.env.EXPO_PUBLIC_AUTH_MODE === "local";

/** Returns a valid access token, refreshing it if it expires within a minute. */
export const getAccessToken = async (): Promise<string | null> => {
  if (isLocalAuth) return "local-dev";
  const raw = await SecureStore.getItemAsync(KEY);
  if (!raw) return null;
  const tokens = JSON.parse(raw) as StoredTokens;
  if (tokens.expiresAt - Date.now() > 60_000) return tokens.accessToken;
  if (!tokens.refreshToken) return null;
  try {
    const res = await AuthSession.refreshAsync({ clientId, refreshToken: tokens.refreshToken }, discovery);
    await save({
      accessToken: res.accessToken,
      refreshToken: res.refreshToken ?? tokens.refreshToken,
      expiresAt: Date.now() + (res.expiresIn ?? 3600) * 1000,
    });
    return res.accessToken;
  } catch {
    await signOut();
    return null;
  }
};

export const signOut = () => SecureStore.deleteItemAsync(KEY);
