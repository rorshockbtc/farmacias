import type { SupportedLang } from './triage-engine.ts';

export const UI_COPY: Record<
  SupportedLang,
  {
    brandSub: string;
    pdfCatalogBtn: string;
    cartBtn: string;
    tabs: {
      store: string;
      ims: string;
      mapSim: string;
      health: string;
    };
    heroEyebrow: string;
    heroTitle: string;
    heroTitleItalic: string;
    heroDek: string;
    heroStat1Label: string;
    heroStat2Label: string;
    heroStat3Label: string;
    triageTitle: string;
    triageSubtitle: string;
    triagePlaceholder: string;
    triageSend: string;
    triagePatientMode: string;
    triageDoctorMode: string;
    triageDisclaimer: string;
    possibleCausesLabel: string;
    redFlagLabel: string;
    matchedStockLabel: string;
    catalogTitle: string;
    catalogSubtitle: string;
    searchPlaceholder: string;
    categories: Record<string, string>;
    scarceBadge: string;
    discreetBadge: string;
    addToOrder: string;
    stockedAt: string;
    deliveryRuleBanner: string;
  }
> = {
  es: {
    brandSub: 'Salcoatitán · Red Ruta de las Flores',
    pdfCatalogBtn: 'Catálogo PDF',
    cartBtn: 'Pedido',
    tabs: {
      store: 'Tienda y Guía',
      ims: 'Foto-IMS',
      mapSim: 'GPS y Sim',
      health: 'Salud Pública',
    },
    heroEyebrow: '01 / Botica Rural y Red de Distribución · Salcoatitán, El Salvador',
    heroTitle: 'Medicinas y vitaminas en tu pueblo,',
    heroTitleItalic: 'sin perder cuatro horas en bus.',
    heroDek:
      'Consulta existencias reales entre Salcoatitán, Santa Catarina Masahuat, Juayúa y Nahuizalco. Compra por pastilla, blíster o caja completa con envío en moto a $1 dentro de 5 km ($2 zona extendida) o recibe el catálogo en fotos por WhatsApp.',
    heroStat1Label: 'Envío estándar ≤5 km',
    heroStat2Label: 'Zona extendida >5 km',
    heroStat3Label: 'Foto-IMS por farmacia',
    triageTitle: 'Asistente de Síntomas y Buscador de Stock 24/7',
    triageSubtitle:
      '¿Te sientes mal después de horario o buscas algo difícil de hallar como Atarax, Melatonina o crema antihemorroidal? Pregunta aquí antes de hacer llamadas o tomar un bus.',
    triagePlaceholder:
      'Ej: "Tengo fiebre, dolor de estómago y mucha diarrea" o "¿Tienen Atarax o Vitamina D3 hoy?"',
    triageSend: 'Consultar',
    triagePatientMode: 'Paciente',
    triageDoctorMode: 'Vista Médica',
    triageDisclaimer:
      'Orientación automatizada preliminar — si estás muy enfermo, acude a un médico o clínica local.',
    possibleCausesLabel: 'Posibles causas orientativas',
    redFlagLabel: 'Cuándo consultar al médico',
    matchedStockLabel: 'Disponible hoy en la red regional',
    catalogTitle: 'Catálogo Regional en Vivo',
    catalogSubtitle:
      'Elige entre 1 pastilla suelta, 1 blíster de 10 o caja completa. Inventario compartido entre farmacias aliadas.',
    searchPlaceholder: 'Buscar Melatonina, Atarax, Vitamina D, Suero, Gripe...',
    categories: {
      all: 'Todo',
      'scarce-supplements': 'Suplementos Escasos',
      'anxiety-sleep': 'Ansiedad y Sueño',
      'gastro-rehydration': 'Estómago y Diarrea',
      'cold-fever': 'Gripe y Fiebre',
      'discreet-care': 'Cuidado Discreto',
    },
    scarceBadge: 'Difícil en zona rural',
    discreetBadge: 'Envío discreto',
    addToOrder: 'Agregar',
    stockedAt: 'En stock en',
    deliveryRuleBanner:
      'Despacho 2× al día (10:00 AM y 4:00 PM) · $1.00 hasta 5 km desde farmacia con stock · $2.00 más allá de 5 km · Pago en USD o Bitcoin.',
  },
  en: {
    brandSub: 'Salcoatitán · Ruta de las Flores Network',
    pdfCatalogBtn: 'PDF Catalog',
    cartBtn: 'Order',
    tabs: {
      store: 'Store & Guide',
      ims: 'Photo-IMS',
      mapSim: 'GPS & Sim',
      health: 'Public Health',
    },
    heroEyebrow: '01 / Rural Apothecary & Distribution Router · Salcoatitán, El Salvador',
    heroTitle: 'Essential medicine in your town,',
    heroTitleItalic: 'without a four-hour bus trip.',
    heroDek:
      'Check live inventory across Salcoatitán, Santa Catarina Masahuat, Juayúa, and Nahuizalco. Buy by single pill, 10-blister, or full box with $1 moto delivery within 5 km ($2 beyond 5 km), or export a WhatsApp picture PDF in one tap.',
    heroStat1Label: 'Standard delivery ≤5 km',
    heroStat2Label: 'Extended zone >5 km',
    heroStat3Label: 'Partner Photo-IMS fee',
    triageTitle: '24/7 Symptom Diagnostics & Live Stock Finder',
    triageSubtitle:
      'Sick after hours or searching for scarce items like Atarax, Melatonin, Magnesium, or hemorrhoid cream? Get preliminary guidance and verified nearby stock before calling around.',
    triagePlaceholder:
      'e.g. "I have a fever, stomach pain, and lots of diarrhea" or "Who has Atarax or Vitamin D3 today?"',
    triageSend: 'Ask Assistant',
    triagePatientMode: 'Patient',
    triageDoctorMode: 'Doctor View',
    triageDisclaimer:
      'Automated preliminary guest estimate — if you feel seriously ill, please see a doctor right away.',
    possibleCausesLabel: 'Possible common causes',
    redFlagLabel: 'When to see a doctor immediately',
    matchedStockLabel: 'Verified in stock nearby today',
    catalogTitle: 'Live Regional Catalog',
    catalogSubtitle:
      'Choose 1 single pill, 1 blister (10), or a full box. Shared live visibility across partner pharmacies so no single store carries all inventory cost.',
    searchPlaceholder: 'Search Melatonin, Atarax, Vitamin D, Electrolytes, Cold...',
    categories: {
      all: 'All',
      'scarce-supplements': 'Scarce Supplements',
      'anxiety-sleep': 'Anxiety & Sleep',
      'gastro-rehydration': 'Stomach & Diarrhea',
      'cold-fever': 'Cold & Fever',
      'discreet-care': 'Discreet Care',
    },
    scarceBadge: 'Scarce locally',
    discreetBadge: 'Discreet pack',
    addToOrder: 'Add',
    stockedAt: 'In stock at',
    deliveryRuleBanner:
      'Dispatched 2× daily (10:00 AM & 4:00 PM) · $1.00 within 5 km of stocked hub · $2.00 past 5 km · Pay with USD or Bitcoin.',
  },
};
