import { NextResponse } from 'next/server';
import { callGeminiCascade, extractJsonBlock } from '@/lib/gemini-server';
import { SEED_INVENTORY, type MedicineProduct } from '@/lib/seed-inventory';
import { evaluateSymptomTriage, type SupportedLang } from '@/lib/triage-engine';

interface ChatPayload {
  message?: string;
  language?: SupportedLang;
  role?: 'patient' | 'doctor';
  inventory?: MedicineProduct[];
  history?: { role: string; text: string }[];
}

interface GeminiTriageJson {
  reply?: string;
  possibleCauses?: string[];
  redFlagWarning?: string;
  recommendedProductIds?: string[];
  urgency?: 'routine' | 'monitor' | 'doctor-now';
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ChatPayload;
    const message = (body.message || '').trim().slice(0, 1400);
    const language: SupportedLang = body.language === 'en' ? 'en' : 'es';
    const userRole = body.role === 'doctor' ? 'doctor' : 'patient';
    const inventory =
      Array.isArray(body.inventory) && body.inventory.length > 0
        ? body.inventory
        : SEED_INVENTORY;

    if (!message) {
      return NextResponse.json(
        { error: language === 'es' ? 'Describe tus síntomas o medicamento.' : 'Describe your symptoms or medicine.' },
        { status: 400 }
      );
    }

    const fallback = evaluateSymptomTriage(message, language, inventory, userRole);
    const clientOverrideKey = req.headers.get('x-gemini-key');

    const compactCatalog = inventory
      .map(
        (p) =>
          `${p.id} | ${p.nameEs} (${p.nameEn}) | unit:$${p.priceUnit}, blister:$${p.priceBlister}, box:$${p.priceBox} | stores:${p.stockByPharmacy
            .map((s) => `${s.pharmacyId}(${s.boxesInStock}bx)`)
            .join(',')}`
      )
      .join('\n');

    const systemInstruction = `You are the compassionate, practical automated rural pharmacy orientation assistant for "Farmacias Las Flores" anchored in Salcoatitán, Ruta de las Flores, El Salvador (covering Santa Catarina Masahuat, Juayúa, Nahuizalco, Apaneca, and intermediate cantones).
Language: respond strictly in ${language === 'es' ? 'warm, clear Salvadoran Spanish' : 'clear, compassionate English'}.
${language === 'en' ? 'Naming rule for English: pharmacies in El Salvador sell medicines by chemical/generic name. Whenever you mention a generic medicine in English, include its familiar US/international brand equivalent in square brackets, e.g., Loratadine 10 mg [Claritin], Acetaminophen 500 mg [Tylenol], Bismuth Subsalicylate [Pepto-Bismol], Hydroxyzine 25 mg [Atarax / Vistaril], Omeprazole 20 mg [Prilosec], Oral Rehydration Salts [Pedialyte / WHO ORS].' : ''}
User mode: ${userRole}.
Delivery rules: $1.00 USD within <=5 km radius of the nearest stocked partner pharmacy; $2.00 USD past 5 km. Twice-daily moto courier dispatch (10:00 AM and 4:00 PM). Patients can buy 1 single pill, 1 blister of 10, or 1 full box.
Medical ethics:
- Clearly frame yourself as an automated preliminary guest orientation (NOT a licensed doctor). For medical emergencies in El Salvador mention 132 (SEM) or 911.
- When a patient describes symptoms (like fever + stomach pain + diarrhea, anxiety/panic, insomnia, hemorrhoids), briefly suggest 2-3 possible common causes ("could be X, Y, or Z"), name a clear red-flag warning telling them to see a real doctor immediately if severely ill, and recommend ONLY matching in-stock items from the catalog below.
- Never invent product IDs outside this catalog:
${compactCatalog}

Return STRICT JSON matching:
{
  "reply": "2-4 warm, direct sentences including stock location & $1/$2 delivery note",
  "possibleCauses": ["cause 1", "cause 2", "cause 3"],
  "redFlagWarning": "clear concise doctor escalation warning",
  "recommendedProductIds": ["id1", "id2"],
  "urgency": "routine" | "monitor" | "doctor-now"
}`;

    const sanitizedHistory = Array.isArray(body.history)
      ? body.history
          .slice(-4)
          .filter((h) => typeof h?.text === 'string' && h.text.trim().length > 0)
          .map((h) => ({
            role: (h.role === 'model' || h.role === 'assistant' ? 'model' : 'user') as
              | 'user'
              | 'model',
            parts: [{ text: h.text.trim().slice(0, 800) }],
          }))
      : [];

    while (sanitizedHistory.length > 0 && sanitizedHistory[0].role === 'model') {
      sanitizedHistory.shift();
    }

    const aiResult = await callGeminiCascade({
      apiKey: clientOverrideKey,
      systemInstruction,
      contents: [...sanitizedHistory, { role: 'user', parts: [{ text: message }] }],
      temperature: 0.35,
      maxOutputTokens: 700,
      responseMimeType: 'application/json',
    });

    if (aiResult) {
      const parsed = extractJsonBlock<GeminiTriageJson>(aiResult.text);
      if (parsed && typeof parsed.reply === 'string' && parsed.reply.trim().length > 10) {
        const validIds = Array.isArray(parsed.recommendedProductIds)
          ? parsed.recommendedProductIds.filter((id) => inventory.some((p) => p.id === id))
          : [];

        return NextResponse.json({
          reply: parsed.reply.trim(),
          possibleCauses:
            Array.isArray(parsed.possibleCauses) && parsed.possibleCauses.length > 0
              ? parsed.possibleCauses.slice(0, 4)
              : fallback.possibleCauses,
          redFlagWarning:
            typeof parsed.redFlagWarning === 'string' && parsed.redFlagWarning.trim().length > 10
              ? parsed.redFlagWarning.trim()
              : fallback.redFlagWarning,
          recommendedProductIds:
            validIds.length > 0 ? validIds : fallback.recommendedProductIds,
          urgency: parsed.urgency || fallback.urgency,
          mode: 'gemini',
          model: aiResult.model,
        });
      }
    }

    return NextResponse.json(fallback);
  } catch {
    return NextResponse.json(
      evaluateSymptomTriage('', 'es', SEED_INVENTORY, 'patient'),
      { status: 200 }
    );
  }
}
