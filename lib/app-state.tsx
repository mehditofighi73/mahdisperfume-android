import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import type { StoreProduct } from "@/lib/store-api";

const STATE_KEY = "mahdis.mobile-state.v1";
export type PurchaseReminder = {
  productId: number;
  productName: string;
  dueAt: number;
  notificationId?: string;
};
type PersistedState = { favorites: StoreProduct[]; compare: StoreProduct[]; reminders: PurchaseReminder[] };
type AppStateValue = PersistedState & {
  ready: boolean;
  toggleFavorite: (product: StoreProduct) => void;
  toggleCompare: (product: StoreProduct) => boolean;
  removeFavorite: (productId: number) => void;
  addReminder: (reminder: PurchaseReminder) => void;
  removeReminder: (productId: number) => void;
};

const EMPTY_STATE: PersistedState = { favorites: [], compare: [], reminders: [] };
const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PersistedState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STATE_KEY)
      .then((raw) => {
        if (!raw || !mounted) return;
        const stored = JSON.parse(raw) as Partial<PersistedState>;
        setData({
          favorites: Array.isArray(stored.favorites) ? stored.favorites : [],
          compare: Array.isArray(stored.compare) ? stored.compare.slice(0, 3) : [],
          reminders: Array.isArray(stored.reminders) ? stored.reminders : [],
        });
      })
      .catch(() => undefined)
      .finally(() => mounted && setReady(true));
    return () => { mounted = false; };
  }, []);

  const persist = useCallback((next: PersistedState) => {
    setData(next);
    AsyncStorage.setItem(STATE_KEY, JSON.stringify(next)).catch(() => undefined);
  }, []);

  const toggleFavorite = useCallback((product: StoreProduct) => {
    const exists = data.favorites.some((item) => item.id === product.id);
    persist({ ...data, favorites: exists ? data.favorites.filter((item) => item.id !== product.id) : [product, ...data.favorites] });
  }, [data, persist]);

  const toggleCompare = useCallback((product: StoreProduct) => {
    const exists = data.compare.some((item) => item.id === product.id);
    if (exists) {
      persist({ ...data, compare: data.compare.filter((item) => item.id !== product.id) });
      return true;
    }
    if (data.compare.length >= 3) {
      Alert.alert("مقایسهٔ عطرها", "برای مقایسه، حداکثر سه عطر را هم‌زمان انتخاب کن.");
      return false;
    }
    persist({ ...data, compare: [...data.compare, product] });
    return true;
  }, [data, persist]);

  const removeFavorite = useCallback((productId: number) => {
    persist({ ...data, favorites: data.favorites.filter((item) => item.id !== productId) });
  }, [data, persist]);

  const addReminder = useCallback((reminder: PurchaseReminder) => {
    const rest = data.reminders.filter((item) => item.productId !== reminder.productId);
    persist({ ...data, reminders: [reminder, ...rest] });
  }, [data, persist]);

  const removeReminder = useCallback((productId: number) => {
    persist({ ...data, reminders: data.reminders.filter((item) => item.productId !== productId) });
  }, [data, persist]);

  const value = useMemo(() => ({ ...data, ready, toggleFavorite, toggleCompare, removeFavorite, addReminder, removeReminder }), [data, ready, toggleFavorite, toggleCompare, removeFavorite, addReminder, removeReminder]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error("useAppState must be used inside AppStateProvider");
  return context;
}
