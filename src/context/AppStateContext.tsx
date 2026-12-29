'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DELIVERY_DESTINATIONS,
  type Coordinates,
} from '@/lib/geo-delivery';
import {
  getUnitPrice,
  SEED_INVENTORY,
  type MedicineProduct,
  type UnitOption,
} from '@/lib/seed-inventory';
import type { SupportedLang } from '@/lib/triage-engine';

export type ActiveTab = 'store' | 'ims' | 'mapSim' | 'health';

export interface CartItem {
  productId: string;
  unit: UnitOption;
  quantity: number;
}

export interface PlacedOrder {
  id: string;
  createdAt: string;
  destinationName: string;
  distanceKm: number;
  deliveryFeeUsd: number;
  subtotalUsd: number;
  totalUsd: number;
  paymentMethod: 'usd-cash' | 'usd-transfer' | 'btc-lightning';
  routedPharmacyName: string;
  itemSummary: string;
}

interface AppStateContextValue {
  lang: SupportedLang;
  setLang: (lang: SupportedLang) => void;
  imsLang: SupportedLang;
  setImsLang: (lang: SupportedLang) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  inventory: MedicineProduct[];
  addIngestedProducts: (products: MedicineProduct[]) => void;
  resetDemoData: () => void;
  cart: CartItem[];
  addToCart: (productId: string, unit: UnitOption, quantity?: number) => void;
  updateCartQty: (productId: string, unit: UnitOption, delta: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalUsd: number;
  selectedDestId: string;
  setSelectedDestId: (id: string) => void;
  customGpsPin: { label: string; coords: Coordinates } | null;
  setCustomGpsPin: (pin: { label: string; coords: Coordinates } | null) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  pdfCatalogOpen: boolean;
  setPdfCatalogOpen: (open: boolean) => void;
  recentOrders: PlacedOrder[];
  recordOrder: (order: PlacedOrder) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  recentSymptomQueries: string[];
  logSymptomQuery: (q: string) => void;
}

const STORAGE_KEY_INVENTORY = 'flf_inventory_v1';
const STORAGE_KEY_ORDERS = 'flf_orders_v1';

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<SupportedLang>('es');
  const [imsLang, setImsLang] = useState<SupportedLang>('es');
  const [activeTab, setActiveTab] = useState<ActiveTab>('store');
  const [inventory, setInventory] = useState<MedicineProduct[]>(SEED_INVENTORY);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedDestId, setSelectedDestId] = useState<string>(DELIVERY_DESTINATIONS[0].id);
  const [customGpsPin, setCustomGpsPin] = useState<{ label: string; coords: Coordinates } | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pdfCatalogOpen, setPdfCatalogOpen] = useState(false);
  const [recentOrders, setRecentOrders] = useState<PlacedOrder[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [recentSymptomQueries, setRecentSymptomQueries] = useState<string[]>([
    'Fiebre, dolor de estómago y diarrea — Santa Catarina',
    'Atarax 25mg / ansiedad aguda — Salcoatitán',
    'Vitamina D3 5000 UI y Magnesio — Nahuizalco',
  ]);

  useEffect(() => {
    try {
      const savedInv = localStorage.getItem(STORAGE_KEY_INVENTORY);
      if (savedInv) {
        const parsed = JSON.parse(savedInv) as MedicineProduct[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setInventory(parsed);
        }
      }
      const savedOrders = localStorage.getItem(STORAGE_KEY_ORDERS);
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders) as PlacedOrder[];
        if (Array.isArray(parsed)) setRecentOrders(parsed);
      }
    } catch {
      // ignore localStorage read errors
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3400);
  };

  const addIngestedProducts = (incoming: MedicineProduct[]) => {
    setInventory((prev) => {
      const map = new Map<string, MedicineProduct>();
      for (const p of prev) map.set(p.id, p);
      for (const inc of incoming) {
        // Merge by similar name if already in catalog, else prepend so Diego sees it immediately
        const existing = prev.find(
          (e) => e.nameEs.toLowerCase().slice(0, 14) === inc.nameEs.toLowerCase().slice(0, 14)
        );
        if (existing) {
          const mergedStock = [...existing.stockByPharmacy];
          for (const entry of inc.stockByPharmacy) {
            const idx = mergedStock.findIndex((s) => s.pharmacyId === entry.pharmacyId);
            if (idx >= 0) {
              mergedStock[idx] = {
                ...mergedStock[idx],
                boxesInStock: mergedStock[idx].boxesInStock + entry.boxesInStock,
                looseBlisters: mergedStock[idx].looseBlisters + entry.looseBlisters,
                updatedAtLabel: 'Recién escaneado',
              };
            } else {
              mergedStock.push(entry);
            }
          }
          map.set(existing.id, {
            ...existing,
            stockByPharmacy: mergedStock,
            sourceMethod: inc.sourceMethod,
          });
        } else {
          map.set(inc.id, inc);
        }
      }
      const next = [
        ...incoming.filter((inc) => !prev.some((e) => e.nameEs.toLowerCase().slice(0, 14) === inc.nameEs.toLowerCase().slice(0, 14))),
        ...Array.from(map.values()).filter((p) => prev.some((e) => e.id === p.id)),
      ];
      try {
        localStorage.setItem(STORAGE_KEY_INVENTORY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const resetDemoData = () => {
    setInventory(SEED_INVENTORY);
    setCart([]);
    setRecentOrders([]);
    try {
      localStorage.removeItem(STORAGE_KEY_INVENTORY);
      localStorage.removeItem(STORAGE_KEY_ORDERS);
    } catch {
      // ignore
    }
    showToast(lang === 'es' ? 'Datos demo restaurados.' : 'Demo data restored.');
  };

  const addToCart = (productId: string, unit: UnitOption, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.productId === productId && c.unit === unit);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { productId, unit, quantity }];
    });
    const prod = inventory.find((p) => p.id === productId);
    if (prod) {
      showToast(
        lang === 'es'
          ? `Agregado: ${prod.nameEs}`
          : `Added: ${prod.nameEn}`
      );
    }
  };

  const updateCartQty = (productId: string, unit: UnitOption, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.unit === unit
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => setCart([]);

  const recordOrder = (order: PlacedOrder) => {
    setRecentOrders((prev) => {
      const next = [order, ...prev].slice(0, 12);
      try {
        localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const logSymptomQuery = (q: string) => {
    if (!q.trim()) return;
    setRecentSymptomQueries((prev) => [q.trim().slice(0, 90), ...prev].slice(0, 8));
  };

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotalUsd = useMemo(() => {
    const sum = cart.reduce((acc, item) => {
      const prod = inventory.find((p) => p.id === item.productId);
      if (!prod) return acc;
      return acc + getUnitPrice(prod, item.unit) * item.quantity;
    }, 0);
    return Math.round(sum * 100) / 100;
  }, [cart, inventory]);

  return (
    <AppStateContext.Provider
      value={{
        lang,
        setLang,
        imsLang,
        setImsLang,
        activeTab,
        setActiveTab,
        inventory,
        addIngestedProducts,
        resetDemoData,
        cart,
        addToCart,
        updateCartQty,
        clearCart,
        cartCount,
        cartSubtotalUsd,
        selectedDestId,
        setSelectedDestId,
        customGpsPin,
        setCustomGpsPin,
        checkoutOpen,
        setCheckoutOpen,
        pdfCatalogOpen,
        setPdfCatalogOpen,
        recentOrders,
        recordOrder,
        toastMessage,
        showToast,
        recentSymptomQueries,
        logSymptomQuery,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
