'use client';

import React from 'react';
import { MessageCircle, Printer } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { PHARMACY_NETWORK } from '@/lib/geo-delivery';
import { NativeDialog } from './NativeDialog';

export function WhatsAppPdfDialog() {
  const { lang, inventory, pdfCatalogOpen, setPdfCatalogOpen } = useAppState();
  const isEs = lang === 'es';

  const shareSummaryText = encodeURIComponent(
    isEs
      ? `❀ Catálogo Actualizado — Farmacias Las Flores (Salcoatitán y Ruta de las Flores)\n• Melatonina 5mg, Vitamina D3, Magnesio, Yodo, Atarax, Suero Oral y más.\n• Compra por 1 Pastilla, 1 Blíster o 1 Caja.\n• Envío moto $1 (≤5 km) / $2 (>5 km). ¡Escríbenos aquí!`
      : `❀ Updated Visual Catalog — Farmacias Las Flores (Salcoatitán & Ruta de las Flores)\n• Melatonin, Vitamin D3, Magnesium, Iodine, Atarax, Oral Electrolytes & more.\n• Single pill, 10-blister, or full box. Moto delivery $1 (≤5 km) / $2 (>5 km).`
  );

  return (
    <NativeDialog
      open={pdfCatalogOpen}
      onClose={() => setPdfCatalogOpen(false)}
      title={
        isEs
          ? 'Catálogo Visual PDF para WhatsApp'
          : 'WhatsApp Picture PDF Catalog'
      }
      subtitle={
        isEs
          ? 'Diseñado para el hábito real de clientes locales que prefieren ver fotos y precios claros en PDF por WhatsApp.'
          : 'Formatted for local customers who prefer scrolling picture PDF catalogs inside WhatsApp.'
      }
    >
      <div className="space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-3.5">
          <p className="text-xs text-[var(--a-muted)]">
            {isEs
              ? 'Guarda como PDF en tu celular o compártelo directo al chat de clientes y tiendas.'
              : 'Save as PDF on your phone or share straight into WhatsApp customer chats.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-4 text-xs font-semibold text-[var(--a-accent-fg)]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{isEs ? 'Imprimir / Guardar PDF' : 'Print / Save PDF'}</span>
            </button>
            <a
              href={`https://wa.me/${PHARMACY_NETWORK[0].whatsappPhone}?text=${shareSummaryText}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-xs font-semibold text-[var(--a-ink)]"
            >
              <MessageCircle className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
              <span>{isEs ? 'Compartir en WhatsApp' : 'Share on WhatsApp'}</span>
            </a>
          </div>
        </div>

        {/* Printable Visual Picture Sheet */}
        <div className="print-only-catalog rounded-2xl border border-[var(--a-rule)] bg-white p-5 text-[#111827]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1B5E3A] pb-3">
            <div>
              <p className="font-display text-2xl font-bold text-[#14532D]">
                ❀ Farmacias Las Flores — Catálogo Hoy
              </p>
              <p className="text-xs text-[#4B5563]">
                Salcoatitán · Santa Catarina Masahuat · Juayúa · Nahuizalco · Envío $1 (≤5 km) / $2 (&gt;5 km)
              </p>
            </div>
            <div className="font-code rounded-lg bg-[#DCEBE0] px-3 py-1.5 text-xs font-bold text-[#14532D]">
              WhatsApp Diego: +503 7000-1234
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {inventory.map((prod) => (
              <div
                key={prod.id}
                className="flex items-start gap-3 rounded-xl border border-black/12 p-3"
              >
                <img
                  src={prod.imageUrl}
                  alt={isEs ? prod.nameEs : prod.nameEn}
                  className="h-16 w-16 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-snug text-[#111827]">
                    {isEs ? prod.nameEs : prod.nameEn}
                  </p>
                  <p className="text-xs text-[#4B5563]">{prod.dosage}</p>
                  <div className="font-code mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs font-semibold text-[#14532D]">
                    <span>U: ${prod.priceUnit.toFixed(2)}</span>
                    <span>Bl: ${prod.priceBlister.toFixed(2)}</span>
                    <span>Caja: ${prod.priceBox.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </NativeDialog>
  );
}
