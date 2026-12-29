'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DELIVERY_DESTINATIONS, type Coordinates } from '@/lib/geo-delivery';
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

export interface SpecialOrderRequest {
  id: string;
  createdAtEs: string;
  createdAtEn: string;
  medicineEs: string;
  medicineEn: string;
  estimatedPriceUsd: number;
  locationEs: string;
  locationEn: string;
  coords: Coordinates;
  symptomsEs: string;
  symptomsEn: string;
  hasPrescription: boolean;
  sourcedFromEs: string;
  sourcedFromEn: string;
  etaLabelEs: string;
  etaLabelEn: string;
  status: 'quoted' | 'sourcing' | 'dispatched';
}

export interface BilingualLogItem {
  es: string;
  en: string;
}

export interface WhatsAppSimContext {
  titleEs: string;
  titleEn: string;
  customerMessageEs: string;
  customerMessageEn: string;
  botReplyEs: string;
  botReplyEn: string;
  diegoNoteEs: string;
  diegoNoteEn: string;
  includePdfCard?: boolean;
}

const SEED_SPECIAL_ORDERS: SpecialOrderRequest[] = [
  {
    id: 'ESP-402',
    createdAtEs: 'Hoy 09:12',
    createdAtEn: 'Today 09:12',
    medicineEs: 'Escitalopram (Lexapro) 10 mg — Caja ×30',
    medicineEn: 'Escitalopram (Lexapro) 10 mg — Box ×30',
    estimatedPriceUsd: 44,
    locationEs: 'Concepción de Ataco (Hostal / Turista)',
    locationEn: 'Concepción de Ataco (Hostel / Traveler)',
    coords: { lat: 13.8703, lng: -89.8486 },
    symptomsEs:
      'Continuidad de tratamiento antidepresivo (agotado durante viaje por Ruta de las Flores).',
    symptomsEn:
      'Ongoing antidepressant continuity (ran out while traveling through Ruta de las Flores).',
    hasPrescription: true,
    sourcedFromEs: 'Distribuidora Santa Ana',
    sourcedFromEn: 'Santa Ana Specialty Hub',
    etaLabelEs: 'Hoy 4:30 PM vía relevo Santa Ana → Ataco',
    etaLabelEn: 'Today 4:30 PM via Santa Ana → Ataco relay',
    status: 'sourcing',
  },
  {
    id: 'ESP-405',
    createdAtEs: 'Hoy 10:28',
    createdAtEn: 'Today 10:28',
    medicineEs: 'Inhalador Budesonida / Formoterol 160 mcg',
    medicineEn: 'Budesonide / Formoterol Inhaler 160 mcg',
    estimatedPriceUsd: 48,
    locationEs: 'Apaneca · Clínica Comunitaria',
    locationEn: 'Apaneca · Community Clinic',
    coords: { lat: 13.8589, lng: -89.8031 },
    symptomsEs:
      'Asma bronquial persistente en montaña; farmacia local no inmoviliza $48 por unidad.',
    symptomsEn:
      'Persistent highland asthma; small town pharmacy avoids tying up $48/unit on shelf.',
    hasPrescription: true,
    sourcedFromEs: 'Clínica y Mayorista Sonsonate',
    sourcedFromEn: 'Sonsonate Clinic & Wholesale',
    etaLabelEs: 'Hoy 4:00 PM vía ruta Sonsonate Norte',
    etaLabelEn: 'Today 4:00 PM via Sonsonate Norte route',
    status: 'quoted',
  },
  {
    id: 'ESP-409',
    createdAtEs: 'Hoy 11:05',
    createdAtEn: 'Today 11:05',
    medicineEs: 'Levotiroxina Sódica 75 mcg + Yodo',
    medicineEn: 'Levothyroxine Sodium 75 mcg + Iodine',
    estimatedPriceUsd: 24,
    locationEs: 'Acajutla (Costa Occidental)',
    locationEn: 'Acajutla (Western Coast)',
    coords: { lat: 13.5928, lng: -89.8275 },
    symptomsEs: 'Hipotiroidismo crónico, reabastecimiento mensual sin viajar a capital.',
    symptomsEn: 'Chronic hypothyroidism refill without taking a 4-hour trip to the capital.',
    hasPrescription: true,
    sourcedFromEs: 'Clínica y Mayorista Sonsonate',
    sourcedFromEn: 'Sonsonate Clinic & Wholesale',
    etaLabelEs: 'Mañana 10:00 AM en despacho costero',
    etaLabelEn: 'Tomorrow 10:00 AM coastal dispatch',
    status: 'quoted',
  },
];

const SEED_QUERIES: BilingualLogItem[] = [
  {
    es: 'Fiebre, dolor de estómago y diarrea — Santa Catarina',
    en: 'Fever, stomach pain & diarrhea — Santa Catarina',
  },
  {
    es: 'Atarax 25 mg / ansiedad aguda — Salcoatitán',
    en: 'Atarax 25 mg / acute anxiety — Salcoatitán',
  },
  {
    es: 'Encargo especial Escitalopram ($44) — Turista en Ataco',
    en: 'Special order Escitalopram ($44) — Traveler in Ataco',
  },
  {
    es: 'Vitamina D3 5,000 UI y Magnesio — Sonsonate Norte',
    en: 'Vitamin D3 5,000 IU & Magnesium — Sonsonate Norte',
  },
];

interface AppStateContextValue {
  lang: SupportedLang;
  setLang: (lang: SupportedLang) => void;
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
  specialOrderOpen: boolean;
  specialOrderPrefill: string;
  openSpecialOrder: (prefillMedicine?: string) => void;
  closeSpecialOrder: () => void;
  specialOrders: SpecialOrderRequest[];
  addSpecialOrder: (req: SpecialOrderRequest) => void;
  whatsAppSim: WhatsAppSimContext | null;
  openWhatsAppSim: (ctx: WhatsAppSimContext) => void;
  closeWhatsAppSim: () => void;
  recentOrders: PlacedOrder[];
  recordOrder: (order: PlacedOrder) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  recentSymptomQueries: BilingualLogItem[];
  logSymptomQuery: (esText: string, enText?: string) => void;
}

const STORAGE_KEY_LANG = 'flf_lang_v3';
const STORAGE_KEY_INVENTORY = 'flf_inventory_v3';
const STORAGE_KEY_ORDERS = 'flf_orders_v3';
const STORAGE_KEY_SPECIAL = 'flf_special_orders_v3';

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  // English by default, synced across all views and modals
  const [lang, setLangState] = useState<SupportedLang>('en');
  const [activeTab, setActiveTab] = useState<ActiveTab>('store');
  const [inventory, setInventory] = useState<MedicineProduct[]>(SEED_INVENTORY);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedDestId, setSelectedDestId] = useState<string>(DELIVERY_DESTINATIONS[0].id);
  const [customGpsPin, setCustomGpsPin] = useState<{ label: string; coords: Coordinates } | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pdfCatalogOpen, setPdfCatalogOpen] = useState(false);
  const [specialOrderOpen, setSpecialOrderOpen] = useState(false);
  const [specialOrderPrefill, setSpecialOrderPrefill] = useState('');
  const [specialOrders, setSpecialOrders] = useState<SpecialOrderRequest[]>(SEED_SPECIAL_ORDERS);
  const [whatsAppSim, setWhatsAppSim] = useState<WhatsAppSimContext | null>(null);
  const [recentOrders, setRecentOrders] = useState<PlacedOrder[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [recentSymptomQueries, setRecentSymptomQueries] = useState<BilingualLogItem[]>(SEED_QUERIES);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(STORAGE_KEY_LANG);
      if (savedLang === 'es' || savedLang === 'en') {
        setLangState(savedLang);
      }
      const savedInv = localStorage.getItem(STORAGE_KEY_INVENTORY);
      if (savedInv) {
        const parsed = JSON.parse(savedInv) as MedicineProduct[];
        if (Array.isArray(parsed) && parsed.length > 0) setInventory(parsed);
      }
      const savedOrders = localStorage.getItem(STORAGE_KEY_ORDERS);
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders) as PlacedOrder[];
        if (Array.isArray(parsed)) setRecentOrders(parsed);
      }
      const savedSpecial = localStorage.getItem(STORAGE_KEY_SPECIAL);
      if (savedSpecial) {
        const parsed = JSON.parse(savedSpecial) as SpecialOrderRequest[];
        if (Array.isArray(parsed) && parsed.length > 0) setSpecialOrders(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY_LANG, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const setLang = (next: SupportedLang) => {
    setLangState(next);
  };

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
                updatedAtLabel: 'Just scanned',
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
        ...incoming.filter(
          (inc) =>
            !prev.some(
              (e) => e.nameEs.toLowerCase().slice(0, 14) === inc.nameEs.toLowerCase().slice(0, 14)
            )
        ),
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

  const logSymptomQuery = (esText: string, enText?: string) => {
    if (!esText.trim()) return;
    setRecentSymptomQueries((prev) =>
      [{ es: esText.trim().slice(0, 95), en: (enText || esText).trim().slice(0, 95) }, ...prev].slice(0, 10)
    );
  };

  const addSpecialOrder = (req: SpecialOrderRequest) => {
    setSpecialOrders((prev) => {
      const next = [req, ...prev].slice(0, 20);
      try {
        localStorage.setItem(STORAGE_KEY_SPECIAL, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    logSymptomQuery(
      `Encargo especial: ${req.medicineEs} — ${req.locationEs}`,
      `Special order: ${req.medicineEn} — ${req.locationEn}`
    );
  };

  const resetDemoData = () => {
    setInventory(SEED_INVENTORY);
    setCart([]);
    setRecentOrders([]);
    setSpecialOrders(SEED_SPECIAL_ORDERS);
    setRecentSymptomQueries(SEED_QUERIES);
    try {
      localStorage.removeItem(STORAGE_KEY_INVENTORY);
      localStorage.removeItem(STORAGE_KEY_ORDERS);
      localStorage.removeItem(STORAGE_KEY_SPECIAL);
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
      showToast(lang === 'es' ? `Agregado: ${prod.nameEs}` : `Added: ${prod.nameEn}`);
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

  const openSpecialOrder = (prefillMedicine = '') => {
    setSpecialOrderPrefill(prefillMedicine);
    setSpecialOrderOpen(true);
  };

  const closeSpecialOrder = () => {
    setSpecialOrderOpen(false);
    setSpecialOrderPrefill('');
  };

  const openWhatsAppSim = (ctx: WhatsAppSimContext) => setWhatsAppSim(ctx);
  const closeWhatsAppSim = () => setWhatsAppSim(null);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);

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
        specialOrderOpen,
        specialOrderPrefill,
        openSpecialOrder,
        closeSpecialOrder,
        specialOrders,
        addSpecialOrder,
        whatsAppSim,
        openWhatsAppSim,
        closeWhatsAppSim,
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
