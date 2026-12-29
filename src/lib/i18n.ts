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
    shortTabs: {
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
    brandSub: 'Occidente de El Salvador · Ruta de las Flores a Santa Ana',
    pdfCatalogBtn: 'Catálogo PDF',
    cartBtn: 'Pedido',
    tabs: {
      store: 'Vista Cliente',
      ims: 'Vista Farmacia',
      mapSim: 'Diego · Orquestador',
      health: 'Médico y Clínica',
    },
    shortTabs: {
      store: 'Cliente',
      ims: 'Farmacia',
      mapSim: 'Diego',
      health: 'Médico',
    },
    heroEyebrow: 'Red Occidental · Salcoatitán, Sonsonate Norte, Ataco, Acajutla, Ahuachapán y Santa Ana',
    heroTitle: 'Medicinas y vitaminas en tu pueblo,',
    heroTitleItalic: 'sin perder cuatro horas en bus.',
    heroDek:
      'Encuentra existencias reales desde Acajutla y Sonsonate Norte hasta Apaneca, Ataco, Ahuachapán y Santa Ana. Compra por pastilla, blíster o caja, pide un encargo especial si no está en estante, o recibe el catálogo ilustrado en WhatsApp.',
    heroStat1Label: 'Envío local ≤5 km',
    heroStat2Label: 'Zona extendida >5 km',
    heroStat3Label: 'Foto-IMS por farmacia',
    triageTitle: 'Asistente de Síntomas y Buscador de Stock 24/7',
    triageSubtitle:
      '¿Tienes fiebre o malestar después de horario, o buscas algo difícil de hallar como Atarax, Melatonina o crema antihemorroidal? Pregunta aquí antes de llamar a diez farmacias.',
    triagePlaceholder:
      'Ej: "Tengo fiebre, dolor de estómago y mucha diarrea" o "¿Tienen Atarax o Escitalopram?"',
    triageSend: 'Consultar',
    triagePatientMode: 'Paciente',
    triageDoctorMode: 'Vista Médica',
    triageDisclaimer:
      'Orientación automatizada preliminar — si estás muy enfermo, acude a un médico o clínica local.',
    possibleCausesLabel: 'Posibles causas orientativas',
    redFlagLabel: 'Cuándo consultar al médico',
    matchedStockLabel: 'Disponible hoy en la red occidental',
    catalogTitle: 'Catálogo Regional en Vivo',
    catalogSubtitle:
      'Elige entre 1 pastilla suelta, 1 blíster de 10 o caja completa. ¿Buscas un medicamento caro o de especialidad que no aparece? Haz un Encargo Especial abajo.',
    searchPlaceholder: 'Buscar Melatonina, Atarax, Vitamina D, Escitalopram, Suero...',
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
      'Despacho 2× al día (10:00 AM y 4:00 PM) · $1.00 hasta 5 km desde farmacia con stock · $2.00 zona extendida · Pago en USD o Bitcoin.',
  },
  en: {
    brandSub: 'Western El Salvador · Ruta de las Flores to Santa Ana',
    pdfCatalogBtn: 'PDF Catalog',
    cartBtn: 'Order',
    tabs: {
      store: 'Customer View',
      ims: 'Pharmacy View',
      mapSim: 'Diego · Orchestrator',
      health: 'Doctor & Clinic',
    },
    shortTabs: {
      store: 'Shop',
      ims: 'Store',
      mapSim: 'Diego',
      health: 'Doctor',
    },
    heroEyebrow: 'Western Corridor · Salcoatitán, Sonsonate Norte, Ataco, Acajutla, Ahuachapán & Santa Ana',
    heroTitle: 'Essential medicine in your town,',
    heroTitleItalic: 'without a four-hour bus trip.',
    heroDek:
      'Check live stock from Acajutla and Sonsonate Norte across Apaneca, Ataco, Ahuachapán, and Santa Ana. Buy by single pill, 10-blister, or full box — or place a pin-drop Special Order for expensive specialty meds.',
    heroStat1Label: 'Local delivery ≤5 km',
    heroStat2Label: 'Extended zone >5 km',
    heroStat3Label: 'Partner Photo-IMS fee',
    triageTitle: '24/7 Symptom Diagnostics & Live Stock Finder',
    triageSubtitle:
      'Sick after hours or searching for scarce items like Atarax, Melatonin, Magnesium, or hemorrhoid cream? Get preliminary guidance and verified nearby stock before calling around.',
    triagePlaceholder:
      'e.g. "I have a fever, stomach pain, and lots of diarrhea" or "Can you get Escitalopram or Atarax?"',
    triageSend: 'Ask Assistant',
    triagePatientMode: 'Patient',
    triageDoctorMode: 'Doctor View',
    triageDisclaimer:
      'Automated preliminary guest estimate — if you feel seriously ill, please see a doctor right away.',
    possibleCausesLabel: 'Possible common causes',
    redFlagLabel: 'When to see a doctor immediately',
    matchedStockLabel: 'Verified in stock across Western corridor',
    catalogTitle: 'Live Regional Catalog',
    catalogSubtitle:
      'Choose 1 single pill, 1 blister (10), or a full box. Need an expensive specialty item not on a small town shelf? Submit a Special Order below.',
    searchPlaceholder: 'Search Melatonin, Atarax, Vitamin D, Escitalopram, Electrolytes...',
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
      'Dispatched 2× daily (10:00 AM & 4:00 PM) · $1.00 within 5 km of stocked hub · $2.00 extended zone · Pay with USD or Bitcoin.',
  },
};
