'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  dbInsertOrder,
  dbInsertSpecialOrder,
  dbInsertSymptomSignal,
  dbPersistIngestedProducts,
  dbUpdateOrderStatus,
  dbUpdateProductPrices,
  dbUpdateSpecialOrderStatus,
  dbUploadShelfScan,
  dbUpsertPharmacyStock,
  fetchLiveBootstrap,
} from '@/lib/db-service';
import { DELIVERY_DESTINATIONS, type Coordinates } from '@/lib/geo-delivery';
import {
  getUnitPrice,
  SEED_INVENTORY,
  type MedicineProduct,
  type UnitOption,
} from '@/lib/seed-inventory';
import { getSupabaseClient } from '@/lib/supabase';
import type { SupportedLang } from '@/lib/triage-engine';

export type ActiveTab = 'store' | 'ims' | 'mapSim' | 'health';
export type OrderStatus = 'pending' | 'routed' | 'out_for_delivery' | 'delivered';
export type SpecialOrderStatus = 'quoted' | 'sourcing' | 'dispatched' | 'delivered';

export interface CartItem {
  productId: string;
  unit: UnitOption;
  quantity: number;
}

export interface PlacedOrder {
  id: string;
  createdAt: string;
  destinationName: string;
  destId?: string;
  distanceKm: number;
  deliveryFeeUsd: number;
  subtotalUsd: number;
  totalUsd: number;
  paymentMethod: 'usd-cash' | 'usd-transfer' | 'btc-lightning';
  routedPharmacyId?: string;
  routedPharmacyName: string;
  itemSummary: string;
  lines?: { productId: string; unit: UnitOption; quantity: number }[];
  landmarkNote?: string;
  gpsCoords?: Coordinates;
  status: OrderStatus;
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
  status: SpecialOrderStatus;
}

export interface BilingualLogItem {
  es: string;
  en: string;
}

export interface LiveSymptomSignal {
  town: string;
  signalType: 'common' | 'less-common' | 'unmet-carry';
  item: BilingualLogItem;
}

export interface ShelfScanRecord {
  id: string;
  pharmacyId: string;
  photoUrl: string;
  itemsDetected: number;
  engineMode: string;
  createdAtLabel: string;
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
    medicineEs: 'Escitalopram 10 mg — Caja ×30',
    medicineEn: 'Escitalopram 10 mg [Lexapro] — Box ×30',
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
    medicineEn: 'Budesonide / Formoterol 160 mcg Inhaler [Symbicort]',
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
    medicineEn: 'Levothyroxine Sodium 75 mcg [Synthroid] + Iodine',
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

const SEED_SIGNALS: LiveSymptomSignal[] = [
  {
    town: 'Santa Catarina Masahuat',
    signalType: 'common',
    item: {
      es: 'Fiebre, dolor de estómago y diarrea — Santa Catarina',
      en: 'Fever, stomach pain & diarrhea — Santa Catarina',
    },
  },
  {
    town: 'Salcoatitán',
    signalType: 'less-common',
    item: {
      es: 'Hidroxizina 25 mg (Atarax) / ansiedad aguda — Salcoatitán',
      en: 'Hydroxyzine 25 mg [Atarax] / acute anxiety — Salcoatitán',
    },
  },
  {
    town: 'Concepción de Ataco',
    signalType: 'unmet-carry',
    item: {
      es: 'Encargo especial Escitalopram ($44) — Turista en Ataco',
      en: 'Special order Escitalopram [Lexapro] ($44) — Traveler in Ataco',
    },
  },
  {
    town: 'Sonsonate',
    signalType: 'less-common',
    item: {
      es: 'Vitamina D3 5,000 UI y Magnesio — Sonsonate Norte',
      en: 'Vitamin D3 5,000 IU & Magnesium — Sonsonate Norte',
    },
  },
];

interface AppStateContextValue {
  lang: SupportedLang;
  setLang: (lang: SupportedLang) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  dbConnected: boolean;
  dbSyncing: boolean;
  refreshFromSupabase: () => Promise<void>;
  inventory: MedicineProduct[];
  addIngestedProducts: (products: MedicineProduct[]) => void;
  adjustStock: (
    productId: string,
    pharmacyId: string,
    boxesDelta: number,
    blistersDelta: number
  ) => Promise<void>;
  saveProductPrices: (
    productId: string,
    priceUnit: number,
    priceBlister: number,
    priceBox: number
  ) => Promise<void>;
  shelfScans: ShelfScanRecord[];
  recordShelfScan: (params: {
    file?: File;
    fallbackPhotoUrl: string;
    pharmacyId: string;
    itemsDetected: number;
    engineMode: string;
    extractedItems: unknown[];
  }) => Promise<void>;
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
  deliveryNote: string;
  setDeliveryNote: (note: string) => void;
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
  advanceSpecialOrderStatus: (id: string, nextStatus: SpecialOrderStatus) => Promise<void>;
  whatsAppSim: WhatsAppSimContext | null;
  openWhatsAppSim: (ctx: WhatsAppSimContext) => void;
  closeWhatsAppSim: () => void;
  recentOrders: PlacedOrder[];
  recordOrder: (order: PlacedOrder) => void;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  liveSignals: LiveSymptomSignal[];
  recentSymptomQueries: BilingualLogItem[];
  logSymptomQuery: (
    esText: string,
    enText?: string,
    town?: string,
    signalType?: 'common' | 'less-common' | 'unmet-carry'
  ) => void;
}

const STORAGE_KEY_LANG = 'flf_lang_v4';

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SupportedLang>('en');
  const [activeTab, setActiveTab] = useState<ActiveTab>('store');
  const [dbConnected, setDbConnected] = useState(false);
  const [dbSyncing, setDbSyncing] = useState(false);

  const [inventory, setInventory] = useState<MedicineProduct[]>(SEED_INVENTORY);
  const inventoryRef = useRef<MedicineProduct[]>(inventory);
  inventoryRef.current = inventory;
  const [shelfScans, setShelfScans] = useState<ShelfScanRecord[]>([
    {
      id: 'seed-scan-1',
      pharmacyId: 'salcoatitan-main',
      photoUrl: '/images/shelf-supplements.jpg',
      itemsDetected: 5,
      engineMode: 'gemini-vision',
      createdAtLabel: 'Initial',
    },
  ]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedDestId, setSelectedDestId] = useState<string>(DELIVERY_DESTINATIONS[0].id);
  const [customGpsPin, setCustomGpsPin] = useState<{ label: string; coords: Coordinates } | null>(null);
  const [deliveryNote, setDeliveryNote] = useState<string>('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pdfCatalogOpen, setPdfCatalogOpen] = useState(false);
  const [specialOrderOpen, setSpecialOrderOpen] = useState(false);
  const [specialOrderPrefill, setSpecialOrderPrefill] = useState('');
  const [specialOrders, setSpecialOrders] = useState<SpecialOrderRequest[]>(SEED_SPECIAL_ORDERS);
  const [whatsAppSim, setWhatsAppSim] = useState<WhatsAppSimContext | null>(null);
  const [recentOrders, setRecentOrders] = useState<PlacedOrder[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [liveSignals, setLiveSignals] = useState<LiveSymptomSignal[]>(SEED_SIGNALS);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3400);
  }, []);

  const refreshFromSupabase = useCallback(async () => {
    setDbSyncing(true);
    try {
      const data = await fetchLiveBootstrap();
      if (data) {
        setDbConnected(true);
        if (data.inventory.length > 0) setInventory(data.inventory);
        setRecentOrders(data.orders);
        if (data.specialOrders.length > 0) setSpecialOrders(data.specialOrders);
        if (data.symptomSignals.length > 0) setLiveSignals(data.symptomSignals);
        if (data.shelfScans.length > 0) setShelfScans(data.shelfScans);
      }
    } finally {
      setDbSyncing(false);
    }
  }, []);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(STORAGE_KEY_LANG);
      if (savedLang === 'es' || savedLang === 'en') {
        setLangState(savedLang);
      }
    } catch {
      // ignore
    }

    refreshFromSupabase();

    // Live multi-device Realtime subscription via Supabase
    const sb = getSupabaseClient();
    if (!sb) return;

    const channel = sb
      .channel('flf-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pharmacy_stock' }, () => {
        refreshFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        refreshFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'special_orders' }, () => {
        refreshFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shelf_scans' }, () => {
        refreshFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'symptom_signals' }, () => {
        refreshFromSupabase();
      })
      .subscribe();

    return () => {
      sb.removeChannel(channel);
    };
  }, [refreshFromSupabase]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'es'
        ? 'Farmacias Las Flores — Red de Farmacias en Occidente de El Salvador'
        : 'Farmacias Las Flores — Western El Salvador Regional Pharmacy Network';
    try {
      localStorage.setItem(STORAGE_KEY_LANG, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const setLang = (next: SupportedLang) => setLangState(next);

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
                updatedAtLabel: 'Live DB',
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
      return [
        ...incoming.filter(
          (inc) =>
            !prev.some(
              (e) => e.nameEs.toLowerCase().slice(0, 14) === inc.nameEs.toLowerCase().slice(0, 14)
            )
        ),
        ...Array.from(map.values()).filter((p) => prev.some((e) => e.id === p.id)),
      ];
    });

    // Persist asynchronously to Supabase Postgres
    dbPersistIngestedProducts(incoming).then((ok) => {
      if (ok) refreshFromSupabase();
    });
  };

  const adjustStock = async (
    productId: string,
    pharmacyId: string,
    boxesDelta: number,
    blistersDelta: number
  ) => {
    const currentList = inventoryRef.current;
    const currentProd = currentList.find((p) => p.id === productId);
    const existingEntry = currentProd?.stockByPharmacy.find((s) => s.pharmacyId === pharmacyId);
    const nextBoxes = Math.max(0, (existingEntry?.boxesInStock ?? 0) + boxesDelta);
    const nextBlisters = Math.max(0, (existingEntry?.looseBlisters ?? 0) + blistersDelta);

    const nextList = currentList.map((prod) => {
      if (prod.id !== productId) return prod;
      const idx = prod.stockByPharmacy.findIndex((s) => s.pharmacyId === pharmacyId);
      const updated = [...prod.stockByPharmacy];
      if (idx >= 0) {
        updated[idx] = {
          ...updated[idx],
          boxesInStock: nextBoxes,
          looseBlisters: nextBlisters,
          updatedAtLabel: 'Live DB',
        };
      } else {
        updated.push({
          pharmacyId,
          boxesInStock: nextBoxes,
          looseBlisters: nextBlisters,
          updatedAtLabel: 'Live DB',
        });
      }
      return { ...prod, stockByPharmacy: updated };
    });

    inventoryRef.current = nextList;
    setInventory(nextList);

    const saved = await dbUpsertPharmacyStock(productId, pharmacyId, nextBoxes, nextBlisters);
    showToast(
      saved
        ? lang === 'es'
          ? 'Inventario guardado.'
          : 'Inventory saved.'
        : lang === 'es'
          ? 'Inventario actualizado.'
          : 'Inventory updated.'
    );
  };

  const saveProductPrices = async (
    productId: string,
    priceUnit: number,
    priceBlister: number,
    priceBox: number
  ) => {
    const cleanUnit = Math.max(0.05, Math.round(priceUnit * 100) / 100);
    const cleanBlister = Math.max(0.1, Math.round(priceBlister * 100) / 100);
    const cleanBox = Math.max(0.5, Math.round(priceBox * 100) / 100);

    setInventory((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, priceUnit: cleanUnit, priceBlister: cleanBlister, priceBox: cleanBox }
          : p
      )
    );

    const saved = await dbUpdateProductPrices(productId, cleanUnit, cleanBlister, cleanBox);
    showToast(
      saved
        ? lang === 'es'
          ? 'Precios actualizados.'
          : 'Prices updated.'
        : lang === 'es'
          ? 'Precios actualizados localmente.'
          : 'Prices updated locally.'
    );
  };

  const recordShelfScan = async (params: {
    file?: File;
    fallbackPhotoUrl: string;
    pharmacyId: string;
    itemsDetected: number;
    engineMode: string;
    extractedItems: unknown[];
  }) => {
    const saved = await dbUploadShelfScan(params);
    if (saved) {
      setShelfScans((prev) => [saved, ...prev].slice(0, 12));
    } else {
      setShelfScans((prev) =>
        [
          {
            id: `local-scan-${Date.now()}`,
            pharmacyId: params.pharmacyId,
            photoUrl: params.fallbackPhotoUrl,
            itemsDetected: params.itemsDetected,
            engineMode: params.engineMode,
            createdAtLabel: 'Now',
          },
          ...prev,
        ].slice(0, 12)
      );
    }
  };

  const logSymptomQuery = (
    esText: string,
    enText?: string,
    town = 'Salcoatitán',
    signalType: 'common' | 'less-common' | 'unmet-carry' = 'common'
  ) => {
    if (!esText.trim()) return;
    const cleanEs = esText.trim().slice(0, 120);
    const cleanEn = (enText || esText).trim().slice(0, 120);
    setLiveSignals((prev) => [{ town, signalType, item: { es: cleanEs, en: cleanEn } }, ...prev].slice(0, 40));
    dbInsertSymptomSignal(town, signalType, cleanEs, cleanEn);
  };

  const addSpecialOrder = (req: SpecialOrderRequest) => {
    setSpecialOrders((prev) => [req, ...prev].slice(0, 25));
    dbInsertSpecialOrder(req);
    logSymptomQuery(
      `Encargo especial: ${req.medicineEs} — ${req.locationEs}`,
      `Special order: ${req.medicineEn} — ${req.locationEn}`,
      req.locationEn.split(' (')[0].split(' ·')[0] || 'Concepción de Ataco',
      'unmet-carry'
    );
  };

  const advanceSpecialOrderStatus = async (id: string, nextStatus: SpecialOrderStatus) => {
    setSpecialOrders((prev) =>
      prev.map((so) => (so.id === id ? { ...so, status: nextStatus } : so))
    );
    const ok = await dbUpdateSpecialOrderStatus(id, nextStatus);
    showToast(
      ok
        ? lang === 'es'
          ? `Encargo ${id} actualizado.`
          : `Special order ${id} updated.`
        : lang === 'es'
          ? `Estado ${id} actualizado.`
          : `Status updated for ${id}.`
    );
  };

  const recordOrder = (order: PlacedOrder) => {
    setRecentOrders((prev) => [order, ...prev].slice(0, 25));
    dbInsertOrder(order);
  };

  const advanceOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    setRecentOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    const ok = await dbUpdateOrderStatus(orderId, nextStatus);
    showToast(
      ok
        ? lang === 'es'
          ? `Pedido ${orderId} actualizado.`
          : `Order ${orderId} updated.`
        : lang === 'es'
          ? `Pedido ${orderId} actualizado.`
          : `Order ${orderId} updated.`
    );
  };

  const resetDemoData = () => {
    setCart([]);
    refreshFromSupabase();
    showToast(
      lang === 'es'
        ? 'Inventario actualizado.'
        : 'Inventory refreshed.'
    );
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

  const recentSymptomQueries = useMemo(() => liveSignals.map((s) => s.item).slice(0, 10), [liveSignals]);

  return (
    <AppStateContext.Provider
      value={{
        lang,
        setLang,
        activeTab,
        setActiveTab,
        dbConnected,
        dbSyncing,
        refreshFromSupabase,
        inventory,
        addIngestedProducts,
        adjustStock,
        saveProductPrices,
        shelfScans,
        recordShelfScan,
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
        deliveryNote,
        setDeliveryNote,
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
        advanceSpecialOrderStatus,
        whatsAppSim,
        openWhatsAppSim,
        closeWhatsAppSim,
        recentOrders,
        recordOrder,
        advanceOrderStatus,
        toastMessage,
        showToast,
        liveSignals,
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
