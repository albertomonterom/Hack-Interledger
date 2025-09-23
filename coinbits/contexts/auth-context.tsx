import React from "react";

type AuthContextValue = {
  isAuthenticated: boolean;
  userEmail?: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = React.createContext<AuthContextValue | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = React.useState<string | null>(null);

  const login = React.useCallback(async (email: string, password: string) => {
    // Validación mínima; aquí iría la llamada real al backend
    if (!email || !password) throw new Error("Correo y contraseña requeridos");
    setUserEmail(email);
  }, []);

  const register = React.useCallback(
    async (email: string, password: string) => {
      if (!email || !password)
        throw new Error("Correo y contraseña requeridos");
      // Simular registro exitoso y sesión iniciada
      setUserEmail(email);
    },
    []
  );

  const logout = React.useCallback(() => setUserEmail(null), []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: !!userEmail,
      userEmail,
      login,
      register,
      logout,
    }),
    [userEmail, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
