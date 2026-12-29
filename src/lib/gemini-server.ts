export interface GeminiPart {
  text?: string;
  inline_data?: {
    mime_type: string;
    data: string;
  };
}

export interface GeminiCallOptions {
  apiKey?: string | null;
  systemInstruction: string;
  contents: { role: 'user' | 'model'; parts: GeminiPart[] }[];
  temperature?: number;
  maxOutputTokens?: number;
  responseMimeType?: 'application/json' | 'text/plain';
}

export interface GeminiCallResult {
  text: string;
  model: string;
}

export function resolveGeminiApiKey(overrideKey?: string | null): string | null {
  const raw = (overrideKey || process.env.GEMINI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  return raw.length > 10 ? raw : null;
}

export async function callGeminiCascade(
  options: GeminiCallOptions
): Promise<GeminiCallResult | null> {
  const apiKey = resolveGeminiApiKey(options.apiKey);
  if (!apiKey) return null;

  const preferred = process.env.FARMACIAS_GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const models = Array.from(
    new Set([preferred, 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-2.5-flash'])
  );

  for (const model of models) {
    try {
      const generationConfig: Record<string, unknown> = {
        temperature: options.temperature ?? 0.35,
        maxOutputTokens: options.maxOutputTokens ?? 900,
      };
      if (options.responseMimeType) {
        generationConfig.responseMimeType = options.responseMimeType;
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(8500),
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: options.systemInstruction }] },
            contents: options.contents,
            generationConfig,
          }),
        }
      );

      if (!res.ok) continue;

      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts;
      const text = Array.isArray(parts)
        ? parts
            .filter(
              (p: { thought?: boolean; text?: string }) =>
                !p?.thought && typeof p?.text === 'string'
            )
            .map((p: { text: string }) => p.text)
            .join('')
            .trim()
        : '';

      if (text) {
        return { text, model };
      }
    } catch {
      // Advance cleanly to next model in cascade
    }
  }

  return null;
}

export function extractJsonBlock<T>(raw: string): T | null {
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    const objMatch = raw.match(/\{[\s\S]*\}/);
    if (objMatch) {
      try {
        return JSON.parse(objMatch[0]) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}
