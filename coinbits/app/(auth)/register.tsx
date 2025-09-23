import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/contexts/auth-context";
import { Link, useRouter } from "expo-router";
import React from "react";
import { Alert, Button, StyleSheet, TextInput, View } from "react-native";

export default function RegisterScreen() {
  const { register } = useAuth();
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const onSubmit = async () => {
    try {
      setLoading(true);
      await register(email.trim(), password, name.trim());
      router.replace("/(tabs)" as any);
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo registrar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Crear cuenta</ThemedText>
      <TextInput
        style={styles.input}
        autoCapitalize="words"
        placeholder="Nombre"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="Correo"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        secureTextEntry
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
      />
      <Button
        title={loading ? "Creando…" : "Registrarme"}
        onPress={onSubmit}
        disabled={loading}
      />
      <View style={{ height: 12 }} />
      <Link
        href="/(auth)/login"
        asChild>
        <Button title="Ya tengo cuenta" />
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center", gap: 12 },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#999",
    padding: 12,
    borderRadius: 8,
  },
});
