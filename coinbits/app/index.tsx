import { useAuth } from "@/contexts/auth-context";
import { Redirect } from "expo-router";
import React from "react";

export default function Index() {
  const { isAuthenticated } = useAuth();
  // Redirección declarativa una vez montado el árbol
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  return <Redirect href="/welcome" />;
}
