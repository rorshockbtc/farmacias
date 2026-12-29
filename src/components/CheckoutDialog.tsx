'use client';

import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Bike,
  Bitcoin,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import {
  DELIVERY_DESTINATIONS,
  PHARMACY_NETWORK,
  routeOrderToNearestHub,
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
    checkoutOpen,
    setCheckoutOpen,
    recordOrder,
    showToast,
  } = useAppState();

  const isEs = lang === 'es';
  const [paymentMethod, setPaymentMethod] = useState<'usd-cash' | 'usd-transfer' | 'btc-lightning'>(
    'usd-cash'
  );
  const [customerNote, setCustomerNote] = useState('');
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

  const totalUsd = Math.round((cartSubtotalUsd + (cart.length > 0 ? quote.feeUsd : 0)) * 100) / 100;
  // Approximate illustrative sats conversion ($95,000 / BTC -> ~1,053 sats per $1)
  const totalSats = Math.max(1000, Math.round(totalUsd * 1053));

  useEffect(() => {
    if (paymentMethod !== 'btc-lightning' || !checkoutOpen) return;
    const uri = `bitcoin:bc1qfarmaciaslasfloressalcoatitan0000demo?amount=${(totalUsd / 95000).toFixed(6)}&label=FarmaciasLasFlores`;
    QRCode.toDataURL(uri, { width: 180, margin: 1, color: { dark: '#111827', light: '#FAF8F5' } })
      .then((url) => setBtcQrUrl(url))
      .catch(() => setBtcQrUrl(''));
  }, [paymentMethod, checkoutOpen, totalUsd]);

  const itemLines = cart
    .map((item) => {
      const prod = inventory.find((p) => p.id === item.productId);
      if (!prod) return null;
      const unitLbl =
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
      const price = getUnitPrice(prod, item.unit) * item.quantity;
      return `• ${item.quantity}× ${isEs ? prod.nameEs : prod.nameEn} (${unitLbl}) — $${price.toFixed(2)}`;
    })
    .filter(Boolean)
    .join('\n');

  const whatsappText = isEs
    ? `Hola Diego (Farmacias Las Flores ❀), quiero confirmar este pedido:\n${itemLines || '• Consulta de stock'}\n\nDestino: ${customGpsPin ? customGpsPin.label : destination.name} (${quote.distanceKm.toFixed(1)} km)\nFarmacia enrutada: ${quote.originPharmacy.shortName}\nEnvío moto: $${quote.feeUsd.toFixed(2)}\nTotal: $${totalUsd.toFixed(2)} (${paymentMethod === 'btc-lightning' ? `Bitcoin ~${totalSats.toLocaleString()} sats` : paymentMethod === 'usd-transfer' ? 'USD Transferencia' : 'USD Efectivo contra entrega'})${customerNote ? `\nNota: ${customerNote}` : ''}`
    : `Hi Diego (Farmacias Las Flores ❀), I’d like to place this order:\n${itemLines || '• Stock inquiry'}\n\nDestination: ${customGpsPin ? customGpsPin.label : destination.name} (${quote.distanceKm.toFixed(1)} km)\nRouted pharmacy: ${quote.originPharmacy.shortName}\nMoto delivery: $${quote.feeUsd.toFixed(2)}\nTotal: $${totalUsd.toFixed(2)} (${paymentMethod === 'btc-lightning' ? `Bitcoin ~${totalSats.toLocaleString()} sats` : 'USD'})${customerNote ? `\nNote: ${customerNote}` : ''}`;

  const whatsappUrl = `https://wa.me/${PHARMACY_NETWORK[0].whatsappPhone}?text=${encodeURIComponent(whatsappText)}`;

  const handleConfirmOptimistic = () => {
    const id = `FLF-${Math.floor(1000 + Math.random() * 9000)}`;
    recordOrder({
      id,
      createdAt: new Date().toLocaleTimeString(),
      destinationName: customGpsPin ? customGpsPin.label : destination.name,
      distanceKm: quote.distanceKm,
      deliveryFeeUsd: quote.feeUsd,
      subtotalUsd: cartSubtotalUsd,
      totalUsd,
      paymentMethod,
      routedPharmacyName: quote.originPharmacy.shortName,
      itemSummary: itemLines.replace(/\n/g, ' · '),
    });
    setSubmittedOrderId(id);
    clearCart();
    showToast(
      isEs
        ? `Pedido ${id} enrutado con éxito a ${quote.originPharmacy.shortName}.`
        : `Order ${id} optimistically routed to ${quote.originPharmacy.shortName}.`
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
          <div className="rounded-2xl border border-[var(--a-accent)]/30 bg-[var(--wc-sage-soft)] p-5">
            <p className="flex items-center gap-2 font-semibold text-[var(--a-accent-text)]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span>
                {isEs
                  ? `¡Pedido ${submittedOrderId} confirmado en la ruta de hoy!`
                  : `Order ${submittedOrderId} confirmed for today’s dispatch!`}
              </span>
            </p>
            <p className="mt-2 text-sm text-[var(--a-ink)]">
              {isEs
                ? `El router de Diego notificó a ${quote.originPharmacy.name}. Entrega optimista confirmada en ventana ${quote.estimatedDispatchWindowEs}.`
                : `Diego’s router notified ${quote.originPharmacy.name}. Optimistic delivery scheduled via ${quote.estimatedDispatchWindowEn}.`}
            </p>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-sm font-semibold text-[var(--a-accent-fg)]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{isEs ? 'Abrir copia en WhatsApp con Diego' : 'Open copy in WhatsApp with Diego'}</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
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
                    <p className="font-code text-xs text-[var(--a-muted)]">
                      {unitLabel} · ${unitPrice.toFixed(2)} c/u
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.unit, -1)}
                      aria-label="Decrease quantity"
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)]"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="font-code w-7 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.unit, 1)}
                      aria-label="Increase quantity"
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Destination & 5 km Radius Delivery Selector */}
          <div className="space-y-2.5 rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-4">
            <label htmlFor="checkout-dest" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--a-muted)]">
              <Bike className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
              <span>{isEs ? 'Destino de entrega (Radio 5 km)' : 'Delivery Destination (5 km Radius)'}</span>
            </label>
            <select
              id="checkout-dest"
              value={selectedDestId}
              onChange={(e) => setSelectedDestId(e.target.value)}
              className="h-11 w-full rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-sm font-semibold text-[var(--a-ink)]"
            >
              {DELIVERY_DESTINATIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-[var(--a-muted)]">
              {isEs ? 'Enrutado desde:' : 'Routed from:'}{' '}
              <strong className="text-[var(--a-ink)]">{quote.originPharmacy.shortName}</strong> ·{' '}
              <span className="font-code font-semibold text-[var(--a-accent-text)]">
                {quote.distanceKm.toFixed(1)} km → ${quote.feeUsd.toFixed(2)}
              </span>
            </p>
          </div>

          {/* Payment Method: USD or Bitcoin */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--a-muted)]">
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
                  icon: <Bitcoin className="h-4 w-4 text-[var(--wc-terracotta)]" aria-hidden="true" />,
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border text-xs font-semibold transition-colors ${
                    paymentMethod === m.id
                      ? 'border-[var(--a-accent)] bg-[var(--a-accent-fill)] text-[var(--a-accent-fg)]'
                      : 'border-[var(--a-rule)] bg-[var(--a-surface)] text-[var(--a-ink)]'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            {paymentMethod === 'btc-lightning' ? (
              <div className="mt-3 flex flex-col items-center gap-3 rounded-xl border border-[var(--wc-terracotta)]/30 bg-[var(--wc-ochre-soft)] p-4 sm:flex-row">
                {btcQrUrl ? (
                  <img
                    src={btcQrUrl}
                    alt="Bitcoin payment QR code"
                    className="h-28 w-28 rounded-lg border border-[var(--a-rule)] bg-white p-1"
                  />
                ) : null}
                <div className="text-center sm:text-left">
                  <p className="font-code text-sm font-bold text-[var(--a-ink)]">
                    ~{totalSats.toLocaleString()} sats (${totalUsd.toFixed(2)} USD)
                  </p>
                  <p className="mt-1 text-xs text-[var(--a-muted)]">
                    {isEs
                      ? 'Demo de factura Bitcoin / Lightning sin comisiones bancarias para El Salvador.'
                      : 'Bitcoin / Lightning invoice preview for zero-friction settlement in El Salvador.'}
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          {/* Optional note / WhatsApp preview */}
          <div>
            <label htmlFor="order-note" className="block text-xs font-semibold uppercase tracking-wider text-[var(--a-muted)]">
              {isEs ? 'Referencia / Empaque discreto (opcional)' : 'Landmark / Discreet note (optional)'}
            </label>
            <input
              id="order-note"
              type="text"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder={isEs ? 'Ej: Portón verde frente al parque, sobre cerrado' : 'e.g. Green gate by town square, plain envelope'}
              className="mt-1.5 h-11 w-full rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-4 text-sm text-[var(--a-ink)]"
            />
          </div>

          {/* Totals & Actions */}
          <div className="space-y-2 border-t border-[var(--a-rule)] pt-4">
            <div className="flex justify-between text-sm text-[var(--a-muted)]">
              <span>{isEs ? 'Subtotal medicinas' : 'Medicine subtotal'}</span>
              <span className="font-code">${cartSubtotalUsd.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-[var(--a-muted)]">
              <span>
                {isEs ? `Envío moto (${quote.distanceKm.toFixed(1)} km)` : `Moto delivery (${quote.distanceKm.toFixed(1)} km)`}
              </span>
              <span className="font-code">${quote.feeUsd.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-[var(--a-ink)]">
              <span>Total</span>
              <span className="font-code">${totalUsd.toFixed(2)} USD</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleConfirmOptimistic}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-sm font-semibold text-[var(--a-accent-fg)] hover:bg-[var(--a-accent-fill-hover)]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isEs ? 'Confirmar Despacho Hoy' : 'Confirm Today’s Dispatch'}</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-5 text-sm font-semibold text-[var(--a-ink)] hover:bg-[var(--a-bg)]"
              >
                <MessageCircle className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
                <span>{isEs ? 'Pedir por WhatsApp a Diego' : 'Send via WhatsApp to Diego'}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </NativeDialog>
  );
}
