import { startPayment } from "@/services/payments";
import * as Network from "expo-network";
import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import React from "react";

type QueueItem = {
  id: string;
  receiver: string;
  amount: number;
  created_at: string;
  attempts: number;
  last_error?: string | null;
};

type OfflineQueueContextValue = {
  isInternetReachable: boolean | null;
  queueCount: number;
  enqueuePayment: (receiver: string, amount: number) => Promise<string>;
  processQueue: () => Promise<void>;
};

const OfflineQueueContext = React.createContext<
  OfflineQueueContextValue | undefined
>(undefined);

export function OfflineQueueProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const dbRef = React.useRef<SQLiteDatabase | null>(null);
  const [queueCount, setQueueCount] = React.useState(0);
  const [isInternetReachable, setIsInternetReachable] = React.useState<
    boolean | null
  >(null);
  const processingRef = React.useRef(false);

  const getDbAsync = React.useCallback(async () => {
    if (!dbRef.current) {
      dbRef.current = await openDatabaseAsync("coinbits.db");
      await dbRef.current.execAsync(`
        CREATE TABLE IF NOT EXISTS payment_queue (
          id TEXT PRIMARY KEY NOT NULL,
          receiver TEXT NOT NULL,
          amount REAL NOT NULL,
          created_at TEXT NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          last_error TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_payment_queue_created_at ON payment_queue(created_at);
      `);
    }
    return dbRef.current;
  }, []);

  const refreshCount = React.useCallback(async () => {
    try {
      const db = await getDbAsync();
      const rows = await db.getAllAsync<{ c: number }>(
        "SELECT COUNT(1) as c FROM payment_queue"
      );
      setQueueCount(rows?.[0]?.c ?? 0);
    } catch {
      // ignore
    }
  }, [getDbAsync]);

  React.useEffect(() => {
    refreshCount();
  }, [refreshCount]);

  // Monitorizar cambios de red
  React.useEffect(() => {
    let sub: { remove: () => void } | undefined;
    (async () => {
      try {
        const state = await Network.getNetworkStateAsync();
        setIsInternetReachable(
          state.isInternetReachable ?? state.isConnected ?? null
        );
      } catch {
        // noop
      }
      sub = Network.addNetworkStateListener((evt) => {
        const reachable = evt.isInternetReachable ?? evt.isConnected ?? null;
        setIsInternetReachable(reachable);
      });
    })();
    return () => sub?.remove();
  }, []);

  // Procesar automáticamente cuando vuelve internet
  React.useEffect(() => {
    if (isInternetReachable) {
      void processQueueInternal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInternetReachable]);

  async function enqueuePayment(receiver: string, amount: number) {
    const db = await getDbAsync();
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const createdAt = new Date().toISOString();
    await db.runAsync(
      "INSERT INTO payment_queue (id, receiver, amount, created_at, attempts, last_error) VALUES (?, ?, ?, ?, 0, NULL)",
      [id, receiver, amount, createdAt]
    );
    await refreshCount();
    return id;
  }

  async function processOne(db: SQLiteDatabase, item: QueueItem) {
    try {
      await startPayment(item.receiver, item.amount);
      await db.runAsync("DELETE FROM payment_queue WHERE id = ?", [item.id]);
    } catch (e: any) {
      const msg = e?.message || String(e);
      await db.runAsync(
        "UPDATE payment_queue SET attempts = attempts + 1, last_error = ? WHERE id = ?",
        [msg, item.id]
      );
      // rethrow to break processing when offline or server issue persists
      throw e;
    }
  }

  const processQueueInternal = React.useCallback(async () => {
    if (processingRef.current) return;
    processingRef.current = true;
    try {
      const db = await getDbAsync();
      while (true) {
        const rows = await db.getAllAsync<QueueItem>(
          "SELECT id, receiver, amount, created_at, attempts, last_error FROM payment_queue ORDER BY created_at ASC LIMIT 1"
        );
        const item = rows[0];
        if (!item) break;
        await processOne(db, item);
        await refreshCount();
      }
    } finally {
      processingRef.current = false;
      await refreshCount();
    }
  }, [getDbAsync, refreshCount]);

  async function processQueue() {
    await processQueueInternal();
  }

  const value: OfflineQueueContextValue = React.useMemo(
    () => ({ isInternetReachable, queueCount, enqueuePayment, processQueue }),
    [isInternetReachable, queueCount]
  );

  return (
    <OfflineQueueContext.Provider value={value}>
      {children}
    </OfflineQueueContext.Provider>
  );
}

export function useOfflineQueue() {
  const ctx = React.useContext(OfflineQueueContext);
  if (!ctx)
    throw new Error(
      "useOfflineQueue debe usarse dentro de OfflineQueueProvider"
    );
  return ctx;
}
