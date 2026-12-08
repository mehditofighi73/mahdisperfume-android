import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import type { StoreProduct } from "@/lib/store-api";
import type { FinderPreferences } from "@/lib/perfume-finder";
import { buildScentProfile, type ScentProfile } from "@/lib/scent-profile";
import { normalizePersonalNote } from "@/lib/personalization";

const STATE_KEY = "mahdis.mobile-state.v1";
export type PurchaseReminder = {
  productId: number;
  productName: string;
  dueAt: number;
  notificationId?: string;
  message?: string;
};
type PersistedState = {
  favorites: StoreProduct[];
  compare: StoreProduct[];
  reminders: PurchaseReminder[];
  notes: Record<string, string>;
  displayName: string;
  finderHistory: FinderPreferences[];
};
type AppStateValue = PersistedState & {
  ready: boolean;
  scentProfile: ScentProfile;
  toggleFavorite: (product: StoreProduct) => void;
  toggleCompare: (product: StoreProduct) => boolean;
  removeFavorite: (productId: number) => void;
  addReminder: (reminder: PurchaseReminder) => void;
  removeReminder: (productId: number) => void;
  setPersonalNote: (productId: number, note: string) => void;
  setDisplayName: (name: string) => void;
  recordFinderPreferences: (preferences: FinderPreferences) => void;
};

const EMPTY_STATE: PersistedState = {
  favorites: [], compare: [], reminders: [], notes: {}, displayName: "", finderHistory: [],
};
const AppStateContext = createContext<AppStateValue | null>(null);

function normalizeState(value: Partial<PersistedState>): PersistedState {
  return {
    favorites: Array.isArray(value.favorites) ? value.favorites : [],
    compare: Array.isArray(value.compare) ? value.compare.slice(0, 3) : [],
    reminders: Array.isArray(value.reminders) ? value.reminders : [],
    notes: value.notes && typeof value.notes === "object" && !Array.isArray(value.notes) ? value.notes : {},
    displayName: typeof value.displayName === "string" ? value.displayName.slice(0, 32) : "",
    finderHistory: Array.isArray(value.finderHistory) ? value.finderHistory.slice(-10) : [],
  };
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PersistedState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STATE_KEY)
      .then((raw) => {
        if (!raw || !mounted) return;
        setData(normalizeState(JSON.parse(raw) as Partial<PersistedState>));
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

  const setPersonalNote = useCallback((productId: number, note: string) => {
    const notes = { ...data.notes };
    const value = normalizePersonalNote(note);
    if (value) notes[String(productId)] = value;
    else delete notes[String(productId)];
    persist({ ...data, notes });
  }, [data, persist]);

  const setDisplayName = useCallback((name: string) => {
    persist({ ...data, displayName: name.trim().slice(0, 32) });
  }, [data, persist]);

  const recordFinderPreferences = useCallback((preferences: FinderPreferences) => {
    const last = data.finderHistory[data.finderHistory.length - 1];
    if (last?.mode === preferences.mode && last?.recipientGender === preferences.recipientGender && last.mood === preferences.mood && last.season === preferences.season && last.budget === preferences.budget) return;
    persist({ ...data, finderHistory: [...data.finderHistory, preferences].slice(-10) });
  }, [data, persist]);

  const scentProfile = useMemo(() => buildScentProfile(data.favorites, data.compare, data.finderHistory), [data.favorites, data.compare, data.finderHistory]);
  const value = useMemo(() => ({ ...data, ready, scentProfile, toggleFavorite, toggleCompare, removeFavorite, addReminder, removeReminder, setPersonalNote, setDisplayName, recordFinderPreferences }), [data, ready, scentProfile, toggleFavorite, toggleCompare, removeFavorite, addReminder, removeReminder, setPersonalNote, setDisplayName, recordFinderPreferences]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error("useAppState must be used inside AppStateProvider");
  return context;
}
