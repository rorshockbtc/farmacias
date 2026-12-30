import { enrichEnglishGenericName } from './med-localization.ts';
import type { MedicineProduct, ProductCategory } from './seed-inventory.ts';

export interface NormalizedRow {
  rawRow: string;
  name: string;
  dosage: string;
  category: ProductCategory;
  boxes: number;
  looseBlisters: number;
  pillsPerBox: number;
  pillsPerBlister: number;
  priceUnit: number;
  priceBlister: number;
  priceBox: number;
  confidence: number;
  notes: string;
  notesEs?: string;
  notesEn?: string;
}

export interface SpreadsheetSample {
  id: string;
  labelEs: string;
  labelEn: string;
  sourceDescEs: string;
  sourceDescEn: string;
  pharmacyId: string;
  rawCsv: string;
}

export const MESSY_SPREADSHEET_SAMPLES: SpreadsheetSample[] = [
  {
    id: 'salcoatitan-legacy-excel',
    labelEs: 'Excel Antiguo — Farmacia Salcoatitán',
    labelEn: 'Legacy Excel — Salcoatitán Pharmacy',
    sourceDescEs: 'Columnas mezcladas, stock en texto ("3 cajas de 100 + 4 blisters") y precios con comas.',
    sourceDescEn: 'Mixed columns, free-text stock ("3 cajas de 100 + 4 blisters"), and comma prices.',
    pharmacyId: 'salcoatitan-main',
    rawCsv: `MEDICAMENTO / PRESENTACION;EXISTENCIA ACTUAL;PRECIO SUELTA;BLISTER 10;CAJA ENTERA
Vitamina B12 Metilcobalamina 1000mcg;3 cajas de 100 + 4 blisters;$0,25;$2,00;$15,00
Zinc Picolinato 50mg (Inmunidad);2 cajas x 60 + 2 blisters;$0,22;$1,90;$10,50
Probióticos Floratil 250mg;4 cjs x 20 + 1 blister;$0,95;$8,50;$16,00
Electrolit Pediátrico Fresa 500ml;12 botellas;$2,25;$20,00;$24,00`,
  },
  {
    id: 'santa-catarina-notebook',
    labelEs: 'Cuaderno Transcrito — Clínica Santa Catarina',
    labelEn: 'Transcribed Notebook — Santa Catarina Clinic',
    sourceDescEs: 'Encabezados abreviados en spanglish ("prod", "cant", "p_u") y faltan columnas de caja.',
    sourceDescEn: 'Abbreviated Spanglish headers ("prod", "cant", "p_u") with missing box prices.',
    pharmacyId: 'santa-catarina-botiquin',
    rawCsv: `prod,cant,p_u,notas
Atarax 25mg hidroxyzina,2 cajas x 30 + 1 blister,$0.35,pedir mas para noches
Crema Calamina + Oxido Zinc 60g,5 tubos,$3.50,picaduras y alergias
Ibuprofeno 400mg tabs,4 cajas de 100,$0.15,fiebre y dolor
Complejo B Forte inyectable/tabs,3 cajas x 50,$0.20,fatiga`,
  },
  {
    id: 'wholesale-invoice-dump',
    labelEs: 'Factura Mayorista — Distribuidor San Salvador',
    labelEn: 'Wholesale Invoice Dump — San Salvador Distributor',
    sourceDescEs: 'Mayúsculas, códigos de lote, costo mayorista y precio sugerido de venta.',
    sourceDescEn: 'All-caps invoice lines, pack counts, and suggested retail prices.',
    pharmacyId: 'juayua-aliada',
    rawCsv: `DESC_ARTICULO,UNID_EMPAQUE,CANT_LOTES,PVP_CAJA
ASHWAGANDHA KSM-66 600MG CAPS,60,4,$14.00
OMEGA 3 EPA DHA 1000MG SOFTGEL,100,5,$16.00
DEXTROMETORFANO JARABE TOS 120ML,1,8,$4.80
SALES REHIDRATACION ZINC SOBRES,20,10,$9.00`,
  },
];

function parseNumericMoney(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^0-9.,]/g, '').trim();
  if (!cleaned) return null;
  const normalized =
    cleaned.includes(',') && !cleaned.includes('.')
      ? cleaned.replace(',', '.')
      : cleaned.replace(/,/g, '');
  const value = Number.parseFloat(normalized);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 100) / 100 : null;
}

function detectCategory(name: string): ProductCategory {
  const lower = name.toLowerCase();
  if (/atarax|hidrox|melaton|ashwag|sueñ|ansied|sleep/.test(lower)) return 'anxiety-sleep';
  if (/hemorroid|calamina|crema|ungüento/.test(lower)) return 'discreet-care';
  if (/suero|rehidr|electrolit|probi|floratil|bismuto|diarr|omeprazol/.test(lower)) {
    return 'gastro-rehydration';
  }
  if (/vitamin|zinc|magnes|yodo|iodin|omega|complejo b|b12/.test(lower)) {
    return 'scarce-supplements';
  }
  return 'cold-fever';
}

function extractDosage(name: string): string {
  const match = name.match(/\b(\d+(?:[.,]\d+)?\s*(?:mg|mcg|ui|iu|ml|g|%))\b/i);
  return match ? match[1].toUpperCase() : 'Estándar';
}

function parseStockText(stockText: string, explicitPack?: string): {
  boxes: number;
  looseBlisters: number;
  pillsPerBox: number;
  notes: string;
  notesEs: string;
  notesEn: string;
} {
  const lower = stockText.toLowerCase();
  const explicitPackNum = explicitPack ? Number.parseInt(explicitPack.replace(/\D/g, ''), 10) : NaN;

  let boxes = 0;
  let looseBlisters = 0;
  let pillsPerBox = Number.isFinite(explicitPackNum) && explicitPackNum > 0 ? explicitPackNum : 100;

  const boxWithPack = lower.match(/(\d+)\s*(?:cajas?|cjs?)\s*(?:de|x|×)\s*(\d+)/i);
  if (boxWithPack) {
    boxes = Number.parseInt(boxWithPack[1], 10);
    pillsPerBox = Number.parseInt(boxWithPack[2], 10);
  } else {
    const simpleBoxes = lower.match(/(\d+)\s*(?:cajas?|cjs?|lotes?|frascos?|tubos?|botellas?)/i);
    if (simpleBoxes) {
      boxes = Number.parseInt(simpleBoxes[1], 10);
      if (/tubos?|botellas?|jarabe/.test(lower)) pillsPerBox = 1;
    } else if (/^\d+$/.test(lower.trim())) {
      boxes = Number.parseInt(lower.trim(), 10);
    }
  }

  const blisterMatch = lower.match(/(\d+)\s*bl[ií]sters?/i);
  if (blisterMatch) {
    looseBlisters = Number.parseInt(blisterMatch[1], 10);
  }

  if (boxes === 0 && looseBlisters === 0) {
    boxes = 2;
  }

  const notesEs = boxWithPack
    ? `Normalizado "${stockText}" → ${boxes} cajas × ${pillsPerBox} uds${looseBlisters ? ` + ${looseBlisters} blísters` : ''}`
    : `Existencia inferida: ${boxes} cajas/unidades (${pillsPerBox} uds/empaque)`;

  const notesEn = boxWithPack
    ? `Normalized "${stockText}" → ${boxes} boxes × ${pillsPerBox} units${looseBlisters ? ` + ${looseBlisters} blisters` : ''}`
    : `Inferred stock: ${boxes} boxes/units (${pillsPerBox} units/pack)`;

  return { boxes, looseBlisters, pillsPerBox, notes: notesEs, notesEs, notesEn };
}

function splitRow(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

export function normalizeSpreadsheetText(rawText: string): {
  delimiter: string;
  detectedColumns: Record<string, string>;
  rows: NormalizedRow[];
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { delimiter: ',', detectedColumns: {}, rows: [] };
  }

  const headerLine = lines[0];
  const semicolonCount = (headerLine.match(/;/g) || []).length;
  const tabCount = (headerLine.match(/\t/g) || []).length;
  const commaCount = (headerLine.match(/,/g) || []).length;

  const delimiter =
    tabCount >= semicolonCount && tabCount >= commaCount && tabCount > 0
      ? '\t'
      : semicolonCount > commaCount
        ? ';'
        : ',';

  const headers = splitRow(headerLine, delimiter);
  const lowerHeaders = headers.map((h) => h.toLowerCase());

  const findCol = (pattern: RegExp) => lowerHeaders.findIndex((h) => pattern.test(h));

  const nameIdx = Math.max(0, findCol(/medic|prod|desc|art|nombre|item/));
  const stockIdx = findCol(/exist|cant|stock|lote|qty/);
  const packIdx = findCol(/empaque|pack|unid_empaque|uds/);
  const unitPriceIdx = findCol(/suelta|p_u|unit|pastilla/);
  const blisterPriceIdx = findCol(/blist|tira/);
  const boxPriceIdx = findCol(/caja|pvp|box|entera/);

  const detectedColumns: Record<string, string> = {
    name: headers[nameIdx] || 'Col 1',
    stock: stockIdx >= 0 ? headers[stockIdx] : '(inferido)',
    priceUnit: unitPriceIdx >= 0 ? headers[unitPriceIdx] : '(calculado)',
    priceBox: boxPriceIdx >= 0 ? headers[boxPriceIdx] : '(calculado)',
  };

  const rows: NormalizedRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitRow(lines[i], delimiter);
    const rawName = (cols[nameIdx] || '').trim();
    if (!rawName) continue;

    const stockStr = stockIdx >= 0 ? cols[stockIdx] || '' : '';
    const packStr = packIdx >= 0 ? cols[packIdx] || '' : '';
    const stockInfo = parseStockText(stockStr, packStr);

    const parsedUnit = unitPriceIdx >= 0 ? parseNumericMoney(cols[unitPriceIdx]) : null;
    const parsedBlister = blisterPriceIdx >= 0 ? parseNumericMoney(cols[blisterPriceIdx]) : null;
    const parsedBox = boxPriceIdx >= 0 ? parseNumericMoney(cols[boxPriceIdx]) : null;

    const pillsPerBlister = stockInfo.pillsPerBox >= 10 ? 10 : Math.max(1, stockInfo.pillsPerBox);

    let priceUnit = parsedUnit;
    let priceBox = parsedBox;
    let priceBlister = parsedBlister;

    if (priceUnit && !priceBox) {
      priceBox =
        stockInfo.pillsPerBox === 1
          ? priceUnit
          : Math.round(priceUnit * stockInfo.pillsPerBox * 0.72 * 100) / 100;
    }
    if (priceBox && !priceUnit) {
      priceUnit =
        stockInfo.pillsPerBox === 1
          ? priceBox
          : Math.max(0.1, Math.round((priceBox / stockInfo.pillsPerBox) * 1.35 * 100) / 100);
    }
    if (!priceUnit && !priceBox) {
      priceUnit = 0.25;
      priceBox = Math.round(0.25 * stockInfo.pillsPerBox * 0.75 * 100) / 100;
    }
    if (!priceBlister) {
      priceBlister =
        pillsPerBlister === 1
          ? priceBox!
          : Math.round(priceUnit! * pillsPerBlister * 0.85 * 100) / 100;
    }

    const titleCasedName =
      rawName === rawName.toUpperCase()
        ? rawName
            .toLowerCase()
            .replace(/(^|\s)\S/g, (m) => m.toUpperCase())
        : rawName;

    rows.push({
      rawRow: lines[i],
      name: titleCasedName,
      dosage: extractDosage(rawName),
      category: detectCategory(rawName),
      boxes: stockInfo.boxes,
      looseBlisters: stockInfo.looseBlisters,
      pillsPerBox: stockInfo.pillsPerBox,
      pillsPerBlister,
      priceUnit: priceUnit!,
      priceBlister: priceBlister!,
      priceBox: priceBox!,
      confidence: parsedUnit || parsedBox ? 0.94 : 0.84,
      notes: stockInfo.notes,
      notesEs: stockInfo.notesEs,
      notesEn: stockInfo.notesEn,
    });
  }

  return { delimiter, detectedColumns, rows };
}

export function normalizedRowsToProducts(
  rows: NormalizedRow[],
  pharmacyId: string,
  sourceMethod: 'shelf-photo-ai' | 'spreadsheet-import'
): MedicineProduct[] {
  return rows.map((row, idx) => {
    const slug = row.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 28);
    const id = `${sourceMethod === 'shelf-photo-ai' ? 'scan' : 'csv'}-${slug}-${idx + 1}`;
    const isSingleContainer = row.pillsPerBox <= 1;

    const enrichedEn = enrichEnglishGenericName(row.name);
    return {
      id,
      sku: `FLF-NEW-${String(idx + 101)}`,
      nameEs: row.name,
      nameEn: enrichedEn,
      activeIngredient: row.name.split(' ')[0],
      dosage: row.dosage,
      category: row.category,
      scarceLocally: row.category === 'scarce-supplements' || row.category === 'anxiety-sleep',
      descriptionEs: `${row.notesEs || row.notes}. Cargado automáticamente y visible en toda la red Ruta de las Flores.`,
      descriptionEn: `${row.notesEn || row.notes}. Automatically normalized and published to the regional Ruta de las Flores network.`,
      unitLabelEs: isSingleContainer ? '1 Unidad' : '1 Pastilla',
      unitLabelEn: isSingleContainer ? '1 Unit' : '1 Pill',
      blisterLabelEs: isSingleContainer ? '1 Frasco/Tubo' : `1 Blíster (${row.pillsPerBlister})`,
      blisterLabelEn: isSingleContainer ? '1 Bottle/Tube' : `1 Blister (${row.pillsPerBlister})`,
      boxLabelEs: isSingleContainer ? 'Pack Clínico' : `1 Caja (${row.pillsPerBox})`,
      boxLabelEn: isSingleContainer ? 'Clinic Pack' : `1 Full Box (${row.pillsPerBox})`,
      pillsPerBlister: row.pillsPerBlister,
      pillsPerBox: row.pillsPerBox,
      priceUnit: row.priceUnit,
      priceBlister: row.priceBlister,
      priceBox: row.priceBox,
      symptoms: `${row.name} ${enrichedEn}`
        .toLowerCase()
        .replace(/[\[\]()/]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 3),
      imageUrl:
        sourceMethod === 'shelf-photo-ai'
          ? '/images/shelf-supplements.jpg'
          : '/images/shelf-blisters-notebook.jpg',
      stockByPharmacy: [
        {
          pharmacyId,
          boxesInStock: row.boxes,
          looseBlisters: row.looseBlisters,
          updatedAtLabel: 'Live',
        },
      ],
      sourceMethod,
    };
  });
}
