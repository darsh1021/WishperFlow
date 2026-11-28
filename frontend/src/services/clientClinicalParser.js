// Client-side Clinical Entity Extractor & Multilingual Formulator
// Extracts patient name, vitals (BP, sugar), medications, dosages, frequencies, and follow-ups
// from code-mixed English, Marathi, and Hindi clinical dictations.

const COMMON_DRUGS = [
  'Telma', 'Metformin', 'Paracetamol', 'Pan-D', 'Pantoprazole', 'Amlodipine',
  'Atorvastatin', 'Cetirizine', 'Azithromycin', 'Amoxicillin', 'Losartan',
  'Glycomet', 'Ecosprin', 'Clopidogrel', 'Montair-LC', 'Augmentin', 'Dolo',
  'Cough Syrup', 'Antacid Gel', 'Insulin', 'Multivitamin'
];

export function parseClinicalTranscript(rawText, spokenLang = 'mr') {
  if (!rawText || typeof rawText !== 'string') {
    return null;
  }

  const text = rawText.trim();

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
  if (bpMatch) {
    bp = bpMatch[1].replace(/\s+/g, '');
  }

  let sugar = '';
  const sugarMatch = text.match(/(?:sugar|साखर|शुगर|RBS|FBS)\s*[:\s]?\s*([0-9]{2,3})/i);
  if (sugarMatch) {
    sugar = sugarMatch[1].trim();
  }

  // 3. Extract Medicines
  const medicines = [];
  
  COMMON_DRUGS.forEach((drug) => {
    const drugRegex = new RegExp(`(?:\\b${drug}\\b|${drug})\\s*([0-9]{1,4}(?:\\s*(?:mg|ml|mcg|gm))?)?([^,.]*)`, 'i');
    const match = text.match(drugRegex);
    if (match) {
      const dose = match[1] ? match[1].trim() : '—';
      const instructions = match[2] || '';

      // Determine frequency
      let howOftenEn = 'Once daily';
      let howOftenMr = 'दिवसातून एकदा';
      let howOftenHi = 'दिन में एक बार';

      if (/दोनदा|दो बार|twice|BD|two times/i.test(instructions)) {
        howOftenEn = 'Twice daily';
        howOftenMr = 'दिवसातून दोनदा';
        howOftenHi = 'दिन में दो बार';
      } else if (/तीनदा|तीन बार|thrice|TDS|three times/i.test(instructions)) {
        howOftenEn = 'Thrice daily';
        howOftenMr = 'दिवसातून तीनदा';
        howOftenHi = 'दिन में तीन बार';
      } else if (/गरज|जरूरत|SOS|when needed/i.test(instructions)) {
        howOftenEn = 'When needed';
        howOftenMr = 'गरज असल्यास';
        howOftenHi = 'जरूरत पड़ने पर';
      }

      // Determine timing
      let whenEn = 'Not said';
      let whenMr = 'सांगितले नाही';
      let whenHi = 'नहीं बताया';

      if (/जेवणानंतर|खाने के बाद|after food|after meals/i.test(instructions)) {
        whenEn = 'After food';
        whenMr = 'जेवणानंतर';
        whenHi = 'खाने के बाद';
      } else if (/जेवणापूर्वी|खाने से पहले|before food|before meals/i.test(instructions)) {
        whenEn = 'Before food';
        whenMr = 'जेवणापूर्वी';
        whenHi = 'खाने से पहले';
      } else if (/उपाशीपोटी|खाली पेट|empty stomach/i.test(instructions)) {
        whenEn = 'Empty stomach';
        whenMr = 'उपाशीपोटी';
        whenHi = 'खाली पेट';
      } else if (/झोपताना|सोते समय|bedtime/i.test(instructions)) {
        whenEn = 'At bedtime';
        whenMr = 'झोपताना';
        whenHi = 'सोते समय';
      }

      medicines.push({
        num: medicines.length + 1,
        name: drug,
        dose: dose.includes('mg') || dose.includes('ml') ? dose : (dose !== '—' ? `${dose} mg` : '—'),
        howOften: howOftenEn,
        marathiHow: howOftenMr,
        hindiHow: howOftenHi,
        when: whenEn,
        marathiWhen: whenMr,
        hindiWhen: whenHi,
        forHowLong: '30 days',
        marathiSpan: '30 दिवस',
        hindiSpan: '30 दिन'
      });
    }
  });

  // Fallback: If no known drug matched, check generic patterns
  if (medicines.length === 0) {
    const genericPattern = /([A-Z][a-z]{2,20})\s+([0-9]{1,4}(?:\s*(?:mg|ml))?)/g;
    let match;
    while ((match = genericPattern.exec(text)) !== null) {
      if (!/BP|Sugar|Age/i.test(match[1])) {
        medicines.push({
          num: medicines.length + 1,
          name: match[1],
          dose: match[2].includes('mg') ? match[2] : `${match[2]} mg`,
          howOften: 'Once daily',
          marathiHow: 'दिवसातून एकदा',
          hindiHow: 'दिन में एक बार',
          when: 'After food',
          marathiWhen: 'जेवणानंतर',
          hindiWhen: 'खाने के बाद',
          forHowLong: '30 days',
          marathiSpan: '30 दिवस',
          hindiSpan: '30 दिन'
        });
      }
    }
  }

  // 4. Extract Follow-up Test & Duration
  let followUpTestEn = 'Come back for sugar test';
  let followUpTestMr = 'साखर पुन्हा तपासा';
  let followUpTestHi = 'शुगर दोबारा जांचें';
  let followUpDateEn = 'In two weeks';
  let followUpDateMr = 'दोन आठवड्यांनी';
  let followUpDateHi = 'दो सप्ताह में';

  if (/sugar.*(?:two|2)\s*weeks|साखर.*दोन\s*आठवड|शुगर.*दो\s*हफ्ते/i.test(text)) {
    followUpDateEn = 'In two weeks';
    followUpDateMr = 'शनिवार, दोन आठवड्यांनी';
    followUpDateHi = 'शनिवार, दो सप्ताह में';
  } else if (/BP|रक्तदाब|रक्तचाप/i.test(text) && /check|तपासा|जांच/i.test(text)) {
    followUpTestEn = 'Come back for BP check';
    followUpTestMr = 'रक्तदाब पुन्हा तपासा';
    followUpTestHi = 'रक्तचाप दोबारा जांचें';
  }

  // 5. Generate Multilingual Voice Note Transcripts
  const medSummaryMr = medicines.map(m => `${m.name} ही गोळी ${m.marathiHow} ${m.marathiWhen !== 'सांगितले नाही' ? m.marathiWhen : ''}`).join('. ');
  const medSummaryHi = medicines.map(m => `${m.name} दवा ${m.hindiHow} ${m.hindiWhen !== 'नहीं बताया' ? m.hindiWhen : ''}`).join('. ');
  const medSummaryEn = medicines.map(m => `${m.name} ${m.howOften} ${m.when !== 'Not said' ? m.when : ''}`).join('. ');

  const voiceNoteScriptMr = `“${medSummaryMr || 'वेळेवर औषधे घ्यावीत.'}”`;
  const voiceNoteScriptHi = `“${medSummaryHi || 'समय पर दवाइयां लें।'}”`;
  const voiceNoteScriptEn = `“${medSummaryEn || 'Take medicines on time.'}”`;

  const initials = patientName
    ? patientName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'PT';

  const todayFormatted = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return {
    patientName: patientName || 'New Patient',
    initials,
    age: age || '—',
    date: todayFormatted,
    bp: bp || '—',
    sugar: sugar || '—',
    medicines,
    followUp: {
      test: followUpTestEn,
      marathiTest: followUpTestMr,
      hindiTest: followUpTestHi,
      date: followUpDateEn,
      marathiDate: followUpDateMr,
      hindiDate: followUpDateHi,
      note: 'In two weeks. A reminder goes to the patient.'
    },
    voiceNote: {
      duration: '0:24',
      en: voiceNoteScriptEn,
      mr: voiceNoteScriptMr,
      hi: voiceNoteScriptHi
    }
  };
}
