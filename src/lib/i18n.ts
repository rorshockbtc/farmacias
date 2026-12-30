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
    taskSickTitle: string;
    taskSickHint: string;
    taskFindTitle: string;
    taskFindHint: string;
    taskSpecialTitle: string;
    taskSpecialHint: string;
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
    brandSub: 'Ruta de las Flores · Occidente de El Salvador',
    pdfCatalogBtn: 'Catálogo PDF',
    cartBtn: 'Pedido',
    tabs: {
      store: 'Cliente',
      ims: 'Farmacia',
      mapSim: 'Diego · Red',
      health: 'Médico y Clínica',
    },
    shortTabs: {
      store: 'Cliente',
      ims: 'Farmacia',
      mapSim: 'Diego',
      health: 'Médico',
    },
    heroEyebrow: 'Boticas locales · Salcoatitán, Juayúa, Ataco, Sonsonate y Santa Ana',
    heroTitle: 'Del estante de la botica',
    heroTitleItalic: 'hasta tu portón o carretera.',
    heroDek:
      'Revisa qué hay en las farmacias de Occidente — pide una pastilla, un blíster o la caja, deja tu pin GPS (sin dirección formal) y recíbelo en moto desde $1.',
    heroStat1Label: 'Motos 10 AM y 4 PM',
    heroStat2Label: 'Sin dirección: pin GPS',
    heroStat3Label: 'Efectivo, USD o Bitcoin',
    taskSickTitle: 'No me siento bien',
    taskSickHint: 'Cuéntanos tus síntomas y te orientamos',
    taskFindTitle: 'Buscar un medicamento',
    taskFindHint: 'Precio por pastilla, blíster o caja',
    taskSpecialTitle: '¿No lo encuentras?',
    taskSpecialHint: 'Lo conseguimos y te decimos cuándo llega',
    triageTitle: '¿Cómo te sientes?',
    triageSubtitle: 'Describe lo que sientes. Te damos una orientación y te mostramos qué hay cerca.',
    triagePlaceholder: 'Ej: fiebre y dolor de estómago',
    triageSend: 'Consultar',
    triagePatientMode: 'Paciente',
    triageDoctorMode: 'Médico',
    triageDisclaimer:
      'Es una orientación, no un diagnóstico. Emergencias médicas: llama al 132 (SEM) o 911.',
    possibleCausesLabel: 'Podría ser',
    redFlagLabel: 'Ve al médico si…',
    matchedStockLabel: 'Disponible cerca de ti',
    catalogTitle: 'Medicamentos disponibles',
    catalogSubtitle: 'Compra solo lo que necesitas: una pastilla, un blíster o la caja completa.',
    searchPlaceholder: 'Buscar medicamento o síntoma',
    categories: {
      all: 'Todo',
      'scarce-supplements': 'Vitaminas',
      'anxiety-sleep': 'Ansiedad y sueño',
      'gastro-rehydration': 'Estómago',
      'cold-fever': 'Gripe y fiebre',
      'discreet-care': 'Cuidado discreto',
    },
    scarceBadge: 'Difícil de hallar',
    discreetBadge: 'Empaque discreto',
    addToOrder: 'Agregar',
    stockedAt: 'En',
    deliveryRuleBanner: 'Salidas 10 AM y 4 PM · $1 hasta 5 km · $2 más lejos',
  },
  en: {
    brandSub: 'Ruta de las Flores · Western El Salvador',
    pdfCatalogBtn: 'PDF Catalog',
    cartBtn: 'Order',
    tabs: {
      store: 'Customer',
      ims: 'Pharmacy',
      mapSim: 'Diego · Network',
      health: 'Doctor & Clinic',
    },
    shortTabs: {
      store: 'Shop',
      ims: 'Pharmacy',
      mapSim: 'Diego',
      health: 'Doctor',
    },
    heroEyebrow: 'Local boticas · Salcoatitán, Juayúa, Ataco, Sonsonate & Santa Ana',
    heroTitle: 'From our neighborhood shelf',
    heroTitleItalic: 'to your roadside or door.',
    heroDek:
      'Check live stock across Western El Salvador — buy one pill, a blister, or a box, drop a GPS pin (no street address needed), and get moto delivery from $1.',
    heroStat1Label: 'Moto runs 10 AM & 4 PM',
    heroStat2Label: 'No address needed · GPS pin',
    heroStat3Label: 'Cash, USD or Bitcoin',
    taskSickTitle: "I don't feel well",
    taskSickHint: "Tell us your symptoms and we'll guide you",
    taskFindTitle: 'Find a medicine',
    taskFindHint: 'Priced per pill, blister, or box',
    taskSpecialTitle: "Can't find it?",
    taskSpecialHint: "We'll source it and tell you when it arrives",
    triageTitle: 'How are you feeling?',
    triageSubtitle: "Describe what's going on. We'll suggest what might help and show what's nearby.",
    triagePlaceholder: 'e.g. fever and stomach pain',
    triageSend: 'Ask',
    triagePatientMode: 'Patient',
    triageDoctorMode: 'Clinician',
    triageDisclaimer:
      'Guidance, not a diagnosis. Medical emergencies: call 132 (SEM) or 911.',
    possibleCausesLabel: 'It could be',
    redFlagLabel: 'See a doctor if…',
    matchedStockLabel: 'Available near you',
    catalogTitle: 'Available medicines',
    catalogSubtitle: 'Buy only what you need: one pill, one blister, or the whole box.',
    searchPlaceholder: 'Search a medicine or symptom',
    categories: {
      all: 'All',
      'scarce-supplements': 'Vitamins',
      'anxiety-sleep': 'Anxiety & sleep',
      'gastro-rehydration': 'Stomach',
      'cold-fever': 'Cold & fever',
      'discreet-care': 'Discreet care',
    },
    scarceBadge: 'Hard to find',
    discreetBadge: 'Discreet pack',
    addToOrder: 'Add',
    stockedAt: 'At',
    deliveryRuleBanner: 'Runs at 10 AM & 4 PM · $1 within 5 km · $2 farther',
  },
};
