import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "expo-router";
import React from "react";
import { Button, StyleSheet, View } from "react-native";

export default function WelcomeTab() {
  const { userName } = useAuth();
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">¡Bienvenido {userName}!</ThemedText>
      {/* Info adicional del usuario si se requiere más adelante */}
      <View style={{ height: 16 }} />
      <Button
        title="Send"
        onPress={() => router.push("/send" as any)}
      />
      <View style={{ height: 8 }} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center", gap: 12 },
});
