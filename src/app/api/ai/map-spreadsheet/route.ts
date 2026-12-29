import { NextResponse } from 'next/server';
import { callGeminiCascade, extractJsonBlock } from '@/lib/gemini-server';
import {
  normalizeSpreadsheetText,
  type NormalizedRow,
} from '@/lib/spreadsheet-normalizer';

interface MapSheetRequest {
  rawText?: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as MapSheetRequest;
    const rawText = (body.rawText || '').trim().slice(0, 20000);
    if (!rawText) {
      return NextResponse.json({ error: 'Empty spreadsheet text' }, { status: 400 });
    }

    // Tier 1: Deterministic 0ms local normalizer (Marigold / Accént progressive intelligence)
    const localResult = normalizeSpreadsheetText(rawText);

    // If Tier 1 parsed well, return immediately (0ms, zero AI cost) — or refine with Gemini when headers are ambiguous
    if (localResult.rows.length > 0 && localResult.detectedColumns.stock !== '(inferido)') {
      return NextResponse.json({
        ...localResult,
        mode: 'tier1-heuristic',
      });
    }

    // Tier 2: Gemini Flash canonical schema mapping on first 6 rows
    const previewLines = rawText.split(/\r?\n/).slice(0, 7).join('\n');
    const aiResult = await callGeminiCascade({
      apiKey: req.headers.get('x-gemini-key'),
      systemInstruction: `Normalize messy pharmacy spreadsheet rows from El Salvador into canonical JSON:
{ "rows": [{ "rawRow": "", "name": "", "dosage": "", "category": "cold-fever", "boxes": 2, "looseBlisters": 0, "pillsPerBox": 100, "pillsPerBlister": 10, "priceUnit": 0.25, "priceBlister": 2.0, "priceBox": 12.0, "confidence": 0.9, "notes": "" }] }`,
      contents: [{ role: 'user', parts: [{ text: previewLines }] }],
      temperature: 0.15,
      maxOutputTokens: 1100,
      responseMimeType: 'application/json',
    });

    if (aiResult) {
      const parsed = extractJsonBlock<{ rows?: NormalizedRow[] }>(aiResult.text);
      if (parsed && Array.isArray(parsed.rows) && parsed.rows.length > 0) {
        return NextResponse.json({
          delimiter: localResult.delimiter,
          detectedColumns: { aiMapped: 'Gemini Flash Schema Mapper' },
          rows: parsed.rows,
          mode: 'gemini',
          model: aiResult.model,
        });
      }
    }

    return NextResponse.json({
      ...localResult,
      mode: 'tier1-heuristic',
    });
  } catch {
    return NextResponse.json({ error: 'Unable to parse spreadsheet' }, { status: 400 });
  }
}
