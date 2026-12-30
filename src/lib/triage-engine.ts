import type { MedicineProduct } from './seed-inventory.ts';

export type SupportedLang = 'es' | 'en';

export interface TriageResult {
  reply: string;
  possibleCauses: string[];
  redFlagWarning: string;
  recommendedProductIds: string[];
  urgency: 'routine' | 'monitor' | 'doctor-now';
  mode: 'gemini' | 'local-first';
  model?: string;
}

export function evaluateSymptomTriage(
  message: string,
  lang: SupportedLang,
  inventory: MedicineProduct[],
  userRole: 'patient' | 'doctor' = 'patient'
): TriageResult {
  const q = message.toLowerCase();

  const pickIds = (candidates: string[]) =>
    candidates.filter((id) => inventory.some((p) => p.id === id));

  if (userRole === 'doctor' || /doctor|médico|receta|stock|clínica|clinic|inventory/.test(q)) {
    const matched = inventory
      .filter(
        (p) =>
          q.includes(p.nameEs.toLowerCase().split(' ')[0]) ||
          q.includes(p.nameEn.toLowerCase().split(' ')[0]) ||
          p.symptoms.some((s) => q.includes(s))
      )
      .slice(0, 4);
    const chosen = matched.length > 0 ? matched : inventory.slice(0, 4);

    return {
      reply:
        lang === 'es'
          ? `Resumen regional de existencias para consulta clínica: verificamos ${chosen.length} medicamentos activos entre Salcoatitán (Sede Diego), Santa Catarina Masahuat, Juayúa y Nahuizalco. Puedes indicar al paciente la farmacia exacta o activar entrega en moto ($1 hasta 5 km / $2 zona extendida) sin que haga llamadas.`
          : `Regional clinical stock summary: verified ${chosen.length} active items across Salcoatitán (Diego's hub), Santa Catarina Masahuat, Juayúa, and Nahuizalco. You can direct your patient to the exact stocked counter or dispatch moto delivery ($1 within 5 km / $2 beyond 5 km) with zero phone calls.`,
      possibleCauses:
        lang === 'es'
          ? [
              'Stock verificado por foto-IMS móvil en la red Ruta de las Flores',
              'Fraccionamiento disponible por pastilla, blíster de 10 o caja completa',
            ]
          : [
              'Inventory verified via mobile photo-IMS across the Ruta de las Flores network',
              'Fractional dispensing available by single pill, 10-blister, or full box',
            ],
      redFlagWarning:
        lang === 'es'
          ? 'Para antibióticos o medicamentos controlados, confirmar receta médica antes de despachar.'
          : 'For prescription-only or controlled items, confirm clinical prescription prior to dispatch.',
      recommendedProductIds: chosen.map((p) => p.id),
      urgency: 'routine',
      mode: 'local-first',
    };
  }

  // 1. Stomach pain + Fever + Diarrhea (exact scenario from user prompt)
  if (/diarre|est[oó]mago|panza|v[oó]mit|stomach|diarrh|gastro|deshidrat/.test(q)) {
    return {
      reply:
        lang === 'es'
          ? 'Entiendo lo incómodo que es tener fiebre, dolor de estómago o diarrea. Como orientación preliminar automatizada, la prioridad inmediata es evitar la deshidratación mientras evalúas si necesitas ver a un médico. En la red de Salcoatitán y Santa Catarina tenemos Suero Oral, Subsalicilato de Bismuto y Acetaminofén listos para entrega hoy mismo ($1 dentro de 5 km, $2 zona extendida).'
          : 'I hear how rough fever, stomach pain, and diarrhea feel. As an automated preliminary guide, your top immediate priority is preventing dehydration while deciding if you need a doctor. Across Salcoatitán and Santa Catarina we have Oral Rehydration Salts [Pedialyte / WHO ORS], Bismuth Subsalicylate [Pepto-Bismol], and Acetaminophen [Tylenol] in stock for moto delivery today ($1 within 5 km / $2 extended zone).',
      possibleCauses:
        lang === 'es'
          ? [
              'Gastroenteritis viral aguda (muy común por cambios de clima o contacto cercano)',
              'Irritación gastrointestinal por alimentos o agua contaminada',
              'Deshidratación progresiva por pérdida de líquidos y electrolitos',
            ]
          : [
              'Acute viral gastroenteritis (common seasonal stomach bug)',
              'Foodborne or waterborne bacterial/parasitic irritation',
              'Fluid and electrolyte depletion requiring prompt oral rehydration',
            ],
      redFlagWarning:
        lang === 'es'
          ? 'Si te sientes muy mal — fiebre alta persistente (>38.5 °C), sangre en las heces, dolor abdominal intenso, mareos al ponerte de pie o diarrea en un niño pequeño por más de 24 h — acude a un médico o unidad de salud de inmediato.'
          : 'If you feel severely ill — persistent high fever (>38.5 °C), blood in stool, sharp abdominal pain, dizziness on standing, or diarrhea in a young child lasting >24 hours — please see a doctor or local clinic immediately.',
      recommendedProductIds: pickIds([
        'suero-oral-electrolitos',
        'bismuto-loperamida',
        'acetaminofen-500',
      ]),
      urgency: 'monitor',
      mode: 'local-first',
    };
  }

  // 2. Anxiety / Panic Attack / Atarax (exact real-world pain point from user!)
  if (/ansied|p[aá]nico|panic|anxiet|atarax|hidroxiz|nervios|pecho/.test(q)) {
    return {
      reply:
        lang === 'es'
          ? 'Respira despacio (inhala 4 segundos, sostén 4, exhala 6). No tienes que subirte a un bus lleno por 2 horas buscando ayuda. Confirmamos existencias locales de Atarax (Hidroxizina 25 mg) y Magnesio Glicinato en Salcoatitán y Juayúa. Podemos coordinar entrega discreta en moto por $1 (≤5 km) o $2 (>5 km), o conectarte directo por WhatsApp con Diego.'
          : 'Take a slow breath (inhale 4 seconds, hold 4, exhale 6). You should not have to ride a crowded bus for two hours hoping a pharmacy has what you need. We show local stock of Hydroxyzine 25 mg [Atarax / Vistaril] and Magnesium Bisglycinate [Magnesium Glycinate] in Salcoatitán and Juayúa — ready for discreet moto delivery ($1 within 5 km / $2 beyond 5 km) or direct WhatsApp coordination with Diego.',
      possibleCauses:
        lang === 'es'
          ? [
              'Episodio agudo de ansiedad o ataque de pánico',
              'Estrés acumulado, falta de sueño o sobrecarga del sistema nervioso',
              'Reacción alérgica o incomodidad física que intensifica la agitación',
            ]
          : [
              'Acute anxiety episode or panic attack',
              'Sleep deprivation, accumulated stress, or nervous-system overload',
              'Physical discomfort or allergic reaction amplifying restlessness',
            ],
      redFlagWarning:
        lang === 'es'
          ? 'Esto es una guía automatizada de apoyo. Si presentas dolor opresivo en el pecho que irradia al brazo/mandíbula, falta severa de aire o peligro inmediato, busca atención médica urgente de inmediato.'
          : 'This is an automated orientation guide. If you have crushing chest pain radiating to your arm/jaw, severe shortness of breath, or feel unsafe, seek emergency medical care immediately.',
      recommendedProductIds: pickIds(['atarax-25', 'magnesio-glicinato-400', 'melatonina-5mg']),
      urgency: 'monitor',
      mode: 'local-first',
    };
  }

  // 3. Discreet care / Hemorrhoid cream (exact scenario from user!)
  if (/hemorroid|crema|picaz[oó]n|discreto/.test(q)) {
    return {
      reply:
        lang === 'es'
          ? 'No hace falta llamar a diez farmacias ni viajar una hora en bus para conseguir algo básico. Tenemos Crema Antihemorroidal (Lidocaína + Hidrocortisona) verificada hoy en Salcoatitán, Santa Catarina y Nahuizalco, lista para envío en empaque completamente discreto ($1 dentro de 5 km).'
          : 'You do not need to call ten pharmacies or take an hour-long bus ride for a basic comfort item. Lidocaine + Hydrocortisone Cream [Preparation H] is verified in stock today across Salcoatitán, Santa Catarina, and Nahuizalco — available in plain discreet delivery packaging ($1 within 5 km).',
      possibleCauses:
        lang === 'es'
          ? [
              'Inflamación hemorroidal externa o irritación local leve',
              'Esfuerzo digestivo o estreñimiento temporal (hidratación y fibra ayudan)',
            ]
          : [
              'Mild external hemorrhoidal inflammation or localized irritation',
              'Temporary digestive straining (hydration and dietary fiber help alongside topical care)',
            ],
      redFlagWarning:
        lang === 'es'
          ? 'Si hay sangrado abundante, dolor severo persistente o fiebre, consulta a un médico para evaluación directa.'
          : 'If there is heavy bleeding, severe persistent pain, or fever, consult a doctor for direct evaluation.',
      recommendedProductIds: pickIds(['crema-antihemorroidal', 'suero-oral-electrolitos']),
      urgency: 'routine',
      mode: 'local-first',
    };
  }

  // 4. Hard-to-find supplements / Sleep (Melatonin, Vitamin D, Magnesium, Iodine)
  if (/melaton|dormir|sue[nñ]o|insomn|vitamina|magnes|yodo|iodin|suplement|sleep/.test(q)) {
    return {
      reply:
        lang === 'es'
          ? '¡Buenas noticias! Justamente resolvimos la escasez rural de suplementos en Ruta de las Flores: tenemos Melatonina 5 mg, Vitamina D3 5,000 UI, Magnesio Glicinato 400 mg y Yodo 150 mcg disponibles hoy por pastilla suelta, blíster de 10 o frasco/caja completa — sin perder 4 horas en bus.'
          : 'Good news — closing the rural supplement gap is why Farmacias Las Flores exists. We stock Melatonin 5 mg, Vitamin D3 5,000 IU, Magnesium Glycinate 400 mg, and Iodine 150 mcg today by single tablet, 10-blister, or full box — saving you a 4-hour bus trip.',
      possibleCauses:
        lang === 'es'
          ? [
              'Desajuste del ciclo circadiano o higiene del sueño (Melatonina + Magnesio)',
              'Déficit común de micronutrientes esenciales (Vitamina D3, Magnesio, Yodo)',
            ]
          : [
              'Circadian rhythm disruption or restless sleep (Melatonin + Magnesium)',
              'Common micronutrient shortfall (Vitamin D3, Magnesium, Iodine)',
            ],
      redFlagWarning:
        lang === 'es'
          ? 'Si tomas medicamentos para la tiroides, presión arterial o estás embarazada, confirma la dosis ideal de yodo o suplementos con tu médico.'
          : 'If you take thyroid or blood-pressure medication or are pregnant, confirm optimal iodine and supplement dosages with your doctor.',
      recommendedProductIds: pickIds([
        'melatonina-5mg',
        'vitamina-d3-5000',
        'magnesio-glicinato-400',
        'yodo-kelp-150',
      ]),
      urgency: 'routine',
      mode: 'local-first',
    };
  }

  // 5. Cold / Flu / Fever / Allergies
  if (/gripe|fiebre|tos|catarro|alerg|cabeza|cold|flu|fever|cough|claritin|loratadin|tylenol|allergy/.test(q)) {
    return {
      reply:
        lang === 'es'
          ? 'Con el clima fresco de Salcoatitán y Ruta de las Flores, los cuadros gripales y alergias al polen son muy frecuentes. Como guía automatizada, revisa si tus síntomas son resfriado común, alergia o fiebre viral. Tenemos Antigripal Día/Noche, Acetaminofén 500 mg y Loratadina 10 mg listos para despacho hoy.'
          : 'In the cool highland air around Salcoatitán, seasonal colds and coffee-pollen allergies are very common. As an automated preliminary guide, these symptoms often point to a common viral cold, seasonal allergy, or mild flu. Day & Night Cold/Flu [DayQuil / NyQuil], Acetaminophen 500 mg [Tylenol], and Loratadine 10 mg [Claritin] are stocked locally for today’s dispatch.',
      possibleCauses:
        lang === 'es'
          ? [
              'Infección respiratoria viral leve / resfriado estacional',
              'Rinitis alérgica por polen de café o polvo volcánico',
              'Cuadro febril inicial que requiere hidratación y observación',
            ]
          : [
              'Mild viral upper-respiratory cold or seasonal flu',
              'Allergic rhinitis triggered by coffee pollen or highland dust',
              'Early febrile illness benefiting from rest, hydration, and monitoring',
            ],
      redFlagWarning:
        lang === 'es'
          ? 'Si presentas dificultad para respirar, fiebre mayor a 38.5 °C por más de 48 horas o empeoramiento rápido, acude a una clínica o médico de inmediato.'
          : 'If you experience difficulty breathing, fever over 38.5 °C lasting more than 48 hours, or rapid worsening, visit a clinic or doctor immediately.',
      recommendedProductIds: pickIds(['antigripal-dia-noche', 'acetaminofen-500', 'loratadina-10']),
      urgency: 'monitor',
      mode: 'local-first',
    };
  }

  // Default helpful response
  return {
    reply:
      lang === 'es'
        ? 'Hola — soy el asistente preliminar de Farmacias Las Flores en Salcoatitán. Cuéntame qué síntomas tienes (por ejemplo: fiebre y diarrea, ansiedad, insomnio, gripe) o qué medicamento buscas (como Atarax, Melatonina, Vitamina D3, Magnesio, Yodo o crema antihemorroidal) y verifico existencias en toda la red al instante.'
        : 'Hello — I am the preliminary assistant for Farmacias Las Flores in Salcoatitán. Tell me your symptoms (for example: fever and diarrhea, acute anxiety, trouble sleeping, cold) or what medicine you need (such as Atarax, Melatonin, Vitamin D3, Magnesium, Iodine, or hemorrhoid cream) and I will check stock across our local network right away.',
    possibleCauses:
      lang === 'es'
        ? [
            'Orientación preliminar 24/7 para síntomas cotidianos y búsqueda de stock',
            'Enrutamiento automático entre Salcoatitán, Santa Catarina, Juayúa y Nahuizalco',
          ]
        : [
            '24/7 automated symptom orientation and instant multi-pharmacy stock search',
            'Automatic routing across Salcoatitán, Santa Catarina, Juayúa, and Nahuizalco',
          ],
    redFlagWarning:
      lang === 'es'
        ? 'Recordatorio importante: esto es una guía automatizada preliminar, no sustituye una consulta médica. Si te sientes muy mal, acude al médico.'
        : 'Important reminder: this is an automated preliminary orientation tool, not a substitute for a physician. If you feel seriously ill, see a doctor immediately.',
    recommendedProductIds: pickIds([
      'atarax-25',
      'melatonina-5mg',
      'suero-oral-electrolitos',
      'vitamina-d3-5000',
    ]),
    urgency: 'routine',
    mode: 'local-first',
  };
}
