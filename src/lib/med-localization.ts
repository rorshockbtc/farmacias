import type { MedicineProduct } from './seed-inventory.ts';

export interface GenericBrandRule {
  pattern: RegExp;
  brandBracket: string;
}

/**
 * Maps common Central American / Salvadoran generic chemical names to familiar
 * US / international brand names shown in brackets when viewing in English.
 */
export const GENERIC_BRAND_RULES: GenericBrandRule[] = [
  { pattern: /\bloratadin[ae]?\b/i, brandBracket: '[Claritin]' },
  { pattern: /\bcetirizin[ae]?\b/i, brandBracket: '[Zyrtec]' },
  { pattern: /\bdifenhidramin[ae]?|diphenhydramine\b/i, brandBracket: '[Benadryl]' },
  { pattern: /\bantigripal\b|cold\s*[&/]\s*flu/i, brandBracket: '[DayQuil / NyQuil]' },
  { pattern: /\b(?:acetaminof[eé]n|acetaminophen|paracetamol)\b/i, brandBracket: '[Tylenol]' },
  { pattern: /\bibuprofen[o]?\b/i, brandBracket: '[Advil / Motrin]' },
  { pattern: /\bnaproxen[o]?\b/i, brandBracket: '[Aleve]' },
  { pattern: /\bomeprazol[e]?\b/i, brandBracket: '[Prilosec]' },
  { pattern: /\bfamotidin[ae]?\b/i, brandBracket: '[Pepcid]' },
  { pattern: /\b(?:bismut[oh]?|subsalicilato|subsalicylate)\b/i, brandBracket: '[Pepto-Bismol]' },
  { pattern: /\bloperamid[ae]?\b/i, brandBracket: '[Imodium]' },
  { pattern: /\b(?:hidroxizin[ae]?|hydroxyzine|atarax)\b/i, brandBracket: '[Atarax / Vistaril]' },
  { pattern: /\b(?:dextrometorfano|dextromethorphan)\b/i, brandBracket: '[Robitussin / Delsym]' },
  { pattern: /\b(?:guaifenesin[ae]?)\b/i, brandBracket: '[Mucinex]' },
  {
    pattern: /\b(?:suero\s+oral|rehidrataci[oó]n|rehydration|electrolit(?:os)?)\b/i,
    brandBracket: '[Pedialyte / WHO ORS]',
  },
  {
    pattern: /\b(?:antihemorroidal|hemorrhoid|lidoca[ií]n[ae]?\s*\+\s*hidrocortisona)\b/i,
    brandBracket: '[Preparation H]',
  },
  { pattern: /\bcalamin[ae]?\b/i, brandBracket: '[Caladryl]' },
  { pattern: /\b(?:floratil|saccharomyces|probi[oó]ticos?)\b/i, brandBracket: '[Florastor]' },
  { pattern: /\b(?:colecalciferol|cholecalciferol)\b/i, brandBracket: '[Vitamin D3]' },
  { pattern: /\b(?:bisglicinato\s+de\s+magnesio|magnesium\s+bisglycinate)\b/i, brandBracket: '[Magnesium Glycinate]' },
  { pattern: /\b(?:yoduro\s+de\s+potasio|potassium\s+iodide)\b/i, brandBracket: '[Iodine]' },
  { pattern: /\bescitalopram\b/i, brandBracket: '[Lexapro]' },
  { pattern: /\bsertralin[ae]?\b/i, brandBracket: '[Zoloft]' },
  { pattern: /\bfluoxetin[ae]?\b/i, brandBracket: '[Prozac]' },
  { pattern: /\bbudesonid[ae]?\b/i, brandBracket: '[Symbicort]' },
  { pattern: /\b(?:salbutamol|albuterol)\b/i, brandBracket: '[Ventolin]' },
  { pattern: /\b(?:levotiroxin[ae]?|levothyroxine)\b/i, brandBracket: '[Synthroid]' },
  { pattern: /\bmetformin[ae]?\b/i, brandBracket: '[Glucophage]' },
  { pattern: /\blosart[aá]n\b/i, brandBracket: '[Cozaar]' },
  { pattern: /\bamoxicilin[ae]?|amoxicillin\b/i, brandBracket: '[Amoxil]' },
  { pattern: /\bazitromicin[ae]?|azithromycin\b/i, brandBracket: '[Zithromax]' },
];

const SPANISH_TO_ENGLISH_NAME_REPLACEMENTS: [RegExp, string][] = [
  [/\bLoratadina\b/gi, 'Loratadine'],
  [/\bCetirizina\b/gi, 'Cetirizine'],
  [/\bDifenhidramina\b/gi, 'Diphenhydramine'],
  [/\bAcetaminof[eé]n\b/gi, 'Acetaminophen'],
  [/\bIbuprofeno\b/gi, 'Ibuprofen'],
  [/\bNaproxeno\b/gi, 'Naproxen'],
  [/\bOmeprazol\b/gi, 'Omeprazole'],
  [/\bFamotidina\b/gi, 'Famotidine'],
  [/\bSubsalicilato\s+de\s+Bismuto\b/gi, 'Bismuth Subsalicylate'],
  [/\bLoperamida\b/gi, 'Loperamide'],
  [/\bHidroxizina\b/gi, 'Hydroxyzine'],
  [/\bHidroxyzina\b/gi, 'Hydroxyzine'],
  [/\bDextrometorfano\s+Jarabe\s+Tos\b/gi, 'Dextromethorphan Cough Syrup'],
  [/\bDextrometorfano\b/gi, 'Dextromethorphan'],
  [/\bSales\s+Rehidrataci[oó]n\s+Zinc\s+Sobres\b/gi, 'Oral Rehydration Salts + Zinc Packets'],
  [/\bSales\s+de\s+Rehidrataci[oó]n\s+Oral\b/gi, 'Oral Rehydration Salts'],
  [/\bSuero\s+Oral\b/gi, 'Oral Rehydration Salts'],
  [/\bCrema\s+Calamina\s*\+\s*[OÓ]xido\s+Zinc\b/gi, 'Calamine + Zinc Oxide Cream'],
  [/\bCrema\s+Antihemorroidal\b/gi, 'Hemorrhoid Relief Cream'],
  [/\bProbi[oó]ticos\s+Floratil\b/gi, 'Saccharomyces Probiotic'],
  [/\bElectrolit\s+Pedi[aá]trico\s+Fresa\b/gi, 'Pediatric Oral Electrolyte (Strawberry)'],
  [/\bComplejo\s+B\s+Forte\s+Inyectable\/tabs\b/gi, 'Vitamin B-Complex Forte (Injectable/Tabs)'],
  [/\bComplejo\s+B\b/gi, 'Vitamin B-Complex'],
  [/\bVitamina\s+B12\s+Metilcobalamina\b/gi, 'Methylcobalamin Vitamin B12'],
  [/\bVitamina\b/gi, 'Vitamin'],
  [/\bZinc\s+Picolinato\s*\(Inmunidad\)/gi, 'Zinc Picolinate (Immune Support)'],
  [/\bZinc\s+Picolinato\b/gi, 'Zinc Picolinate'],
  [/\bMelatonina\b/gi, 'Melatonin'],
  [/\bMagnesio\s+Glicinato\b/gi, 'Magnesium Glycinate'],
  [/\bBisglicinato\s+de\s+Magnesio\b/gi, 'Magnesium Bisglycinate'],
  [/\bColecalciferol\b/gi, 'Cholecalciferol'],
  [/\bYoduro\s+de\s+Potasio\b/gi, 'Potassium Iodide'],
  [/\bYodo\b/gi, 'Iodine'],
  [/\bSertralina\b/gi, 'Sertraline'],
  [/\bFluoxetina\b/gi, 'Fluoxetine'],
  [/\bInhalador\s+Budesonida\s*\/\s*Formoterol\b/gi, 'Budesonide / Formoterol Inhaler'],
  [/\bBudesonida\b/gi, 'Budesonide'],
  [/\bLevotiroxina\s+S[oó]dica\b/gi, 'Levothyroxine Sodium'],
  [/\bLevotiroxina\b/gi, 'Levothyroxine'],
  [/\bMetformina\b/gi, 'Metformin'],
  [/\bLosart[aá]n\b/gi, 'Losartan'],
  [/\bAmoxicilina\b/gi, 'Amoxicillin'],
  [/\bAzitromicina\b/gi, 'Azithromycin'],
  [/\bJarabe\b/gi, 'Syrup'],
  [/\bCrema\b/gi, 'Cream'],
  [/\bSobres?\b/gi, 'Packets'],
  [/\bTabletas?\b/gi, 'Tablets'],
  [/\bC[aá]psulas?\b/gi, 'Capsules'],
  [/\bCaja\b/gi, 'Box'],
  [/\bFrasco\b/gi, 'Bottle'],
  [/\bTubo\b/gi, 'Tube'],
  [/\b(\d[\d,.]*)\s*UI\b/gi, '$1 IU'],
];

/**
 * Translates common Spanish generic names into clean English and appends
 * a familiar brand equivalent in square brackets `[Brand]` when applicable.
 */
export function enrichEnglishGenericName(rawName: string): string {
  let out = rawName.trim();
  if (!out) return out;

  for (const [pattern, replacement] of SPANISH_TO_ENGLISH_NAME_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }

  // Normalize spacing around dosages like "400mg" -> "400 mg"
  out = out.replace(/(\d)(mg|mcg|ml|g)\b/gi, '$1 $2').replace(/\s{2,}/g, ' ').trim();

  // If already contains a bracketed brand hint, leave as-is
  if (/\[[^\]]+\]/.test(out)) return out;

  for (const rule of GENERIC_BRAND_RULES) {
    if (rule.pattern.test(rawName) || rule.pattern.test(out)) {
      return `${out} ${rule.brandBracket}`;
    }
  }

  return out;
}

const ACTIVE_INGREDIENT_EN_MAP: Record<string, string> = {
  'hidroxizina clorhidrato': 'Hydroxyzine hydrochloride',
  'melatonina pura': 'Pure melatonin',
  colecalciferol: 'Cholecalciferol (Vitamin D3)',
  'bisglicinato de magnesio': 'Magnesium bisglycinate',
  'yoduro de potasio / kelp': 'Potassium iodide / Kelp',
  'lidocaína 5% + hidrocortisona 0.5%': 'Lidocaine 5% + Hydrocortisone 0.5%',
  'sales de rehidratación oral + zinc': 'WHO oral rehydration salts + Zinc',
  'subsalicilato de bismuto 262 mg': 'Bismuth subsalicylate 262 mg',
  'acetaminofén + fenilefrina + clorfeniramina': 'Acetaminophen + Phenylephrine + Chlorpheniramine',
  'paracetamol / acetaminofén': 'Acetaminophen / Paracetamol',
  loratadina: 'Loratadine',
  omeprazol: 'Omeprazole',
};

export function localizeActiveIngredient(raw: string, lang: 'en' | 'es'): string {
  if (lang === 'es' || !raw) return raw;
  const key = raw.trim().toLowerCase();
  if (ACTIVE_INGREDIENT_EN_MAP[key]) return ACTIVE_INGREDIENT_EN_MAP[key];

  let out = raw;
  for (const [pattern, replacement] of SPANISH_TO_ENGLISH_NAME_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  out = out
    .replace(/\bclorhidrato\b/gi, 'hydrochloride')
    .replace(/\bpura\b/gi, 'pure')
    .replace(/\blidoca[ií]na\b/gi, 'Lidocaine')
    .replace(/\bhidrocortisona\b/gi, 'Hydrocortisone')
    .replace(/\bfenilefrina\b/gi, 'Phenylephrine')
    .replace(/\bclorfeniramina\b/gi, 'Chlorpheniramine');
  return out;
}

export function localizeDosage(raw: string, lang: 'en' | 'es'): string {
  if (!raw) return raw;
  if (lang === 'es') {
    return raw
      .replace(/\bStandard\b/gi, 'Estándar')
      .replace(/\b(\d+(?:[.,]\d+)?)\s*g\s*Tube\b/gi, 'Tubo $1 g')
      .replace(/\b(\d+(?:[.,]\d+)?)\s*g\s*Packet\b/gi, 'Sobre $1 g')
      .replace(/\b(\d[\d,.]*)\s*IU\b/gi, '$1 UI');
  }
  return raw
    .replace(/\bEst[aá]ndar\b/gi, 'Standard')
    .replace(/\bTubo\s*(\d+(?:[.,]\d+)?)\s*g\b/gi, '$1 g Tube')
    .replace(/\bSobre\s*(\d+(?:[.,]\d+)?)\s*g\b/gi, '$1 g Packet')
    .replace(/\b(\d[\d,.]*)\s*UI\b/gi, '$1 IU');
}

export function localizeTownName(town: string, lang: 'en' | 'es'): string {
  if (lang === 'es') return town.replace(/\(Coast\)/i, '(Costa)');
  return town.replace(/\(Costa\)/i, '(Coast)');
}

/**
 * Returns compact, medically accurate labels for the 3-column unit picker
 * so creams and oral rehydration packets never show "Pill" or "Blister".
 */
export function getShortUnitLabels(
  product: Pick<
    MedicineProduct,
    | 'unitLabelEs'
    | 'unitLabelEn'
    | 'blisterLabelEs'
    | 'blisterLabelEn'
    | 'boxLabelEs'
    | 'boxLabelEn'
  >,
  lang: 'en' | 'es'
): { unit: string; blister: string; box: string } {
  const isEs = lang === 'es';
  const rawUnit = isEs ? product.unitLabelEs : product.unitLabelEn;
  const rawBlister = isEs ? product.blisterLabelEs : product.blisterLabelEn;
  const rawBox = isEs ? product.boxLabelEs : product.boxLabelEn;

  const uLower = `${product.unitLabelEs} ${product.unitLabelEn}`.toLowerCase();
  const bLower = `${product.blisterLabelEs} ${product.blisterLabelEn}`.toLowerCase();
  const bxLower = `${product.boxLabelEs} ${product.boxLabelEn}`.toLowerCase();

  // Cream / tube presentation
  if (/tubo|tube/.test(bLower) || /sachet|sobre dosis/.test(uLower)) {
    return isEs
      ? { unit: '1 Sobre', blister: 'Tubo 30g', box: '3 Tubos' }
      : { unit: '1 Sachet', blister: 'Tube 30g', box: '3 Tubes' };
  }

  // Oral rehydration packets
  if (/packet|sobre/.test(uLower)) {
    return isEs
      ? { unit: '1 Sobre', blister: '10 Sobres', box: 'Caja (20)' }
      : { unit: '1 Packet', blister: '10 Packets', box: 'Box (20)' };
  }

  // Single-container bottles/syrups imported from spreadsheets
  if (/frasco\/tubo|bottle\/tube/.test(bLower)) {
    return isEs
      ? { unit: '1 Unidad', blister: '1 Frasco', box: 'Pack Clín.' }
      : { unit: '1 Unit', blister: '1 Bottle', box: 'Clinic Pack' };
  }

  const unit = /softgel/.test(uLower)
    ? isEs
      ? 'Cápsula'
      : 'Softgel'
    : /c[aá]psul|capsul/.test(uLower)
      ? isEs
        ? 'Cápsula'
        : 'Capsule'
      : /caplet/.test(uLower)
        ? isEs
          ? 'Pastilla'
          : 'Caplet'
        : /tablet/.test(uLower)
          ? isEs
            ? 'Tableta'
            : 'Tablet'
          : rawUnit.replace(/^1\s+/i, '').slice(0, 11) || (isEs ? 'Pastilla' : 'Pill');

  const blister = /bl[ií]ster/.test(bLower)
    ? isEs
      ? 'Blíster (10)'
      : 'Blister (10)'
    : rawBlister.replace(/^1\s+/i, '').slice(0, 12);

  const countMatch = rawBox.match(/\((\d+)\)/);
  const countSuffix = countMatch ? ` (${countMatch[1]})` : '';
  const box = /frasco|bottle/.test(bxLower)
    ? `${isEs ? 'Frasco' : 'Bottle'}${countSuffix}`
    : `${isEs ? 'Caja' : 'Box'}${countSuffix}`;

  return { unit, blister, box };
}

/**
 * Generates clean bilingual Spanish + English summary labels for live community
 * symptom signals so switching EN <-> ES never leaks raw single-language text.
 */
export function buildBilingualSignalText(
  rawQuery: string,
  town: string
): { es: string; en: string } {
  const q = rawQuery.toLowerCase();
  const cleanTownEs = localizeTownName(town, 'es');
  const cleanTownEn = localizeTownName(town, 'en');

  if (/diarre|est[oó]mago|panza|stomach|diarrh|gastro|v[oó]mit/.test(q)) {
    return {
      es: `Fiebre, dolor de estómago y diarrea — ${cleanTownEs}`,
      en: `Fever, stomach pain & diarrhea — ${cleanTownEn}`,
    };
  }
  if (/atarax|hidroxiz|p[aá]nico|panic|ansied|anxiet/.test(q)) {
    return {
      es: `Hidroxizina 25 mg (Atarax) / ansiedad aguda — ${cleanTownEs}`,
      en: `Hydroxyzine 25 mg [Atarax] / acute anxiety — ${cleanTownEn}`,
    };
  }
  if (/hemorroid|crema|discret/.test(q)) {
    return {
      es: `Crema antihemorroidal (envío discreto) — ${cleanTownEs}`,
      en: `Hemorrhoid relief cream [Preparation H] (discreet) — ${cleanTownEn}`,
    };
  }
  if (/melaton|vitamina|vitamin d|magnes|yodo|iodin|sue[nñ]o|sleep|insomn/.test(q)) {
    return {
      es: `Consulta de suplementos (Melatonina, Vit D3, Magnesio, Yodo) — ${cleanTownEs}`,
      en: `Supplement inquiry (Melatonin, Vitamin D3, Magnesium, Iodine) — ${cleanTownEn}`,
    };
  }
  if (/loratadin|claritin|alerg|allergy|polen/.test(q)) {
    return {
      es: `Alergia estacional / Loratadina 10 mg — ${cleanTownEs}`,
      en: `Seasonal allergy / Loratadine 10 mg [Claritin] — ${cleanTownEn}`,
    };
  }
  if (/omeprazol|prilosec|acidez|gastritis|reflujo|heartburn/.test(q)) {
    return {
      es: `Acidez y gastritis / Omeprazol 20 mg — ${cleanTownEs}`,
      en: `Acid reflux & gastritis / Omeprazole 20 mg [Prilosec] — ${cleanTownEn}`,
    };
  }
  if (/gripe|fiebre|tos|cold|flu|fever|cough|acetaminof|tylenol/.test(q)) {
    return {
      es: `Gripe, fiebre y congestión respiratoria — ${cleanTownEs}`,
      en: `Cold, fever & respiratory congestion — ${cleanTownEn}`,
    };
  }

  const trimmed = rawQuery.trim().slice(0, 96);
  const enrichedEn = enrichEnglishGenericName(trimmed);
  return {
    es: `${trimmed} — ${cleanTownEs}`,
    en: `${enrichedEn} — ${cleanTownEn}`,
  };
}
