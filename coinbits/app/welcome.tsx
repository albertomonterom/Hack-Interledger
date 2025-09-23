import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/contexts/auth-context";
import { Link, useRouter } from "expo-router";
import React from "react";
import { Button, StyleSheet, View } from "react-native";

export default function WelcomeScreen() {
  const { userEmail, userName, logout } = useAuth();
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">¡Bienvenid@!</ThemedText>
      {!!userEmail && (
        <>
          <ThemedText>
            {userName ? `Hola, ${userName}!` : "Sesión iniciada"}
          </ThemedText>
          <ThemedText>{userEmail}</ThemedText>
        </>
      )}
      <View style={{ height: 16 }} />
      <Link
        href="/(tabs)"
        asChild>
        <Button title="Ir a la app" />
      </Link>
      <View style={{ height: 8 }} />
      <Button
        title="Cerrar sesión"
        color="#CC3333"
        onPress={() => {
          logout();
          router.replace("/(auth)/login");
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center", gap: 12 },
});
