import * as Crypto from "expo-crypto";
import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import React from "react";

type AuthContextValue = {
  isAuthenticated: boolean;
  userEmail?: string | null;
  userName?: string | null;
  walletAddress?: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  updateWalletAddress: (address: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = React.createContext<AuthContextValue | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userEmail, setUserEmail] = React.useState<string | null>(null);
  const [userName, setUserName] = React.useState<string | null>(null);
  const [walletAddress, setWalletAddress] = React.useState<string | null>(null);
  const dbRef = React.useRef<SQLiteDatabase | null>(null);
  const schemaRef = React.useRef<{ hasName: boolean; nameRequired: boolean }>({
    hasName: false,
    nameRequired: false,
  });

  const getDbAsync = React.useCallback(async () => {
    if (!dbRef.current) {
      dbRef.current = await openDatabaseAsync("coinbits.db");
    }
    return dbRef.current;
  }, []);

  const execSql = React.useCallback(
    async <T = any,>(sql: string, params: any[] = []) => {
      const db = await getDbAsync();
      const firstWord = sql.trim().split(/\s+/)[0]?.toUpperCase();
      if (firstWord === "SELECT" || firstWord === "PRAGMA") {
        const rows = await db.getAllAsync<T>(sql, params as any);
        return {
          rows,
          rowsAffected: 0,
          insertId: undefined as number | undefined,
        };
      }
      const res = await db.runAsync(sql, params as any);
      return {
        rows: [] as T[],
        rowsAffected: (res as any)?.changes ?? 0,
        insertId: (res as any)?.lastInsertRowId ?? undefined,
      };
    },
    [getDbAsync]
  );

  // Inicializar tabla de usuarios
  React.useEffect(() => {
    (async () => {
      try {
        const db = await getDbAsync();
        // Crear la tabla (instalación nueva)
        await db.execAsync(
          `CREATE TABLE IF NOT EXISTS users (
            email TEXT PRIMARY KEY NOT NULL,
            password_hash TEXT NOT NULL,
            salt TEXT NOT NULL,
            created_at TEXT NOT NULL,
            name TEXT,
            wallet_address TEXT
          );`
        );

        // Migración para instalaciones previas sin columnas nuevas
        const pragma = await db.getAllAsync<any>("PRAGMA table_info('users')");
        const cols = new Set(pragma.map((c: any) => c.name));
        const nameCol = pragma.find((c: any) => c.name === "name");
        schemaRef.current = {
          hasName: !!nameCol,
          nameRequired: !!nameCol && nameCol.notnull === 1,
        };
        const addIfMissing = async (name: string, ddl: string) => {
          if (!cols.has(name)) {
            await db.execAsync(`ALTER TABLE users ADD COLUMN ${ddl};`);
            cols.add(name);
          }
        };
        await addIfMissing("password_hash", "password_hash TEXT");
        await addIfMissing("salt", "salt TEXT");
        await addIfMissing("created_at", "created_at TEXT");
        if (!schemaRef.current.hasName) {
          await addIfMissing("name", "name TEXT");
          schemaRef.current.hasName = true;
        }
        await addIfMissing("wallet_address", "wallet_address TEXT");
      } catch (e) {
        console.warn("No se pudo inicializar la BD:", e);
      }
    })();
  }, [getDbAsync]);

  const normalizeEmail = (email: string) => email.trim().toLowerCase();

  async function hashPassword(password: string, saltHex: string) {
    // Concatenar password + salt y generar SHA-256 (hex)
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      password + saltHex
    );
    return hash;
  }

  const login = React.useCallback(
    async (email: string, password: string) => {
      if (!email || !password)
        throw new Error("Correo y contraseña requeridos");
      const e = normalizeEmail(email);
      // Buscar usuario
      const { rows } = await execSql<{
        email: string;
        password_hash: string;
        salt: string;
        name?: string | null;
        wallet_address?: string | null;
      }>(
        "SELECT email, password_hash, salt, name, wallet_address FROM users WHERE email = ?",
        [e]
      );
      if (rows.length === 0) throw new Error("Usuario no encontrado");
      const user = rows[0];
      const candidate = await hashPassword(password, user.salt);
      if (candidate !== user.password_hash)
        throw new Error("Contraseña incorrecta");
      setUserEmail(user.email);
      setUserName(user.name ?? null);
      setWalletAddress(user.wallet_address ?? null);
    },
    [execSql]
  );

  const register = React.useCallback(
    async (email: string, password: string, name: string) => {
      if (!email || !password)
        throw new Error("Correo y contraseña requeridos");
      if (schemaRef.current.nameRequired && !name)
        throw new Error("Nombre requerido");
      const e = normalizeEmail(email);
      // Verificar si ya existe
      const existing = await execSql<{ email: string }>(
        "SELECT email FROM users WHERE email = ?",
        [e]
      );
      if (existing.rows.length > 0)
        throw new Error("Ya existe una cuenta con este correo");

      // Generar una "sal" pseudoaleatoria basada en hashing
      const entropy = `${e}:${Date.now()}:${Math.random()}`;
      const salt = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        entropy
      );
      const pwdHash = await hashPassword(password, salt);
      const createdAt = new Date().toISOString();
      if (schemaRef.current.hasName) {
        await execSql(
          "INSERT INTO users (email, password_hash, salt, created_at, name) VALUES (?, ?, ?, ?, ?)",
          [e, pwdHash, salt, createdAt, name ?? null]
        );
      } else {
        await execSql(
          "INSERT INTO users (email, password_hash, salt, created_at) VALUES (?, ?, ?, ?)",
          [e, pwdHash, salt, createdAt]
        );
      }
      setUserEmail(e);
      setUserName(name ?? null);
      setWalletAddress(null);
    },
    [execSql]
  );

  const logout = React.useCallback(() => setUserEmail(null), []);
  React.useEffect(() => {
    if (!userEmail) {
      setUserName(null);
      setWalletAddress(null);
    }
  }, [userEmail]);

  const updateName = React.useCallback(
    async (name: string) => {
      const email = userEmail;
      if (!email) throw new Error("No hay sesión activa");
      const db = await getDbAsync();
      await db.runAsync("UPDATE users SET name = ? WHERE email = ?", [
        name,
        email,
      ]);
      setUserName(name);
    },
    [getDbAsync, userEmail]
  );

  const updateWalletAddress = React.useCallback(
    async (address: string) => {
      const email = userEmail;
      if (!email) throw new Error("No hay sesión activa");
      const db = await getDbAsync();
      await db.runAsync("UPDATE users SET wallet_address = ? WHERE email = ?", [
        address || null,
        email,
      ]);
      setWalletAddress(address || null);
    },
    [getDbAsync, userEmail]
  );

  const value = React.useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: !!userEmail,
      userEmail,
      userName,
      walletAddress,
      login,
      register,
      updateName,
      updateWalletAddress,
      logout,
    }),
    [
      userEmail,
      userName,
      walletAddress,
      login,
      register,
      updateName,
      updateWalletAddress,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
