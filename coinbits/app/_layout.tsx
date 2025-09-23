import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { AuthProvider } from "@/contexts/auth-context";
import { OfflineQueueProvider } from "@/contexts/offline-queue";
import { useColorScheme } from "@/hooks/use-color-scheme";
import React from "react";

// export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <OfflineQueueProvider>
        <ThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen
              name="(auth)"
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="(tabs)"
              options={{ headerShown: false, title: "Inicio" }}
            />
            <Stack.Screen
              name="welcome"
              options={{ title: "Bienvenido" }}
            />
            <Stack.Screen
              name="send"
              options={{ title: "Enviar", headerBackTitle: "Regresar" }}
            />
            <Stack.Screen
              name="modal"
              options={{ presentation: "modal", title: "Modal" }}
            />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </OfflineQueueProvider>
    </AuthProvider>
  );
}
