'use client';

import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Bike,
  Bitcoin,
  CheckCircle2,
  Clock,
  Crosshair,
  DollarSign,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import {
  computeEstimatedDelivery,
  DELIVERY_DESTINATIONS,
  getDestName,
  getPharmacyShortName,
  projectWesternSv,
  routeOrderToNearestHub,
  unprojectWesternSv,
} from '@/lib/geo-delivery';
import { getStockedPharmacyIds, getUnitPrice } from '@/lib/seed-inventory';
import { NativeDialog } from './NativeDialog';

export function CheckoutDialog() {
  const {
    lang,
    inventory,
    cart,
    updateCartQty,
    clearCart,
    cartSubtotalUsd,
    selectedDestId,
    setSelectedDestId,
    customGpsPin,
    setCustomGpsPin,
    deliveryNote,
    setDeliveryNote,
    checkoutOpen,
    setCheckoutOpen,
    recordOrder,
    openWhatsAppSim,
    showToast,
  } = useAppState();

  const isEs = lang === 'es';
  const [paymentMethod, setPaymentMethod] = useState<'usd-cash' | 'usd-transfer' | 'btc-lightning'>(
    'usd-cash'
  );
  const [showPinMap, setShowPinMap] = useState(false);
  const [btcQrUrl, setBtcQrUrl] = useState<string>('');
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);

  const destination =
    DELIVERY_DESTINATIONS.find((d) => d.id === selectedDestId) || DELIVERY_DESTINATIONS[0];
  const coords = customGpsPin ? customGpsPin.coords : destination.coords;

  const eligiblePharmacyIds = useMemo(() => {
    if (cart.length === 0) return undefined;
    const firstProd = inventory.find((p) => p.id === cart[0].productId);
    return firstProd ? getStockedPharmacyIds(firstProd) : undefined;
  }, [cart, inventory]);

  const quote = useMemo(
    () => routeOrderToNearestHub(coords, eligiblePharmacyIds, 'nearest-network-node'),
    [coords, eligiblePharmacyIds]
  );

  const eta = useMemo(() => computeEstimatedDelivery(quote.distanceKm), [quote.distanceKm]);

  const handleUseGpsInCheckout = () => {
    if (!navigator.geolocation) {
      setShowPinMap(true);
      showToast(isEs ? 'Toca el mapa para dejar tu pin.' : 'Tap the map below to drop your pin.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = {
          lat: Math.round(pos.coords.latitude * 10000) / 10000,
          lng: Math.round(pos.coords.longitude * 10000) / 10000,
        };
        setCustomGpsPin({
          label: isEs
            ? `Mi GPS (${nextCoords.lat.toFixed(3)}, ${nextCoords.lng.toFixed(3)})`
            : `My GPS (${nextCoords.lat.toFixed(3)}, ${nextCoords.lng.toFixed(3)})`,
          coords: nextCoords,
        });
        setShowPinMap(true);
        showToast(isEs ? 'Pin GPS capturado.' : 'GPS pin captured.');
      },
      () => {
        setShowPinMap(true);
        showToast(isEs ? 'Toca el mapa abajo para marcar tu punto.' : 'Tap the map below to drop your pin.');
      }
    );
  };

  const handleCheckoutMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 320;
    const y = ((e.clientY - rect.top) / rect.height) * 165;
    const nextCoords = unprojectWesternSv(x, y, 320, 165);
    setCustomGpsPin({
      label: isEs
        ? `Pin en mapa (${nextCoords.lat.toFixed(3)}, ${nextCoords.lng.toFixed(3)})`
        : `Dropped Pin (${nextCoords.lat.toFixed(3)}, ${nextCoords.lng.toFixed(3)})`,
      coords: nextCoords,
    });
  };

  const pinPt = projectWesternSv(coords, 320, 165);

  const totalUsd = Math.round((cartSubtotalUsd + (cart.length > 0 ? quote.feeUsd : 0)) * 100) / 100;
  const totalSats = Math.max(1000, Math.round(totalUsd * 1053));

  useEffect(() => {
    if (paymentMethod !== 'btc-lightning' || !checkoutOpen) return;
    const uri = `bitcoin:bc1qfarmaciaslasfloressalcoatitan0000demo?amount=${(totalUsd / 95000).toFixed(6)}&label=FarmaciasLasFlores`;
    QRCode.toDataURL(uri, { width: 180, margin: 1, color: { dark: '#111827', light: '#FFFFFF' } })
      .then((url) => setBtcQrUrl(url))
      .catch(() => setBtcQrUrl(''));
  }, [paymentMethod, checkoutOpen, totalUsd]);

  const buildItemLines = (targetLang: 'en' | 'es') =>
    cart
      .map((item) => {
        const prod = inventory.find((p) => p.id === item.productId);
        if (!prod) return null;
        const unitLbl =
          item.unit === 'unit'
            ? targetLang === 'es'
              ? prod.unitLabelEs
              : prod.unitLabelEn
            : item.unit === 'blister'
              ? targetLang === 'es'
                ? prod.blisterLabelEs
                : prod.blisterLabelEn
              : targetLang === 'es'
                ? prod.boxLabelEs
                : prod.boxLabelEn;
        const price = getUnitPrice(prod, item.unit) * item.quantity;
        return `• ${item.quantity}× ${targetLang === 'es' ? prod.nameEs : prod.nameEn} (${unitLbl}) — $${price.toFixed(2)}`;
      })
      .filter(Boolean)
      .join('\n');

  const launchWhatsAppDemo = () => {
    const itemsEs = buildItemLines('es') || '• Consulta de pedido';
    const itemsEn = buildItemLines('en') || '• Order inquiry';
    const gpsPinLine = `https://maps.google.com/?q=${coords.lat},${coords.lng}`;
    setCheckoutOpen(false);
    setSubmittedOrderId(null);
    openWhatsAppSim({
      titleEs: 'Confirmación de Pedido · WhatsApp Demo',
      titleEn: 'Order Dispatch · WhatsApp Demo',
      customerMessageEs: `Hola Diego (Farmacias Las Flores), quiero confirmar este pedido:\n${itemsEs}\nDestino: ${customGpsPin ? customGpsPin.label : destination.name} (${quote.distanceKm.toFixed(1)} km)\nPin GPS: ${gpsPinLine}\nTotal: $${totalUsd.toFixed(2)} (${paymentMethod === 'btc-lightning' ? `Bitcoin ~${totalSats.toLocaleString()} sats` : 'USD'})${deliveryNote.trim() ? `\nSeña / Referencia: ${deliveryNote.trim()}` : ''}`,
      customerMessageEn: `Hi Diego (Farmacias Las Flores), I’d like to confirm this order:\n${itemsEn}\nDestination: ${customGpsPin ? customGpsPin.label : destination.nameEn} (${quote.distanceKm.toFixed(1)} km)\nGPS Pin: ${gpsPinLine}\nTotal: $${totalUsd.toFixed(2)} (${paymentMethod === 'btc-lightning' ? `Bitcoin ~${totalSats.toLocaleString()} sats` : 'USD'})${deliveryNote.trim() ? `\nRoadside landmark: ${deliveryNote.trim()}` : ''}`,
      botReplyEs: `¡Pedido recibido! Enrutado a ${quote.originPharmacy.shortName} (${quote.distanceKm.toFixed(1)} km · envío $${quote.feeUsd.toFixed(2)}). Llegada estimada: ${eta.shortEs}.`,
      botReplyEn: `Order received! Routed to ${quote.originPharmacy.shortNameEn} (${quote.distanceKm.toFixed(1)} km · $${quote.feeUsd.toFixed(2)} delivery). Estimated arrival: ${eta.shortEn}.`,
      diegoNoteEs: `Hola, soy Diego. Ya tengo tu pin GPS y señas con ${quote.originPharmacy.shortName} — te aviso en cuanto salga el motorista.`,
      diegoNoteEn: `Hey, Diego here. Got your GPS pin and roadside notes with ${quote.originPharmacy.shortNameEn} — I’ll ping you the minute the moto leaves.`,
    });
  };

  const handleConfirmOptimistic = () => {
    const id = `FLF-${Math.floor(1000 + Math.random() * 9000)}`;
    recordOrder({
      id,
      createdAt: new Date().toLocaleTimeString(),
      destinationName: customGpsPin ? customGpsPin.label : getDestName(destination, lang),
      destId: customGpsPin ? undefined : destination.id,
      distanceKm: quote.distanceKm,
      deliveryFeeUsd: quote.feeUsd,
      subtotalUsd: cartSubtotalUsd,
      totalUsd,
      paymentMethod,
      routedPharmacyId: quote.originPharmacy.id,
      routedPharmacyName: getPharmacyShortName(quote.originPharmacy, lang),
      itemSummary: buildItemLines(lang).replace(/\n/g, ' · '),
      lines: cart.map((c) => ({ productId: c.productId, unit: c.unit, quantity: c.quantity })),
      landmarkNote: deliveryNote.trim() || undefined,
      gpsCoords: customGpsPin ? customGpsPin.coords : coords,
      status: 'pending',
    });
    setSubmittedOrderId(id);
    clearCart();
    showToast(
      isEs
        ? `Pedido ${id} asignado a ${quote.originPharmacy.shortName}.`
        : `Order ${id} routed to ${quote.originPharmacy.shortNameEn}.`
    );
  };

  return (
    <NativeDialog
      open={checkoutOpen}
      onClose={() => {
        setCheckoutOpen(false);
        setSubmittedOrderId(null);
      }}
      title={isEs ? 'Tu Pedido y Envío en Moto' : 'Your Order & Moto Dispatch'}
      subtitle={
        isEs
          ? 'Enrutamiento inteligente a la farmacia con stock · $1 (≤5 km) o $2 (>5 km)'
          : 'Smart routing to nearest stocked pharmacy · $1 (≤5 km) or $2 (>5 km)'
      }
    >
      {submittedOrderId ? (
        <div className="space-y-4 py-2">
          <div className="rounded-2xl border border-[var(--a-accent)]/30 bg-[var(--a-blue-soft)] p-5">
            <p className="flex items-center gap-2 font-semibold text-[var(--a-accent-text)]">
              <CheckCircle2 className="h-5 w-5 text-[var(--a-leaf)]" aria-hidden="true" />
              <span>
                {isEs
                  ? `¡Pedido ${submittedOrderId} confirmado en la ruta de hoy!`
                  : `Order ${submittedOrderId} confirmed for today’s dispatch!`}
              </span>
            </p>
            <p className="mt-2 text-sm text-[var(--a-ink)]">
              {isEs
                ? `Notificamos a ${quote.originPharmacy.name}. Salida estimada: ${quote.estimatedDispatchWindowEs}.`
                : `Notified ${quote.originPharmacy.nameEn}. Estimated dispatch: ${quote.estimatedDispatchWindowEn}.`}
            </p>
          </div>

          <button
            type="button"
            onClick={launchWhatsAppDemo}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-leaf)] px-5 text-sm font-semibold text-white hover:bg-[var(--a-leaf-hover)]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>
              {isEs ? 'Ver seguimiento en WhatsApp Demo' : 'Open tracking in WhatsApp Demo'}
            </span>
          </button>
        </div>
      ) : cart.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-base font-medium text-[var(--a-ink)]">
            {isEs ? 'Tu pedido aún está vacío.' : 'Your order is empty.'}
          </p>
          <p className="mt-1 text-sm text-[var(--a-muted)]">
            {isEs
              ? 'Agrega 1 pastilla, 1 blíster o 1 caja desde la tienda o el asistente de síntomas.'
              : 'Add a single pill, 10-blister, or full box from the storefront or symptom assistant.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Cart Items */}
          <div className="divide-y divide-[var(--a-rule)] border-y border-[var(--a-rule)]">
            {cart.map((item) => {
              const prod = inventory.find((p) => p.id === item.productId);
              if (!prod) return null;
              const unitPrice = getUnitPrice(prod, item.unit);
              const unitLabel =
                item.unit === 'unit'
                  ? isEs
                    ? prod.unitLabelEs
                    : prod.unitLabelEn
                  : item.unit === 'blister'
                    ? isEs
                      ? prod.blisterLabelEs
                      : prod.blisterLabelEn
                    : isEs
                      ? prod.boxLabelEs
                      : prod.boxLabelEn;

              return (
                <div
                  key={`${item.productId}-${item.unit}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--a-ink)]">
                      {isEs ? prod.nameEs : prod.nameEn}
                    </p>
                    <p className="font-num text-xs text-[var(--a-muted)]">
                      {unitLabel} · ${unitPrice.toFixed(2)} {isEs ? 'c/u' : 'each'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.unit, -1)}
                      aria-label={isEs ? 'Reducir cantidad' : 'Decrease quantity'}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)]"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="font-num w-7 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.unit, 1)}
                      aria-label={isEs ? 'Aumentar cantidad' : 'Increase quantity'}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Destination, GPS Pin, Estimated Arrival & Roadside Landmark (no formal address required) */}
          <div className="space-y-3 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="checkout-dest" className="flex items-center gap-1.5 text-sm font-semibold text-[var(--a-accent-text)]">
                <Bike className="h-4 w-4 text-[var(--a-leaf)]" aria-hidden="true" />
                <span>{isEs ? 'Dónde entregamos (sin necesitar dirección)' : 'Where to deliver (no street address needed)'}</span>
              </label>
              <span
                data-testid="checkout-eta-badge"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-yellow-soft)] px-3 py-1 text-xs font-bold text-[var(--a-yellow-ink)]"
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEs ? eta.shortEs : eta.shortEn}</span>
              </span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                id="checkout-dest"
                value={selectedDestId}
                onChange={(e) => {
                  setCustomGpsPin(null);
                  setSelectedDestId(e.target.value);
                }}
                className="h-11 flex-1 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-sm font-semibold text-[var(--a-ink)]"
              >
                {DELIVERY_DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {getDestName(d, lang)}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleUseGpsInCheckout}
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-3.5 text-xs font-semibold text-white hover:bg-[var(--a-accent-fill-hover)]"
                >
                  <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEs ? 'Mi GPS' : 'Phone GPS'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPinMap((s) => !s)}
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5 text-xs font-semibold text-[var(--a-ink)] hover:border-[var(--a-accent)]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[var(--a-clay)]" aria-hidden="true" />
                  <span>{isEs ? 'Fijar pin' : 'Drop pin'}</span>
                </button>
              </div>
            </div>

            {showPinMap || customGpsPin ? (
              <div className="overflow-hidden rounded-xl border border-[var(--a-rule)] bg-[#FCFAF6]">
                <svg
                  viewBox="0 0 320 165"
                  onClick={handleCheckoutMapClick}
                  role="img"
                  aria-label={isEs ? 'Toca para fijar pin GPS de entrega' : 'Tap to drop delivery GPS pin'}
                  className="h-36 w-full cursor-crosshair select-none"
                >
                  <rect width="320" height="165" fill="#F6F1E8" />
                  <path d="M 0 130 Q 140 154, 320 138 L 320 165 L 0 165 Z" fill="#CDEBE4" />
                  <text x="14" y="154" fontSize="10" fill="#0D6B64" fontWeight="600">
                    {isEs ? 'Costa · Acajutla' : 'Coast · Acajutla'}
                  </text>
                  <text x="225" y="24" fontSize="10" fill="#2A2420" fontWeight="600">
                    Santa Ana
                  </text>
                  <text x="142" y="80" fontSize="10" fill="#0F766E" fontWeight="700">
                    Salcoatitán
                  </text>
                  <text x="34" y="56" fontSize="10" fill="#2A2420" fontWeight="600">
                    Ataco / Juayúa
                  </text>
                  <circle cx={pinPt.x} cy={pinPt.y} r="10" fill="#B8492B" fillOpacity="0.24" />
                  <circle cx={pinPt.x} cy={pinPt.y} r="5" fill="#B8492B" stroke="#FFFFFF" strokeWidth="2" />
                </svg>
                <div className="flex items-center justify-between border-t border-[var(--a-rule)] bg-[var(--a-well)] px-3 py-1.5 text-xs text-[var(--a-muted)]">
                  <span>
                    {customGpsPin ? customGpsPin.label : isEs ? 'Toca cualquier punto del mapa' : 'Tap anywhere on the map'}
                  </span>
                  <span className="font-num">
                    {coords.lat.toFixed(3)}°N, {Math.abs(coords.lng).toFixed(3)}°W
                  </span>
                </div>
              </div>
            ) : null}

            <div>
              <label htmlFor="order-note" className="block text-xs font-semibold text-[var(--a-ink)]">
                {isEs
                  ? 'Señas / referencia para el motorista (carretera, tienda, árbol o portón)'
                  : 'Roadside landmark / directions (highway km, tienda, tree, or gate color)'}
              </label>
              <textarea
                id="order-note"
                data-testid="checkout-landmark-input"
                rows={2}
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder={
                  isEs
                    ? 'Ej: Km 84 carretera a Juayúa, portón de lámina verde frente al palo de mango, sobre cerrado'
                    : 'e.g. Km 84 road to Juayúa, green tin gate by the mango tree, plain sealed pack'
                }
                className="mt-1.5 w-full rounded-xl border border-[var(--a-rule)] bg-[var(--a-well)] p-3 text-sm text-[var(--a-ink)]"
              />
            </div>

            <div className="space-y-0.5 text-xs text-[var(--a-muted)]">
              <p>
                {isEs ? 'Enrutado desde:' : 'Routed from:'}{' '}
                <strong className="text-[var(--a-ink)]">
                  {getPharmacyShortName(quote.originPharmacy, lang)}
                </strong>{' '}
                ·{' '}
                <span className="font-num font-bold text-[var(--a-accent-text)]">
                  {quote.distanceKm.toFixed(1)} km → ${quote.feeUsd.toFixed(2)}
                </span>
              </p>
              <p className="font-medium text-[var(--a-ink)]">
                {isEs ? 'Llegada estimada:' : 'Estimated arrival:'} {isEs ? eta.fullEs : eta.fullEn}
              </p>
            </div>
          </div>

          {/* Payment Method: USD or Bitcoin */}
          <div>
            <p className="text-sm font-semibold text-[var(--a-ink)]">
              {isEs ? 'Método de pago (USD o Bitcoin)' : 'Payment Method (USD or Bitcoin)'}
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                {
                  id: 'usd-cash' as const,
                  label: isEs ? 'USD Efectivo' : 'USD Cash',
                  icon: <DollarSign className="h-4 w-4" aria-hidden="true" />,
                },
                {
                  id: 'usd-transfer' as const,
                  label: isEs ? 'Transferencia USD' : 'USD Transfer',
                  icon: <DollarSign className="h-4 w-4" aria-hidden="true" />,
                },
                {
                  id: 'btc-lightning' as const,
                  label: 'Bitcoin / LN',
                  icon: <Bitcoin className="h-4 w-4" aria-hidden="true" />,
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border text-xs font-semibold transition-colors ${
                    paymentMethod === m.id
                      ? m.id === 'btc-lightning'
                        ? 'border-[var(--a-yellow-border)] bg-[var(--a-yellow-soft)] text-[var(--a-yellow-ink)]'
                        : 'border-[var(--a-accent)] bg-[var(--a-accent-fill)] text-white'
                      : 'border-[var(--a-rule)] bg-[var(--a-surface)] text-[var(--a-ink)]'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            {paymentMethod === 'btc-lightning' ? (
              <div className="mt-3 flex flex-col items-center gap-3 rounded-xl border border-[var(--a-yellow-border)] bg-[var(--a-yellow-soft)] p-4 sm:flex-row">
                {btcQrUrl ? (
                  <img
                    src={btcQrUrl}
                    alt="Bitcoin payment QR code"
                    className="h-28 w-28 rounded-lg border border-[var(--a-rule)] bg-white p-1"
                  />
                ) : null}
                <div className="text-center sm:text-left">
                  <p className="font-num text-sm font-bold text-[var(--a-ink)]">
                    ~{totalSats.toLocaleString()} sats (${totalUsd.toFixed(2)} USD)
                  </p>
                  <p className="mt-1 text-xs text-[var(--a-yellow-ink)]">
                    {isEs
                      ? 'Demo de factura Bitcoin / Lightning sin comisiones bancarias para El Salvador.'
                      : 'Bitcoin / Lightning invoice preview for zero-friction settlement in El Salvador.'}
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          {/* Totals & Actions */}
          <div className="space-y-2 border-t border-[var(--a-rule)] pt-4">
            <div className="flex justify-between text-sm text-[var(--a-muted)]">
              <span>{isEs ? 'Subtotal medicinas' : 'Medicine subtotal'}</span>
              <span className="font-num">${cartSubtotalUsd.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-[var(--a-muted)]">
              <span>
                {isEs
                  ? `Envío moto (${quote.distanceKm.toFixed(1)} km)`
                  : `Moto delivery (${quote.distanceKm.toFixed(1)} km)`}
              </span>
              <span className="font-num">${quote.feeUsd.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-[var(--a-ink)]">
              <span>Total</span>
              <span className="font-num">${totalUsd.toFixed(2)} USD</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleConfirmOptimistic}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-sm font-semibold text-white hover:bg-[var(--a-accent-fill-hover)]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isEs ? 'Confirmar Despacho Hoy' : 'Confirm Today’s Dispatch'}</span>
              </button>

              <button
                type="button"
                onClick={launchWhatsAppDemo}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--a-leaf)]/40 bg-[var(--a-leaf-soft)] px-5 text-sm font-semibold text-[var(--a-leaf-text)] hover:bg-[var(--a-leaf)] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{isEs ? 'Simular Pedido en WhatsApp' : 'Simulate Order in WhatsApp'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </NativeDialog>
  );
}
