import type {
  BilingualLogItem,
  OrderStatus,
  PlacedOrder,
  ShelfScanRecord,
  SpecialOrderRequest,
  SpecialOrderStatus,
} from '@/context/AppStateContext';
import type { MedicineProduct, ProductCategory } from './seed-inventory';
import { getSupabaseClient } from './supabase';

export interface LiveBootstrapPayload {
  inventory: MedicineProduct[];
  orders: PlacedOrder[];
  specialOrders: SpecialOrderRequest[];
  symptomSignals: { town: string; signalType: 'common' | 'less-common' | 'unmet-carry'; item: BilingualLogItem }[];
  shelfScans: ShelfScanRecord[];
}

function formatShortTime(iso?: string): string {
  if (!iso) return 'Just now';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Recent';
  }
}

export async function fetchLiveBootstrap(): Promise<LiveBootstrapPayload | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;

  const [prodRes, stockRes, ordRes, specRes, sigRes, scanRes] = await Promise.all([
    sb.from('products').select('*').order('created_at', { ascending: false }),
    sb.from('pharmacy_stock').select('*'),
    sb.from('orders').select('*').order('created_at', { ascending: false }).limit(25),
    sb.from('special_orders').select('*').order('created_at', { ascending: false }).limit(25),
    sb.from('symptom_signals').select('*').order('created_at', { ascending: false }).limit(40),
    sb.from('shelf_scans').select('*').order('created_at', { ascending: false }).limit(12),
  ]);

  if (prodRes.error || stockRes.error) {
    return null;
  }

  const stockRows = stockRes.data || [];
  const stockByProd = new Map<string, typeof stockRows>();
  for (const row of stockRows) {
    const arr = stockByProd.get(row.product_id) || [];
    arr.push(row);
    stockByProd.set(row.product_id, arr);
  }

  const inventory: MedicineProduct[] = (prodRes.data || []).map((p) => {
    const rows = stockByProd.get(p.id) || [];
    return {
      id: p.id,
      sku: p.sku,
      nameEs: p.name_es,
      nameEn: p.name_en,
      activeIngredient: p.active_ingredient,
      dosage: p.dosage,
      category: (p.category || 'cold-fever') as ProductCategory,
      scarceLocally: Boolean(p.scarce_locally),
      discreetDelivery: Boolean(p.discreet_delivery),
      descriptionEs: p.description_es,
      descriptionEn: p.description_en,
      unitLabelEs: p.unit_label_es,
      unitLabelEn: p.unit_label_en,
      blisterLabelEs: p.blister_label_es,
      blisterLabelEn: p.blister_label_en,
      boxLabelEs: p.box_label_es,
      boxLabelEn: p.box_label_en,
      pillsPerBlister: Number(p.pills_per_blister) || 10,
      pillsPerBox: Number(p.pills_per_box) || 100,
      priceUnit: Number(p.price_unit),
      priceBlister: Number(p.price_blister),
      priceBox: Number(p.price_box),
      symptoms: Array.isArray(p.symptoms) ? p.symptoms : [],
      imageUrl: p.image_url || '/images/shelf-supplements.jpg',
      sourceMethod:
        p.source_method === 'shelf-photo-ai' || p.source_method === 'spreadsheet-import'
          ? p.source_method
          : 'seed',
      stockByPharmacy: rows.map((s) => ({
        pharmacyId: s.pharmacy_id,
        boxesInStock: Number(s.boxes_in_stock) || 0,
        looseBlisters: Number(s.loose_blisters) || 0,
        updatedAtLabel: s.updated_label || formatShortTime(s.updated_at),
      })),
    };
  });

  const orders: PlacedOrder[] = (ordRes.data || []).map((o) => {
    const rawMeta =
      o.items_json && typeof o.items_json === 'object' && !Array.isArray(o.items_json)
        ? (o.items_json as {
            destId?: string;
            lines?: { productId: string; unit: 'unit' | 'blister' | 'box'; quantity: number }[];
            landmarkNote?: string;
            gpsCoords?: { lat: number; lng: number };
          })
        : null;
    return {
      id: o.id,
      createdAt: formatShortTime(o.created_at),
      destinationName: o.destination_name,
      destId: rawMeta?.destId,
      distanceKm: Number(o.distance_km),
      deliveryFeeUsd: Number(o.delivery_fee_usd),
      subtotalUsd: Number(o.subtotal_usd),
      totalUsd: Number(o.total_usd),
      paymentMethod: o.payment_method,
      routedPharmacyId: o.routed_pharmacy_id || 'salcoatitan-main',
      routedPharmacyName: o.routed_pharmacy_name,
      itemSummary: o.item_summary,
      lines: Array.isArray(rawMeta?.lines) ? rawMeta.lines : undefined,
      landmarkNote: typeof rawMeta?.landmarkNote === 'string' ? rawMeta.landmarkNote : undefined,
      gpsCoords: rawMeta?.gpsCoords,
      status: (o.status || 'pending') as OrderStatus,
    };
  });

  const specialOrders: SpecialOrderRequest[] = (specRes.data || []).map((so) => ({
    id: so.id,
    createdAtEs: formatShortTime(so.created_at),
    createdAtEn: formatShortTime(so.created_at),
    medicineEs: so.medicine_es,
    medicineEn: so.medicine_en,
    estimatedPriceUsd: Number(so.estimated_price_usd),
    locationEs: so.location_es,
    locationEn: so.location_en,
    coords: { lat: Number(so.lat), lng: Number(so.lng) },
    symptomsEs: so.symptoms_es,
    symptomsEn: so.symptoms_en,
    hasPrescription: Boolean(so.has_prescription),
    sourcedFromEs: so.sourced_from_es,
    sourcedFromEn: so.sourced_from_en,
    etaLabelEs: so.eta_es,
    etaLabelEn: so.eta_en,
    status: (so.status || 'quoted') as SpecialOrderStatus,
  }));

  const symptomSignals = (sigRes.data || []).map((sig) => ({
    town: sig.town,
    signalType: sig.signal_type as 'common' | 'less-common' | 'unmet-carry',
    item: { es: sig.query_es, en: sig.query_en },
  }));

  const shelfScans: ShelfScanRecord[] = (scanRes.data || []).map((sc) => ({
    id: sc.id,
    pharmacyId: sc.pharmacy_id,
    photoUrl: sc.photo_url,
    itemsDetected: Number(sc.items_detected) || 0,
    engineMode: sc.engine_mode || 'gemini',
    createdAtLabel: formatShortTime(sc.created_at),
  }));

  return { inventory, orders, specialOrders, symptomSignals, shelfScans };
}

export async function dbUpsertPharmacyStock(
  productId: string,
  pharmacyId: string,
  boxesInStock: number,
  looseBlisters: number
): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;

  const { error } = await sb.from('pharmacy_stock').upsert(
    {
      product_id: productId,
      pharmacy_id: pharmacyId,
      boxes_in_stock: Math.max(0, Math.round(boxesInStock)),
      loose_blisters: Math.max(0, Math.round(looseBlisters)),
      updated_label: 'Live DB',
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'product_id,pharmacy_id' }
  );

  return !error;
}

export async function dbUpdateProductPrices(
  productId: string,
  priceUnit: number,
  priceBlister: number,
  priceBox: number
): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;

  const { error } = await sb
    .from('products')
    .update({
      price_unit: Math.max(0.05, Math.round(priceUnit * 100) / 100),
      price_blister: Math.max(0.1, Math.round(priceBlister * 100) / 100),
      price_box: Math.max(0.5, Math.round(priceBox * 100) / 100),
    })
    .eq('id', productId);

  return !error;
}

export async function dbPersistIngestedProducts(products: MedicineProduct[]): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb || products.length === 0) return false;

  const productRows = products.map((p) => ({
    id: p.id,
    sku: p.sku,
    name_es: p.nameEs,
    name_en: p.nameEn,
    active_ingredient: p.activeIngredient,
    dosage: p.dosage,
    category: p.category,
    scarce_locally: p.scarceLocally,
    discreet_delivery: Boolean(p.discreetDelivery),
    description_es: p.descriptionEs,
    description_en: p.descriptionEn,
    unit_label_es: p.unitLabelEs,
    unit_label_en: p.unitLabelEn,
    blister_label_es: p.blisterLabelEs,
    blister_label_en: p.blisterLabelEn,
    box_label_es: p.boxLabelEs,
    box_label_en: p.boxLabelEn,
    pills_per_blister: p.pillsPerBlister,
    pills_per_box: p.pillsPerBox,
    price_unit: p.priceUnit,
    price_blister: p.priceBlister,
    price_box: p.priceBox,
    symptoms: p.symptoms,
    image_url: p.imageUrl,
    source_method: p.sourceMethod,
    raw_metadata: { ingestedAt: new Date().toISOString(), source: p.sourceMethod },
  }));

  const { error: prodErr } = await sb.from('products').upsert(productRows, { onConflict: 'id' });
  if (prodErr) return false;

  const stockRows = products.flatMap((p) =>
    p.stockByPharmacy.map((s) => ({
      product_id: p.id,
      pharmacy_id: s.pharmacyId,
      boxes_in_stock: Math.max(0, s.boxesInStock),
      loose_blisters: Math.max(0, s.looseBlisters),
      updated_label: 'Just scanned',
      updated_at: new Date().toISOString(),
    }))
  );

  if (stockRows.length > 0) {
    const { error: stockErr } = await sb
      .from('pharmacy_stock')
      .upsert(stockRows, { onConflict: 'product_id,pharmacy_id' });
    if (stockErr) return false;
  }

  return true;
}

export async function dbUploadShelfScan(params: {
  file?: File;
  fallbackPhotoUrl: string;
  pharmacyId: string;
  itemsDetected: number;
  engineMode: string;
  extractedItems: unknown[];
}): Promise<ShelfScanRecord | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;

  let photoUrl = params.fallbackPhotoUrl;

  if (params.file) {
    const ext = (params.file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const safeExt = ext === 'png' || ext === 'webp' ? ext : 'jpg';
    const path = `${params.pharmacyId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

    const { error: uploadErr } = await sb.storage
      .from('shelf-photos')
      .upload(path, params.file, {
        contentType: params.file.type || 'image/jpeg',
        upsert: true,
      });

    if (!uploadErr) {
      const { data: urlData } = sb.storage.from('shelf-photos').getPublicUrl(path);
      if (urlData?.publicUrl) {
        photoUrl = urlData.publicUrl;
      }
    }
  }

  const { data, error } = await sb
    .from('shelf_scans')
    .insert({
      pharmacy_id: params.pharmacyId,
      photo_url: photoUrl,
      items_detected: params.itemsDetected,
      engine_mode: params.engineMode,
      extracted_items: params.extractedItems,
    })
    .select('*')
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    pharmacyId: data.pharmacy_id,
    photoUrl: data.photo_url,
    itemsDetected: Number(data.items_detected) || 0,
    engineMode: data.engine_mode,
    createdAtLabel: formatShortTime(data.created_at),
  };
}

export async function dbInsertOrder(order: PlacedOrder): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb.from('orders').insert({
    id: order.id,
    destination_name: order.destinationName,
    distance_km: order.distanceKm,
    delivery_fee_usd: order.deliveryFeeUsd,
    subtotal_usd: order.subtotalUsd,
    total_usd: order.totalUsd,
    payment_method: order.paymentMethod,
    routed_pharmacy_id: order.routedPharmacyId || 'salcoatitan-main',
    routed_pharmacy_name: order.routedPharmacyName,
    item_summary: order.itemSummary,
    items_json: {
      destId: order.destId || null,
      lines: order.lines || [],
      landmarkNote: order.landmarkNote || null,
      gpsCoords: order.gpsCoords || null,
    },
    status: order.status,
  });
  return !error;
}

export async function dbUpdateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb.from('orders').update({ status }).eq('id', orderId);
  return !error;
}

export async function dbInsertSpecialOrder(req: SpecialOrderRequest): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb.from('special_orders').insert({
    id: req.id,
    medicine_es: req.medicineEs,
    medicine_en: req.medicineEn,
    estimated_price_usd: req.estimatedPriceUsd,
    location_es: req.locationEs,
    location_en: req.locationEn,
    lat: req.coords.lat,
    lng: req.coords.lng,
    symptoms_es: req.symptomsEs,
    symptoms_en: req.symptomsEn,
    has_prescription: req.hasPrescription,
    sourced_from_es: req.sourcedFromEs,
    sourced_from_en: req.sourcedFromEn,
    eta_es: req.etaLabelEs,
    eta_en: req.etaLabelEn,
    status: req.status,
  });
  return !error;
}

export async function dbUpdateSpecialOrderStatus(
  id: string,
  status: SpecialOrderStatus
): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb.from('special_orders').update({ status }).eq('id', id);
  return !error;
}

export async function dbInsertSymptomSignal(
  town: string,
  signalType: 'common' | 'less-common' | 'unmet-carry',
  queryEs: string,
  queryEn: string
): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb.from('symptom_signals').insert({
    town,
    signal_type: signalType,
    query_es: queryEs,
    query_en: queryEn,
  });
  return !error;
}
