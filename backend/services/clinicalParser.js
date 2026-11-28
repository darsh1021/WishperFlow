// Clinical Entity Extractor & Multilingual Formulator
// Hybrid Pipeline: Groq LLM (llama-3.3-70b-versatile) JSON extraction + Fuzzy Drug Validation + Regex Fallback

import {
  INDIAN_DRUG_DICTIONARY,
  DEVANAGARI_DRUG_ALIASES,
  normalizeDevanagariDigits,
  fuzzyMatchDrugName
} from './drugDictionary.js';

const FREQ_TRANSLATIONS = {
  'Once daily': { mr: 'दिवसातून एकदा', hi: 'दिन में एक बार' },
  'Twice daily': { mr: 'दिवसातून दोनदा', hi: 'दिन में दो बार' },
  'Thrice daily': { mr: 'दिवसातून तीनदा', hi: 'दिन में तीन बार' },
  'When needed': { mr: 'गरज असल्यास', hi: 'जरूरत पड़ने पर' }
};

const TIMING_TRANSLATIONS = {
  'After food': { mr: 'जेवणानंतर', hi: 'खाने के बाद' },
  'Before food': { mr: 'जेवणापूर्वी', hi: 'खाने से पहले' },
  'Empty stomach': { mr: 'उपाशीपोटी', hi: 'खाली पेट' },
  'At bedtime': { mr: 'झोपताना', hi: 'सोते समय' },
  'Not said': { mr: 'सांगितले नाही', hi: 'नहीं बताया' }
};

function normalizeFrequency(val = '') {
  const v = String(val).toLowerCase();
  if (/twice|2|bd|दोनदा|दो बार/.test(v)) return 'Twice daily';
  if (/thrice|three|3|tds|तीनदा|तीन बार/.test(v)) return 'Thrice daily';
  if (/needed|sos|गरज|जरूरत/.test(v)) return 'When needed';
  return 'Once daily';
}

function normalizeTiming(val = '') {
  const v = String(val).toLowerCase();
  if (/after|जेवणानंतर|खाने के बाद/.test(v)) return 'After food';
  if (/before|जेवणापूर्वी|खाने से पहले/.test(v)) return 'Before food';
  if (/empty|उपाशीपोटी|खाली पेट/.test(v)) return 'Empty stomach';
  if (/bed|night|झोपताना|सोते समय/.test(v)) return 'At bedtime';
  return 'Not said';
}

function buildStructuredPrescription({ patientName, age, bp, sugar, medicines, followUp }) {
  const formattedMeds = (medicines || []).map((m, idx) => {
    const howOften = normalizeFrequency(m.howOften);
    const when = normalizeTiming(m.when);
    const freqTr = FREQ_TRANSLATIONS[howOften] || FREQ_TRANSLATIONS['Once daily'];
    const timingTr = TIMING_TRANSLATIONS[when] || TIMING_TRANSLATIONS['Not said'];
    const canonicalName = fuzzyMatchDrugName(m.name || '') || m.name || 'Medicine';
    const dose = m.dose && m.dose !== '—' ? normalizeDevanagariDigits(String(m.dose).trim()) : '—';
    const forHowLong = m.forHowLong ? normalizeDevanagariDigits(String(m.forHowLong).trim()) : '30 days';

    return {
      num: idx + 1,
      name: canonicalName,
      dose,
      howOften,
      marathiHow: freqTr.mr,
      hindiHow: freqTr.hi,
      when,
      marathiWhen: timingTr.mr,
      hindiWhen: timingTr.hi,
      forHowLong,
      marathiSpan: forHowLong.replace(/days?/i, 'दिवस'),
      hindiSpan: forHowLong.replace(/days?/i, 'दिन')
    };
  });

  const followUpTestEn = followUp?.test || 'Come back for follow-up';
  const followUpDateEn = followUp?.date || 'In two weeks';
  const followUpTestMr = /sugar|साखर|शुगर/i.test(followUpTestEn)
    ? 'साखर पुन्हा तपासा'
    : /bp|blood pressure/i.test(followUpTestEn)
    ? 'रक्तदाब पुन्हा तपासा'
    : 'पुन्हा तपासणीसाठी या';
  const followUpTestHi = /sugar|साखर|शुगर/i.test(followUpTestEn)
    ? 'शुगर दोबारा जांचें'
    : /bp|blood pressure/i.test(followUpTestEn)
    ? 'रक्तचाप दोबारा जांचें'
    : 'दोबारा जांच के लिए आएं';

  const medSummaryMr = formattedMeds
    .map((m) => `${m.name} ही गोळी ${m.marathiHow} ${m.marathiWhen !== 'सांगितले नाही' ? m.marathiWhen : ''}`.trim())
    .join('. ');
  const medSummaryHi = formattedMeds
    .map((m) => `${m.name} दवा ${m.hindiHow} ${m.hindiWhen !== 'नहीं बताया' ? m.hindiWhen : ''}`.trim())
    .join('. ');
  const medSummaryEn = formattedMeds
    .map((m) => `${m.name} ${m.howOften} ${m.when !== 'Not said' ? m.when : ''}`.trim())
    .join('. ');

  const cleanName = (patientName || '').trim();
  const initials = cleanName
    ? cleanName.split(/\s+/).map((n) => n[0]).join('').substring(0, 2).toUpperCase()
    : 'PT';

  const todayFormatted = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return {
    patientName: cleanName || 'New Patient',
    initials,
    age: age ? normalizeDevanagariDigits(String(age).trim()) : '—',
    date: todayFormatted,
    bp: bp ? normalizeDevanagariDigits(String(bp).replace(/\s+/g, '')) : '—',
    sugar: sugar ? normalizeDevanagariDigits(String(sugar).trim()) : '—',
    medicines: formattedMeds,
    followUp: {
      test: followUpTestEn,
      marathiTest: followUpTestMr,
      hindiTest: followUpTestHi,
      date: followUpDateEn,
      marathiDate: 'दोन आठवड्यांनी',
      hindiDate: 'दो सप्ताह में',
      note: `${followUpDateEn}. A reminder goes to the patient.`
    },
    voiceNote: {
      duration: '0:24',
      en: `“${medSummaryEn || 'Take medicines on time.'}”`,
      mr: `“${medSummaryMr || 'वेळेवर औषधे घ्यावीत.'}”`,
      hi: `“${medSummaryHi || 'समय पर दवाइयां लें।'}”`
    }
  };
}

/**
 * Regex-based clinical entity extractor (used directly when offline or as fallback).
 */
export function parseClinicalTranscript(rawText, spokenLang = 'mr') {
  if (!rawText || typeof rawText !== 'string') {
    return null;
  }

  const text = normalizeDevanagariDigits(rawText.trim());

  // 1. Extract Patient Name & Age
  let patientName = '';
  let age = '';

  const nameMatch = text.match(/(?:patient\s+is\s+|patient\s+name\s+is\s+|^)([A-Za-z\u0900-\u097F\s]+?)(?:,\s*|\s+age\s+|\s+वय\s+|\s+उम्र\s+|\s+BP|\s+बीपी)/i);
  if (nameMatch && nameMatch[1]) {
    patientName = nameMatch[1].trim();
  } else {
    const parts = text.split(/[,.]/);
    if (parts[0] && parts[0].length < 35 && !/BP|sugar|mg/i.test(parts[0])) {
      patientName = parts[0].trim();
    }
  }

  const ageMatch = text.match(/(?:age|वय|उम्र)\s*[:\s]?\s*([0-9]{1,2}(?:\s*(?:years|yrs|वर्षे|वर्ष))?)/i);
  if (ageMatch) {
    age = ageMatch[1].trim();
    if (!/years|yrs|वर्षे|वर्ष/i.test(age)) {
      age = `${age} years`;
    }
  }

  // 2. Extract Vitals (BP & Sugar)
  let bp = '';
  const bpMatch = text.match(/(?:BP|बीपी|रक्तदाब|रक्तचाप)\s*[:\s]?\s*([0-9]{2,3}\s*[\/\-]\s*[0-9]{2,3})/i);
  if (bpMatch) bp = bpMatch[1].replace(/\s+/g, '');

  let sugar = '';
  const sugarMatch = text.match(/(?:sugar|साखर|शुगर|RBS|FBS)\s*[:\s]?\s*([0-9]{2,3})/i);
  if (sugarMatch) sugar = sugarMatch[1].trim();

  // 3. Extract Medicines using Indian Drug Dictionary + Devanagari Aliases + Dosage/Formulation Anchors
  const medicines = [];
  const seenMedNames = new Set();

  const pushMedicine = (name, rawDose, instructions = '') => {
    const canonical = fuzzyMatchDrugName(name) || name;
    const key = canonical.toLowerCase();
    if (!canonical || seenMedNames.has(key)) return;
    seenMedNames.add(key);

    let dose = rawDose ? rawDose.trim() : '—';
    dose = dose
      .replace(/मिलीग्राम|एमजी/gi, 'mg')
      .replace(/मिलीलीटर|एमएल/gi, 'ml');
    if (dose !== '—' && !/mg|ml|mcg|gm/i.test(dose)) {
      dose = `${dose} mg`;
    }

    medicines.push({
      name: canonical,
      dose,
      howOften: instructions || 'Once daily',
      when: instructions || 'Not said',
      forHowLong: '30 days'
    });
  };

  // 3a. Match English drug dictionary names
  INDIAN_DRUG_DICTIONARY.forEach((drug) => {
    const drugRegex = new RegExp(`(?:\\b${drug}\\b|${drug})\\s*([0-9]{1,4}(?:\\s*(?:mg|ml|mcg|gm|मिलीग्राम|एमजी))?)?([^,.।]*)`, 'i');
    const match = text.match(drugRegex);
    if (match) {
      pushMedicine(drug, match[1], match[2]);
    }
  });

  // 3b. Match Devanagari/phonetic drug aliases (e.g., मेटफॉर्मिन -> Metformin, पॅरासिटामॉल -> Paracetamol)
  Object.entries(DEVANAGARI_DRUG_ALIASES).forEach(([alias, canonical]) => {
    if (seenMedNames.has(canonical.toLowerCase())) return;
    const aliasRegex = new RegExp(`${alias}\\s*([0-9]{1,4}(?:\\s*(?:mg|ml|mcg|gm|मिलीग्राम|एमजी))?)?([^,.।]*)`, 'i');
    const match = text.match(aliasRegex);
    if (match) {
      pushMedicine(canonical, match[1], match[2]);
    }
  });

  // 3c. Detect unknown drugs using dosage/formulation anchors (mg, ml, mcg, tab, cap, syrup, गोळी, टॅबलेट)
  const anchorRegex = /([A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F\-]{2,24})\s+(?:([0-9]{1,4})\s*(mg|ml|mcg|gm|मिलीग्राम|एमजी)|(tab|tablet|cap|capsule|syrup|गोळी|टॅबलेट|गोली)(?:\s+([0-9]{1,4}\s*(?:mg|ml|mcg|gm)?))?)([^,.।]*)/gi;
  const nonDrugWords = /^(?:BP|Sugar|Age|RBS|FBS|वय|उम्र|साखर|शुगर|बीपी|रक्तदाब|रक्तचाप|दिवसातून|जेवणानंतर|जेवणापूर्वी|दिन|खाने|आणि|और|किंवा|take|give|for|with|and)$/i;
  let anchorMatch;
  while ((anchorMatch = anchorRegex.exec(text)) !== null) {
    const candidate = anchorMatch[1].trim();
    if (nonDrugWords.test(candidate)) continue;
    const doseNum = anchorMatch[2] ? `${anchorMatch[2]} ${anchorMatch[3]}` : (anchorMatch[5] || '—');
    const instructions = anchorMatch[6] || '';
    pushMedicine(candidate, doseNum, instructions);
  }

  // 4. Follow-up
  let followUpTest = 'Come back for sugar test';
  if (/BP|रक्तदाब|रक्तचाप/i.test(text) && /check|तपासा|जांच/i.test(text)) {
    followUpTest = 'Come back for BP check';
  }

  return buildStructuredPrescription({
    patientName,
    age,
    bp,
    sugar,
    medicines,
    followUp: { test: followUpTest, date: 'In two weeks' }
  });
}

/**
 * Hybrid Pipeline:
 * 1. Calls Groq llama-3.3-70b-versatile for strict JSON entity extraction.
 * 2. Validates medicine names against Indian drug dictionary via fuzzy Levenshtein matching.
 * 3. Falls back to parseClinicalTranscript() if GROQ_API_KEY is missing or offline.
 */
export async function parseClinicalTranscriptHybrid(rawText, spokenLang = 'mr') {
  if (!rawText || typeof rawText !== 'string') {
    return null;
  }

  if (!process.env.GROQ_API_KEY) {
    return parseClinicalTranscript(rawText, spokenLang);
  }

  try {
    const systemPrompt = `You are a clinical prescription entity extractor for Indian clinics (Marathi, Hindi, English, and code-mixed speech).
Extract exact structured JSON from the doctor's dictation transcript.
Return ONLY valid JSON matching this schema:
{
  "patientName": "string or empty string",
  "age": "string (e.g. '62 years') or empty string",
  "bp": "string (e.g. '150/90') or empty string",
  "sugar": "string (e.g. '210') or empty string",
  "medicines": [
    {
      "name": "canonical English medicine/brand name (e.g. 'Telma', 'Metformin', 'Pan-D', 'Dolo')",
      "dose": "string (e.g. '40 mg', '500 mg') or '—'",
      "howOften": "Once daily" | "Twice daily" | "Thrice daily" | "When needed",
      "when": "After food" | "Before food" | "Empty stomach" | "At bedtime" | "Not said",
      "forHowLong": "string (e.g. '30 days', '7 days', 'Ongoing')"
    }
  ],
  "followUp": {
    "test": "short English follow-up instruction (e.g. 'Come back for sugar test')",
    "date": "short English timeframe (e.g. 'In two weeks')"
  }
}
Rules:
- Convert any Devanagari digits (०-९) to standard ASCII digits (0-9).
- Transliterate Devanagari medicine names into standard English spelling.
- Do not invent medicines or vitals that are not in the transcript.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Language: ${spokenLang}\nTranscript: ${rawText}` }
        ]
      })
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Groq LLM HTTP ${response.status}: ${errText}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Empty LLM response');
    }

    const extracted = JSON.parse(content);
    return buildStructuredPrescription(extracted);
  } catch (err) {
    console.warn('Groq LLM extraction failed, falling back to regex parser:', err.message);
    return parseClinicalTranscript(rawText, spokenLang);
  }
}
