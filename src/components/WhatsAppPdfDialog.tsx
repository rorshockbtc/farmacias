'use client';

import React from 'react';
import { MessageCircle, Printer } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { localizeDosage } from '@/lib/med-localization';
import { FlowerMark } from './BloomField';
import { NativeDialog } from './NativeDialog';

export function WhatsAppPdfDialog() {
  const { lang, inventory, pdfCatalogOpen, setPdfCatalogOpen, openWhatsAppSim } = useAppState();
  const isEs = lang === 'es';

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
          ? 'Pensado para clientes locales que prefieren ver fotos y precios claros en un PDF por WhatsApp.'
          : 'Formatted for local customers who prefer scrolling picture PDF catalogs directly inside WhatsApp.'
      }
    >
      <div className="space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-3.5">
          <p className="text-xs text-[var(--a-muted)]">
            {isEs
              ? 'Guarda como PDF en tu celular o prueba cómo lo recibe un cliente en WhatsApp.'
              : 'Save as PDF on your phone or preview how customers receive it in WhatsApp.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-4 text-xs font-semibold text-white hover:bg-[var(--a-accent-fill-hover)]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{isEs ? 'Imprimir / Guardar PDF' : 'Print / Save PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPdfCatalogOpen(false);
                openWhatsAppSim({
                  titleEs: 'Envío de Catálogo PDF · WhatsApp Demo',
                  titleEn: 'Visual PDF Share · WhatsApp Demo',
                  customerMessageEs: 'Hola, ¿me pueden mandar el PDF con fotos de las medicinas que tienen hoy?',
                  customerMessageEn: 'Hi, can you send me the picture PDF of all medicines in stock today?',
                  botReplyEs: '¡Claro! Aquí va el catálogo actualizado con precios por pastilla, blíster y caja en Occidente de El Salvador. Envío $1 (≤5 km) o $2 (>5 km).',
                  botReplyEn: 'Of course! Here is today’s illustrated catalog with pill, blister, and full-box pricing across Western El Salvador. Delivery $1 (≤5 km) or $2 (>5 km).',
                  diegoNoteEs: 'Si necesitas algo de especialidad que no aparece en el PDF, mándanos tu ubicación y te lo conseguimos bajo pedido.',
                  diegoNoteEn: 'If you need a specialty medicine not shown in the PDF, drop your pin and we can source it on demand.',
                  includePdfCard: true,
                });
              }}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule-strong)] bg-[var(--a-well)] px-4 text-xs font-semibold text-[var(--a-ink)] transition-colors hover:border-[var(--a-accent)] hover:text-[var(--a-accent-text)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{isEs ? 'Simular Envío en WhatsApp' : 'Preview in WhatsApp Demo'}</span>
            </button>
          </div>
        </div>

        {/* Printable Visual Picture Sheet */}
        <div className="print-only-catalog rounded-2xl border border-[var(--a-rule)] bg-white p-5 text-[#111827]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-[#0F766E] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <FlowerMark size={28} />
                <p className="font-display text-2xl font-bold text-[#0D6B64]">
                  {isEs ? 'Farmacias Las Flores — Catálogo Hoy' : 'Farmacias Las Flores — Today’s Catalog'}
                </p>
              </div>
              <p className="mt-1 text-xs text-[#6B6058]">
                {isEs
                  ? 'Salcoatitán · Sonsonate Norte · Ataco · Acajutla · Ahuachapán · Santa Ana · Envío $1 (≤5 km) / $2 (>5 km)'
                  : 'Salcoatitán · Sonsonate Norte · Ataco · Acajutla · Ahuachapán · Santa Ana · Delivery $1 (≤5 km) / $2 (>5 km)'}
              </p>
            </div>
            <div className="font-num rounded-full bg-[#FDF1D6] px-3 py-1 text-xs font-bold text-[#7A5200] ring-1 ring-[#E7A93A]">
              {isEs ? 'Catálogo WhatsApp · Actualizado hoy' : 'WhatsApp Catalog · Updated today'}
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
                  <p className="text-xs text-[#4B5563]">{localizeDosage(prod.dosage, lang)}</p>
                  <div className="font-num mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs font-bold text-[#0D6B64]">
                    <span>{isEs ? 'U:' : '1x:'} ${prod.priceUnit.toFixed(2)}</span>
                    <span>{isEs ? 'Bl:' : 'Blister:'} ${prod.priceBlister.toFixed(2)}</span>
                    <span className="text-[#3A722A]">
                      {isEs ? 'Caja:' : 'Box:'} ${prod.priceBox.toFixed(2)}
                    </span>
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
