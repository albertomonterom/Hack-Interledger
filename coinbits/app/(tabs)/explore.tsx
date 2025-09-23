import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Button, StyleSheet, TextInput, View } from "react-native";

export default function AccountSettingsScreen() {
  const {
    userEmail,
    userName,
    walletAddress,
    updateName,
    updateWalletAddress,
    logout,
  } = useAuth();
  const [name, setName] = React.useState(userName ?? "");
  const [address, setAddress] = React.useState(walletAddress ?? "");
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();

  const onSave = async () => {
    try {
      setLoading(true);
      await updateName(name.trim());
      await updateWalletAddress(address.trim());
      Alert.alert("Listo", "Datos de la cuenta actualizados");
    } catch (e: any) {
      Alert.alert("Error", e?.message ?? "No se pudo actualizar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText
        type="title"
        style={{ marginBottom: 24 }}>
        Cuenta
      </ThemedText>
      <ThemedText type="subtitle">E-mail</ThemedText>
      <ThemedText>{userEmail}</ThemedText>
      <View style={{ height: 8 }} />
      <ThemedText type="subtitle">Name</ThemedText>
      <TextInput
        style={styles.input}
        placeholder="Nombre"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
      />
      <Button
        title={loading ? "Guardando…" : "Guardar"}
        onPress={onSave}
        disabled={loading}
      />
      <ThemedText type="subtitle">Wallet address</ThemedText>
      <TextInput
        style={styles.input}
        placeholder="Wallet address"
        value={address}
        onChangeText={setAddress}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button
        title={loading ? "Guardando…" : "Guardar wallet"}
        onPress={async () => {
          try {
            setLoading(true);
            await updateWalletAddress(address.trim());
            Alert.alert("Listo", "Wallet address actualizada");
          } catch (e: any) {
            Alert.alert(
              "Error",
              e?.message ?? "No se pudo actualizar la wallet"
            );
          } finally {
            setLoading(false);
          }
        }}
        disabled={loading}
      />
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
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#999",
    padding: 12,
    borderRadius: 8,
  },
});
