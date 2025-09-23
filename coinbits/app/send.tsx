import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/contexts/auth-context";
import { useOfflineQueue } from "@/contexts/offline-queue";
import { startPayment as startPaymentDirect } from "@/services/payments";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Button, StyleSheet, TextInput, View } from "react-native";

export default function SendScreen() {
  const router = useRouter();
  const { userName } = useAuth();
  const [receiver, setReceiver] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [isOpening, setIsOpening] = React.useState(false);
  const { isInternetReachable, queueCount, enqueuePayment, processQueue } =
    useOfflineQueue();

  // Enviar directamente si hay internet; si no, encolar para enviar después
  async function tryStartPayment(r: string, a: string) {
    const amountNum = Number(a);
    if (isInternetReachable) {
      await startPaymentDirect(r, amountNum);
      return { queued: false } as const;
    }
    await enqueuePayment(r, amountNum);
    return { queued: true } as const;
  }

  // Actualizar el manejador para usar la nueva función con try/catch
  async function onContinue() {
    const r = receiver.trim();
    const a = amount.trim();
    if (!r || !a) {
      Alert.alert("Campos requeridos", "Completa Receiver y Mount");
      return;
    }
    const num = Number(a);
    if (!Number.isFinite(num) || num <= 0) {
      Alert.alert("Monto inválido", "Ingresa un monto numérico mayor que 0");
      return;
    }
    if (isOpening) return;
    setIsOpening(true);
    try {
      const res = await tryStartPayment(r, a);
      if (res.queued) {
        Alert.alert(
          "Sin conexión",
          "El pago se agregó a la cola y se enviará automáticamente cuando vuelva el internet."
        );
      } else {
        Alert.alert(
          "Pago iniciado",
          "La solicitud de pago se envió correctamente."
        );
      }
    } catch (err: any) {
      Alert.alert("Error al iniciar pago", err?.message || String(err));
    } finally {
      setIsOpening(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Enviar</ThemedText>
      <View style={{ height: 4 }} />
      <ThemedText>
        {userName
          ? `Hola, ${userName}. Completa los datos para enviar.`
          : "Completa los datos para enviar."}
      </ThemedText>
      <View style={{ height: 16 }} />
      {queueCount > 0 ? (
        <ThemedText>
          Pagos en espera: {queueCount}
          {isInternetReachable ? " (intentando enviar)" : " (sin conexión)"}
        </ThemedText>
      ) : (
        <ThemedText>Pagos en espera: 0</ThemedText>
      )}
      <View style={{ height: 8 }} />
      <TextInput
        style={styles.input}
        placeholder="Receiver"
        autoCapitalize="none"
        value={receiver}
        onChangeText={setReceiver}
      />
      <TextInput
        style={styles.input}
        placeholder="Mount"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      <View style={{ height: 12 }} />
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Button
            title="Cancelar"
            color="#888"
            onPress={() => router.back()}
          />
        </View>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1 }}>
          <Button
            title={isOpening ? "Abriendo…" : "Continuar"}
            onPress={onContinue}
            disabled={isOpening}
          />
        </View>
      </View>
      {queueCount > 0 && (
        <View style={{ marginTop: 12 }}>
          <Button
            title="Forzar envío de cola"
            onPress={() => processQueue()}
          />
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "flex-start",
    paddingTop: 80,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#999",
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
    marginBottom: 8,
  },
  row: { flexDirection: "row", alignItems: "center" },
});
