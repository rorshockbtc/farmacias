export type ProductCategory =
  | 'scarce-supplements'
  | 'anxiety-sleep'
  | 'gastro-rehydration'
  | 'cold-fever'
  | 'discreet-care';

export type UnitOption = 'unit' | 'blister' | 'box';

export interface PharmacyStockEntry {
  pharmacyId: string;
  boxesInStock: number;
  looseBlisters: number;
  updatedAtLabel: string;
}

export interface MedicineProduct {
  id: string;
  sku: string;
  nameEs: string;
  nameEn: string;
  activeIngredient: string;
  dosage: string;
  category: ProductCategory;
  scarceLocally: boolean;
  discreetDelivery?: boolean;
  requiresDoctorCheck?: boolean;
  descriptionEs: string;
  descriptionEn: string;
  unitLabelEs: string;
  unitLabelEn: string;
  blisterLabelEs: string;
  blisterLabelEn: string;
  boxLabelEs: string;
  boxLabelEn: string;
  pillsPerBlister: number;
  pillsPerBox: number;
  priceUnit: number;
  priceBlister: number;
  priceBox: number;
  symptoms: string[];
  imageUrl: string;
  stockByPharmacy: PharmacyStockEntry[];
  sourceMethod: 'seed' | 'shelf-photo-ai' | 'spreadsheet-import';
}

export const SEED_INVENTORY: MedicineProduct[] = [
  {
    id: 'atarax-25',
    sku: 'FLF-ANX-001',
    nameEs: 'Hidroxizina 25 mg (Atarax)',
    nameEn: 'Hydroxyzine 25 mg [Atarax / Vistaril]',
    activeIngredient: 'Hidroxizina clorhidrato',
    dosage: '25 mg',
    category: 'anxiety-sleep',
    scarceLocally: true,
    discreetDelivery: true,
    descriptionEs:
      'Antihistamínico ansiolítico de venta local difícil de encontrar en pueblos. Evita un viaje en bus de 2 horas durante ansiedad aguda o alergias intensas.',
    descriptionEn:
      'Over-the-counter antihistamine commonly used for acute anxiety and allergy relief. Prevents a 2-hour crowded bus trip during a panic episode.',
    unitLabelEs: '1 Pastilla',
    unitLabelEn: '1 Pill',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Caja (30)',
    boxLabelEn: '1 Full Box (30)',
    pillsPerBlister: 10,
    pillsPerBox: 30,
    priceUnit: 0.35,
    priceBlister: 3.0,
    priceBox: 8.0,
    symptoms: [
      'ansiedad',
      'pánico',
      'panic',
      'anxiety',
      'atarax',
      'vistaril',
      'hidroxizina',
      'hydroxyzine',
      'nervios',
      'alergia',
    ],
    imageUrl: '/images/shelf-supplements.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 4, looseBlisters: 2, updatedAtLabel: 'Hoy 08:15' },
      { pharmacyId: 'juayua-aliada', boxesInStock: 2, looseBlisters: 1, updatedAtLabel: 'Hoy 09:00' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'melatonina-5mg',
    sku: 'FLF-SUP-002',
    nameEs: 'Melatonina 5 mg (Descanso Nocturno)',
    nameEn: 'Melatonin 5 mg (Sleep Support)',
    activeIngredient: 'Melatonina pura',
    dosage: '5 mg',
    category: 'anxiety-sleep',
    scarceLocally: true,
    descriptionEs:
      'Suplemento clave para conciliar el sueño que normalmente obliga a viajar hasta Sonsonate o San Salvador.',
    descriptionEn:
      'Essential sleep-cycle supplement almost never stocked in rural town pharmacies without a 4-hour round trip.',
    unitLabelEs: '1 Tableta',
    unitLabelEn: '1 Tablet',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Frasco/Caja (60)',
    boxLabelEn: '1 Bottle/Box (60)',
    pillsPerBlister: 10,
    pillsPerBox: 60,
    priceUnit: 0.25,
    priceBlister: 2.0,
    priceBox: 10.0,
    symptoms: ['sueño', 'dormir', 'insomnio', 'sleep', 'insomnia', 'melatonina', 'melatonin'],
    imageUrl: '/images/shelf-supplements.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 6, looseBlisters: 3, updatedAtLabel: 'Hoy 08:15' },
      { pharmacyId: 'santa-catarina-botiquin', boxesInStock: 2, looseBlisters: 1, updatedAtLabel: 'Hoy 09:10' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'vitamina-d3-5000',
    sku: 'FLF-SUP-003',
    nameEs: 'Colecalciferol 5,000 UI (Vitamina D3)',
    nameEn: 'Cholecalciferol 5,000 IU [Vitamin D3]',
    activeIngredient: 'Colecalciferol',
    dosage: '5,000 UI',
    category: 'scarce-supplements',
    scarceLocally: true,
    descriptionEs:
      'Soporte inmunológico, estado de ánimo y salud ósea. Disponible por cápsula, blíster de 10 o caja completa de 100.',
    descriptionEn:
      'Immune, mood, and bone health staple rarely available locally. Sold by single capsule, 10-pack blister, or full 100-count box.',
    unitLabelEs: '1 Cápsula',
    unitLabelEn: '1 Softgel',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Caja (100)',
    boxLabelEn: '1 Full Box (100)',
    pillsPerBlister: 10,
    pillsPerBox: 100,
    priceUnit: 0.2,
    priceBlister: 1.75,
    priceBox: 14.0,
    symptoms: [
      'vitamina',
      'vitamin d',
      'vitamin d3',
      'colecalciferol',
      'cholecalciferol',
      'defensas',
      'inmunidad',
      'huesos',
      'cansancio',
      'suplemento',
    ],
    imageUrl: '/images/shelf-supplements.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 5, looseBlisters: 4, updatedAtLabel: 'Hoy 08:15' },
      { pharmacyId: 'apaneca-altura', boxesInStock: 2, looseBlisters: 2, updatedAtLabel: 'Ayer 17:40' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'magnesio-glicinato-400',
    sku: 'FLF-SUP-004',
    nameEs: 'Bisglicinato de Magnesio 400 mg',
    nameEn: 'Magnesium Bisglycinate 400 mg [Magnesium Glycinate]',
    activeIngredient: 'Bisglicinato de magnesio',
    dosage: '400 mg',
    category: 'scarce-supplements',
    scarceLocally: true,
    descriptionEs:
      'Alta absorción suave para el estómago. Ideal para calambres, tensión muscular, estrés y descanso profundo.',
    descriptionEn:
      'Gentle high-absorption magnesium for muscle cramps, nervous system calm, and restorative sleep.',
    unitLabelEs: '1 Tableta',
    unitLabelEn: '1 Tablet',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Caja (90)',
    boxLabelEn: '1 Full Box (90)',
    pillsPerBlister: 10,
    pillsPerBox: 90,
    priceUnit: 0.3,
    priceBlister: 2.5,
    priceBox: 18.0,
    symptoms: [
      'magnesio',
      'magnesium',
      'bisglicinato',
      'glycinate',
      'calambres',
      'estrés',
      'ansiedad',
      'sueño',
      'suplemento',
    ],
    imageUrl: '/images/shelf-supplements.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 4, looseBlisters: 3, updatedAtLabel: 'Hoy 08:15' },
      { pharmacyId: 'juayua-aliada', boxesInStock: 1, looseBlisters: 4, updatedAtLabel: 'Hoy 10:05' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'yodo-kelp-150',
    sku: 'FLF-SUP-005',
    nameEs: 'Yoduro de Potasio / Kelp 150 mcg (Yodo)',
    nameEn: 'Potassium Iodide / Kelp 150 mcg [Iodine]',
    activeIngredient: 'Yoduro de potasio / Kelp',
    dosage: '150 mcg',
    category: 'scarce-supplements',
    scarceLocally: true,
    descriptionEs:
      'Micronutriente tiroideo y metabólico prácticamente inexistente en farmacias rurales de la zona.',
    descriptionEn:
      'Essential thyroid and metabolic micronutrient virtually impossible to locate across rural Ruta de las Flores.',
    unitLabelEs: '1 Tableta',
    unitLabelEn: '1 Tablet',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Caja (100)',
    boxLabelEn: '1 Full Box (100)',
    pillsPerBlister: 10,
    pillsPerBox: 100,
    priceUnit: 0.2,
    priceBlister: 1.6,
    priceBox: 12.0,
    symptoms: ['yodo', 'iodine', 'kelp', 'potassium iodide', 'tiroides', 'thyroid', 'suplemento', 'energía'],
    imageUrl: '/images/shelf-supplements.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 3, looseBlisters: 2, updatedAtLabel: 'Hoy 08:15' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'crema-antihemorroidal',
    sku: 'FLF-DSC-006',
    nameEs: 'Lidocaína + Hidrocortisona Crema 30 g (Antihemorroidal)',
    nameEn: 'Lidocaine + Hydrocortisone Cream [Preparation H]',
    activeIngredient: 'Lidocaína 5% + Hidrocortisona 0.5%',
    dosage: 'Tubo 30 g',
    category: 'discreet-care',
    scarceLocally: true,
    discreetDelivery: true,
    descriptionEs:
      'Alivio calmante rápido sin tener que llamar a 6 farmacias ni viajar una hora en bus. Se entrega en empaque sellado y discreto.',
    descriptionEn:
      'Fast topical relief without making awkward phone calls across six towns or taking an hour-long bus ride. Delivered in plain discreet packaging.',
    unitLabelEs: '1 Sobre Dosis',
    unitLabelEn: '1 Single Sachet',
    blisterLabelEs: '1 Tubo 30 g',
    blisterLabelEn: '1 Tube (30g)',
    boxLabelEs: 'Pack Clínico (3 Tubos)',
    boxLabelEn: 'Clinic Pack (3 Tubes)',
    pillsPerBlister: 1,
    pillsPerBox: 3,
    priceUnit: 1.25,
    priceBlister: 6.5,
    priceBox: 17.0,
    symptoms: [
      'hemorroides',
      'hemorrhoid',
      'preparation h',
      'lidocaine',
      'hydrocortisone',
      'crema',
      'dolor',
      'picazón',
      'discreto',
    ],
    imageUrl: '/images/shelf-otc-gastro.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 5, looseBlisters: 3, updatedAtLabel: 'Hoy 08:20' },
      { pharmacyId: 'santa-catarina-botiquin', boxesInStock: 3, looseBlisters: 1, updatedAtLabel: 'Hoy 09:10' },
      { pharmacyId: 'nahuizalco-centro', boxesInStock: 4, looseBlisters: 0, updatedAtLabel: 'Hoy 09:45' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'suero-oral-electrolitos',
    sku: 'FLF-GAS-007',
    nameEs: 'Sales de Rehidratación Oral + Zinc (Suero Oral OMS)',
    nameEn: 'Oral Rehydration Salts [Pedialyte / WHO ORS]',
    activeIngredient: 'Sales de rehidratación oral + Zinc',
    dosage: 'Sobre 27.9 g',
    category: 'gastro-rehydration',
    scarceLocally: false,
    descriptionEs:
      'Primera línea contra deshidratación por diarrea, fiebre o vómitos en niños y adultos.',
    descriptionEn:
      'First-line dehydration protection for diarrhea, fever, or vomiting in both children and adults.',
    unitLabelEs: '1 Sobre',
    unitLabelEn: '1 Packet',
    blisterLabelEs: 'Pack ×10 Sobres',
    blisterLabelEn: '10-Packet Bundle',
    boxLabelEs: '1 Caja (20 Sobres)',
    boxLabelEn: '1 Full Box (20)',
    pillsPerBlister: 10,
    pillsPerBox: 20,
    priceUnit: 0.6,
    priceBlister: 5.0,
    priceBox: 9.0,
    symptoms: [
      'diarrea',
      'diarrhea',
      'estómago',
      'stomach',
      'fiebre',
      'fever',
      'vómito',
      'suero',
      'pedialyte',
      'electrolytes',
      'deshidratación',
    ],
    imageUrl: '/images/shelf-otc-gastro.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 10, looseBlisters: 6, updatedAtLabel: 'Hoy 08:20' },
      { pharmacyId: 'santa-catarina-botiquin', boxesInStock: 8, looseBlisters: 5, updatedAtLabel: 'Hoy 09:10' },
      { pharmacyId: 'juayua-aliada', boxesInStock: 7, looseBlisters: 4, updatedAtLabel: 'Hoy 09:30' },
      { pharmacyId: 'nahuizalco-centro', boxesInStock: 9, looseBlisters: 3, updatedAtLabel: 'Hoy 09:45' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'bismuto-loperamida',
    sku: 'FLF-GAS-008',
    nameEs: 'Subsalicilato de Bismuto 262 mg (Estómago y Diarrea)',
    nameEn: 'Bismuth Subsalicylate 262 mg [Pepto-Bismol]',
    activeIngredient: 'Subsalicilato de bismuto 262 mg',
    dosage: '262 mg',
    category: 'gastro-rehydration',
    scarceLocally: false,
    descriptionEs:
      'Calma malestar estomacal, acidez y diarrea leve del viajero o malestar gastrointestinal.',
    descriptionEn:
      'Soothes stomach pain, upset digestion, and acute mild diarrhea alongside oral hydration.',
    unitLabelEs: '1 Tableta',
    unitLabelEn: '1 Tablet',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Caja (100)',
    boxLabelEn: '1 Full Box (100)',
    pillsPerBlister: 10,
    pillsPerBox: 100,
    priceUnit: 0.2,
    priceBlister: 1.75,
    priceBox: 14.0,
    symptoms: [
      'diarrea',
      'diarrhea',
      'pepto',
      'pepto-bismol',
      'imodium',
      'estómago',
      'stomach',
      'dolor de panza',
      'náuseas',
      'gastro',
    ],
    imageUrl: '/images/shelf-otc-gastro.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 7, looseBlisters: 5, updatedAtLabel: 'Hoy 08:20' },
      { pharmacyId: 'santa-catarina-botiquin', boxesInStock: 5, looseBlisters: 4, updatedAtLabel: 'Hoy 09:10' },
      { pharmacyId: 'nahuizalco-centro', boxesInStock: 6, looseBlisters: 2, updatedAtLabel: 'Hoy 09:45' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'antigripal-dia-noche',
    sku: 'FLF-CLD-009',
    nameEs: 'Antigripal Multisíntomas Día y Noche',
    nameEn: 'Multi-Symptom Day & Night Cold/Flu [DayQuil / NyQuil]',
    activeIngredient: 'Acetaminofén + Fenilefrina + Clorfeniramina',
    dosage: '500 mg / 10 mg',
    category: 'cold-fever',
    scarceLocally: false,
    descriptionEs:
      'Alivio rápido de congestión nasal, fiebre, cuerpo cortado y escalofríos en zona cafetalera fresca.',
    descriptionEn:
      'Fast relief for nasal congestion, fever, chills, and seasonal highland cold symptoms.',
    unitLabelEs: '1 Pastilla',
    unitLabelEn: '1 Caplet',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Caja (100)',
    boxLabelEn: '1 Full Box (100)',
    pillsPerBlister: 10,
    pillsPerBox: 100,
    priceUnit: 0.25,
    priceBlister: 2.1,
    priceBox: 17.5,
    symptoms: [
      'gripe',
      'tos',
      'cold',
      'flu',
      'dayquil',
      'nyquil',
      'fiebre',
      'congestión',
      'catarro',
    ],
    imageUrl: '/images/shelf-otc-gastro.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 12, looseBlisters: 8, updatedAtLabel: 'Hoy 08:20' },
      { pharmacyId: 'santa-catarina-botiquin', boxesInStock: 6, looseBlisters: 4, updatedAtLabel: 'Hoy 09:10' },
      { pharmacyId: 'juayua-aliada', boxesInStock: 9, looseBlisters: 5, updatedAtLabel: 'Hoy 09:30' },
      { pharmacyId: 'apaneca-altura', boxesInStock: 7, looseBlisters: 6, updatedAtLabel: 'Ayer 17:40' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'acetaminofen-500',
    sku: 'FLF-CLD-010',
    nameEs: 'Acetaminofén / Paracetamol 500 mg',
    nameEn: 'Acetaminophen 500 mg [Tylenol]',
    activeIngredient: 'Paracetamol / Acetaminofén',
    dosage: '500 mg',
    category: 'cold-fever',
    scarceLocally: false,
    descriptionEs:
      'Analgésico y antipirético básico para reducir fiebre y dolor de cabeza o cuerpo.',
    descriptionEn:
      'Everyday fever reducer and gentle pain reliever available by single pill, blister, or 100-count box.',
    unitLabelEs: '1 Pastilla',
    unitLabelEn: '1 Pill',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Caja (100)',
    boxLabelEn: '1 Full Box (100)',
    pillsPerBlister: 10,
    pillsPerBox: 100,
    priceUnit: 0.1,
    priceBlister: 0.85,
    priceBox: 6.5,
    symptoms: [
      'fiebre',
      'fever',
      'tylenol',
      'paracetamol',
      'acetaminophen',
      'dolor',
      'headache',
      'cabeza',
      'gripe',
      'estómago',
    ],
    imageUrl: '/images/shelf-blisters-notebook.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 18, looseBlisters: 9, updatedAtLabel: 'Hoy 08:20' },
      { pharmacyId: 'santa-catarina-botiquin', boxesInStock: 10, looseBlisters: 6, updatedAtLabel: 'Hoy 09:10' },
      { pharmacyId: 'juayua-aliada', boxesInStock: 14, looseBlisters: 7, updatedAtLabel: 'Hoy 09:30' },
      { pharmacyId: 'nahuizalco-centro', boxesInStock: 11, looseBlisters: 5, updatedAtLabel: 'Hoy 09:45' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'loratadina-10',
    sku: 'FLF-CLD-011',
    nameEs: 'Loratadina 10 mg (Antialérgico Sin Sueño)',
    nameEn: 'Loratadine 10 mg [Claritin]',
    activeIngredient: 'Loratadina',
    dosage: '10 mg',
    category: 'cold-fever',
    scarceLocally: false,
    descriptionEs:
      'Alivio de 24 horas contra alergia al polen de café, polvo volcánico y estornudos.',
    descriptionEn:
      '24-hour non-drowsy relief for highland coffee pollen, volcanic dust, and seasonal allergies.',
    unitLabelEs: '1 Pastilla',
    unitLabelEn: '1 Pill',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Caja (100)',
    boxLabelEn: '1 Full Box (100)',
    pillsPerBlister: 10,
    pillsPerBox: 100,
    priceUnit: 0.15,
    priceBlister: 1.2,
    priceBox: 9.5,
    symptoms: [
      'alergia',
      'allergy',
      'claritin',
      'loratadina',
      'loratadine',
      'polen',
      'estornudos',
      'picazón',
      'gripe',
    ],
    imageUrl: '/images/shelf-blisters-notebook.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 8, looseBlisters: 4, updatedAtLabel: 'Hoy 08:20' },
      { pharmacyId: 'juayua-aliada', boxesInStock: 6, looseBlisters: 5, updatedAtLabel: 'Hoy 09:30' },
      { pharmacyId: 'apaneca-altura', boxesInStock: 5, looseBlisters: 3, updatedAtLabel: 'Ayer 17:40' },
    ],
    sourceMethod: 'seed',
  },
  {
    id: 'omeprazol-20',
    sku: 'FLF-GAS-012',
    nameEs: 'Omeprazol 20 mg (Protector Gástrico)',
    nameEn: 'Omeprazole 20 mg [Prilosec]',
    activeIngredient: 'Omeprazol',
    dosage: '20 mg',
    category: 'gastro-rehydration',
    scarceLocally: false,
    descriptionEs:
      'Control de acidez estomacal, reflujo y gastritis de uso cotidiano.',
    descriptionEn:
      'Daily stomach acid, reflux, and gastritis protection stocked across partner branches.',
    unitLabelEs: '1 Cápsula',
    unitLabelEn: '1 Capsule',
    blisterLabelEs: '1 Blíster (10)',
    blisterLabelEn: '1 Blister (10)',
    boxLabelEs: '1 Caja (100)',
    boxLabelEn: '1 Full Box (100)',
    pillsPerBlister: 10,
    pillsPerBox: 100,
    priceUnit: 0.18,
    priceBlister: 1.5,
    priceBox: 11.5,
    symptoms: [
      'acidez',
      'gastritis',
      'reflujo',
      'prilosec',
      'omeprazol',
      'omeprazole',
      'estómago',
      'stomach',
      'heartburn',
    ],
    imageUrl: '/images/shelf-blisters-notebook.jpg',
    stockByPharmacy: [
      { pharmacyId: 'salcoatitan-main', boxesInStock: 9, looseBlisters: 5, updatedAtLabel: 'Hoy 08:20' },
      { pharmacyId: 'santa-catarina-botiquin', boxesInStock: 4, looseBlisters: 3, updatedAtLabel: 'Hoy 09:10' },
      { pharmacyId: 'nahuizalco-centro', boxesInStock: 6, looseBlisters: 4, updatedAtLabel: 'Hoy 09:45' },
    ],
    sourceMethod: 'seed',
  },
];

export function getUnitPrice(product: MedicineProduct, unit: UnitOption): number {
  if (unit === 'unit') return product.priceUnit;
  if (unit === 'blister') return product.priceBlister;
  return product.priceBox;
}

export function getTotalBoxes(product: MedicineProduct): number {
  return product.stockByPharmacy.reduce((sum, s) => sum + s.boxesInStock, 0);
}

export function getStockedPharmacyIds(product: MedicineProduct): string[] {
  return product.stockByPharmacy
    .filter((s) => s.boxesInStock > 0 || s.looseBlisters > 0)
    .map((s) => s.pharmacyId);
}
