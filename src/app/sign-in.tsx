import { useAuthRequest } from "expo-auth-session";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect } from "react";
import { Button, StyleSheet, Text, View } from "react-native";
import { authRequestConfig, discovery, exchangeCode } from "../auth/session";

WebBrowser.maybeCompleteAuthSession();

export default function SignIn() {
  const [request, response, promptAsync] = useAuthRequest(authRequestConfig, discovery);

  useEffect(() => {
    if (response?.type === "success" && request?.codeVerifier) {
      exchangeCode(response.params.code!, request.codeVerifier).then(() => router.replace("/"));
    }
  }, [response, request]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Landlord Dashboard</Text>
      <Text style={styles.body}>Track rent, expenses and your estimated tax bill.</Text>
      <Button title="Sign in" disabled={!request} onPress={() => promptAsync()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 16 },
  title: { fontSize: 28, fontWeight: "600" },
  body: { fontSize: 16, color: "#475569" },
});
