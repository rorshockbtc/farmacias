'use client';

import React, { useEffect, useState } from 'react';
import { CheckCheck, FileText, Send } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { NativeDialog } from './NativeDialog';

interface SimMsg {
  id: string;
  sender: 'customer' | 'bot' | 'diego';
  text: string;
  time: string;
}

export function WhatsAppSimDialog() {
  const { lang, whatsAppSim, closeWhatsAppSim, setPdfCatalogOpen } = useAppState();
  const isEs = lang === 'es';
  const [extraMessages, setExtraMessages] = useState<SimMsg[]>([]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    setExtraMessages([]);
    setDraft('');
  }, [whatsAppSim]);

  if (!whatsAppSim) {
    return null;
  }

  const baseMessages: SimMsg[] = [
    {
      id: 'm1',
      sender: 'customer',
      text: isEs ? whatsAppSim.customerMessageEs : whatsAppSim.customerMessageEn,
      time: '14:12',
    },
    {
      id: 'm2',
      sender: 'bot',
      text: isEs ? whatsAppSim.botReplyEs : whatsAppSim.botReplyEn,
      time: '14:12',
    },
    {
      id: 'm3',
      sender: 'diego',
      text: isEs ? whatsAppSim.diegoNoteEs : whatsAppSim.diegoNoteEn,
      time: '14:14',
    },
  ];

  const allMessages = [...baseMessages, ...extraMessages];

  const sendSimulatedReply = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const replyText = isEs
      ? `¡Perfecto! Quedó confirmado en la ruta de hoy. Te enviaremos aviso aquí mismo cuando salga el mensajero (Demo PoC — WhatsApp Business real se activará al configurar Facebook Developer).`
      : `Perfect! Confirmed on today’s regional dispatch wave. You’ll receive a WhatsApp ping here as soon as the courier heads out (PoC simulation — live WhatsApp Cloud API connects once Facebook Developer is set up).`;

    setExtraMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'customer', text: trimmed, time: '14:15' },
      { id: `d-${Date.now() + 1}`, sender: 'diego', text: replyText, time: '14:15' },
    ]);
    setDraft('');
  };

  const quickReplies = isEs
    ? ['Sí, confirmar entrega hoy', 'Prefiero pagar en Bitcoin', '¿Me mandas el catálogo PDF con fotos?']
    : ['Yes, confirm delivery today', 'I prefer to pay with Bitcoin', 'Can you send the photo PDF catalog?'];

  return (
    <NativeDialog
      open={Boolean(whatsAppSim)}
      onClose={closeWhatsAppSim}
      title={isEs ? whatsAppSim.titleEs : whatsAppSim.titleEn}
      subtitle={
        isEs
          ? 'Vista simulada de WhatsApp Business (sin número real todavía — lista para conectar Facebook Developer)'
          : 'Simulated WhatsApp Business experience (demo view prior to Facebook Developer & business setup)'
      }
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[#EFEAE2]">
        {/* Realistic WhatsApp-style header bar */}
        <div className="flex items-center justify-between gap-3 bg-[var(--a-accent-fill)] px-4 py-3 text-white">
          <div className="flex items-center gap-2.5">
            <span className="font-mark inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--a-pink)] text-lg font-extrabold text-white">
              ❀
            </span>
            <div>
              <p className="text-sm font-semibold leading-tight">
                Farmacias Las Flores · Bot + Diego
              </p>
              <p className="text-xs text-white/85">
                {isEs ? 'En línea · Red Occidental El Salvador (Demo)' : 'Online · Western El Salvador Router (Demo)'}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[var(--a-yellow-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--a-yellow-ink)]">
            {isEs ? 'Simulador' : 'Sandbox'}
          </span>
        </div>

        {/* Chat transcript */}
        <div className="max-h-80 space-y-3 overflow-y-auto p-4">
          {allMessages.map((msg) => {
            const isCust = msg.sender === 'customer';
            return (
              <div
                key={msg.id}
                className={`flex ${isCust ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                    isCust
                      ? 'rounded-tr-sm bg-[var(--a-blue-soft)] text-[var(--a-ink)]'
                      : 'rounded-tl-sm bg-white text-[var(--a-ink)]'
                  }`}
                >
                  {!isCust ? (
                    <p
                      className={`mb-1 text-xs font-bold ${
                        msg.sender === 'bot' ? 'text-[var(--a-accent-text)]' : 'text-[var(--a-pink-text)]'
                      }`}
                    >
                      {msg.sender === 'bot'
                        ? isEs
                          ? 'Asistente Automático Las Flores'
                          : 'Las Flores Automated Bot'
                        : isEs
                          ? 'Diego · Orquestador (Salcoatitán)'
                          : 'Diego · Regional Orchestrator (Salcoatitán)'}
                    </p>
                  ) : null}
                  <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                  <p className="font-num mt-1 flex items-center justify-end gap-1 text-xs text-[var(--a-muted)]">
                    <span>{msg.time}</span>
                    {isCust ? <CheckCheck className="h-3.5 w-3.5 text-[var(--a-accent)]" aria-hidden="true" /> : null}
                  </p>
                </div>
              </div>
            );
          })}

          {whatsAppSim.includePdfCard ? (
            <div className="flex justify-start">
              <button
                type="button"
                onClick={() => {
                  closeWhatsAppSim();
                  setPdfCatalogOpen(true);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[var(--a-accent)]/30 bg-white px-4 py-3 text-left shadow-xs hover:bg-[var(--a-blue-soft)]"
              >
                <FileText className="h-7 w-7 shrink-0 text-[var(--a-pink)]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-[#111827]">
                    Catalogo_Farmacias_Las_Flores_Hoy.pdf
                  </p>
                  <p className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Tocar para abrir vista previa PDF con fotos' : 'Tap to open visual photo PDF preview'}
                  </p>
                </div>
              </button>
            </div>
          ) : null}
        </div>

        {/* Quick-reply pills + input */}
        <div className="border-t border-black/10 bg-[#F7F4EE] p-3">
          <div className="flex flex-wrap gap-1.5 pb-2.5">
            {quickReplies.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => sendSimulatedReply(qr)}
                className="min-h-[44px] cursor-pointer rounded-full border border-[var(--a-rule)] bg-white px-3 text-xs font-semibold text-[var(--a-ink)] hover:border-[var(--a-accent)] hover:text-[var(--a-accent-text)]"
              >
                {qr}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendSimulatedReply(draft);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={isEs ? 'Escribe un mensaje de prueba...' : 'Type a test WhatsApp message...'}
              className="h-11 flex-1 rounded-full border border-[var(--a-rule)] bg-white px-4 text-sm text-[var(--a-ink)]"
            />
            <button
              type="submit"
              aria-label={isEs ? 'Enviar' : 'Send'}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--a-accent-fill)] text-white hover:bg-[var(--a-accent-fill-hover)]"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </NativeDialog>
  );
}
