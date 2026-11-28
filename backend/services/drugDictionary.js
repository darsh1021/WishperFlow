// Indian Drug Dictionary, Devanagari Alias Map, and Fuzzy Levenshtein Matcher

export const INDIAN_DRUG_DICTIONARY = [
  'Telma', 'Telmisartan', 'Metformin', 'Glycomet', 'Paracetamol', 'Dolo', 'Crocin',
  'Calpol', 'Pan-D', 'Pantoprazole', 'Pan 40', 'Amlodipine', 'Atorvastatin',
  'Rosuvastatin', 'Cetirizine', 'Montair-LC', 'Azithromycin', 'Amoxicillin',
  'Augmentin', 'Losartan', 'Ecosprin', 'Clopidogrel', 'Glimepiride', 'Vildagliptin',
  'Sitagliptin', 'Folic Acid', 'Ferrous Ascorbate', 'Shelcal', 'Combiflam',
  'Sinarest', 'Allegra', 'Ondem', 'Rantac', 'Omez', 'Betaloc', 'Concor',
  'Lasix', 'Thyronorm', 'Eltroxin', 'Insulin', 'Multivitamin', 'Becosules',
  'Zincovit', 'Cough Syrup', 'Antacid Gel'
];

export const DEVANAGARI_DRUG_ALIASES = {
  'टेल्मा': 'Telma',
  'टेलमा': 'Telma',
  'तेलमा': 'Telma',
  'मेटफॉर्मिन': 'Metformin',
  'मेटफार्मिन': 'Metformin',
  'ग्लायकोमेट': 'Glycomet',
  'पॅरासिटामॉल': 'Paracetamol',
  'पेरासिटामोल': 'Paracetamol',
  'डोलो': 'Dolo',
  'क्रोसिन': 'Crocin',
  'पॅन डी': 'Pan-D',
  'पैन डी': 'Pan-D',
  'पॅन्टोप्राझोल': 'Pantoprazole',
  'अॅमलोडिपीन': 'Amlodipine',
  'अमलोडिपीन': 'Amlodipine',
  'एटोरवास्टेटिन': 'Atorvastatin',
  'इकोस्प्रिन': 'Ecosprin',
  'अॅझिथ्रोमायसिन': 'Azithromycin',
  'ऑगमेंटिन': 'Augmentin',
  'सिटिरिझिन': 'Cetirizine',
  'सेटिरिज़िन': 'Cetirizine',
  'लोसार्टन': 'Losartan',
  'फॉलिक अॅसिड': 'Folic Acid',
  'फोलिक एसिड': 'Folic Acid',
  'आयर्न': 'Ferrous Ascorbate',
  'ओमेझ': 'Omez',
  'कॉम्बिफ्लॅम': 'Combiflam'
};

export function normalizeDevanagariDigits(str = '') {
  const devDigits = '०१२३४५६७८९';
  return String(str).replace(/[०-९]/g, (d) => String(devDigits.indexOf(d)));
}

export function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * Matches a raw medicine name against the Indian drug dictionary using exact,
 * Devanagari alias, and Levenshtein fuzzy matching.
 */
export function fuzzyMatchDrugName(rawName = '') {
  const cleaned = normalizeDevanagariDigits(rawName).trim();
  if (!cleaned) return '';

  // 1. Check Devanagari aliases
  for (const [alias, canonical] of Object.entries(DEVANAGARI_DRUG_ALIASES)) {
    if (cleaned.includes(alias)) return canonical;
  }

  // Strip trailing numeric strength if LLM/regex left it attached (e.g., "Telma 40" -> "Telma")
  const baseName = cleaned.replace(/\s+\d+(?:\s*(?:mg|ml|mcg|gm))?$/i, '').trim();
  const lower = baseName.toLowerCase();

  // 2. Exact case-insensitive match
  const exact = INDIAN_DRUG_DICTIONARY.find((d) => d.toLowerCase() === lower);
  if (exact) return exact;

  // 3. Fuzzy Levenshtein match
  let bestMatch = null;
  let bestDist = Infinity;
  for (const drug of INDIAN_DRUG_DICTIONARY) {
    const dist = levenshtein(lower, drug.toLowerCase());
    if (dist < bestDist) {
      bestDist = dist;
      bestMatch = drug;
    }
  }

  const maxAllowedDist = lower.length >= 6 ? 2 : lower.length >= 4 ? 1 : 0;
  if (bestMatch && bestDist <= maxAllowedDist) {
    return bestMatch;
  }

  return baseName || cleaned;
}
