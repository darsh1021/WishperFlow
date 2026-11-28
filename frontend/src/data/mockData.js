export const LANGUAGES = [
  { id: 'hi', label: 'हिन्दी' },
  { id: 'mr', label: 'मराठी' },
  { id: 'en', label: 'English' }
];

export const DICTATE_COPY = {
  hi: {
    micLabel: 'बोलने के लिए दबाएं',
    example: '“[मरीज़ का नाम], BP [120/80], शुगर [140]. [दवा] [खुराक] दिन में एक बार, [दवा] खाने के बाद.”',
    listening: 'सुन रहा हूँ…',
    listeningInstruction: 'पूरा प्रिस्क्रिप्शन बोलें, फिर Done दबाएं',
    whatIHeard: 'मैंने क्या सुना',
    disclaimer: 'संख्या और दवाओं के नाम हाइलाइट किए जाते हैं ताकि आप अगली स्क्रीन पर जांच सकें।'
  },
  mr: {
    micLabel: 'बोलण्यासाठी दाबा',
    example: '“[रुग्णाचे नाव], BP [120/80], शुगर [140]. [औषध] [डोस] दिवसातून एकदा, [औषध] जेवणानंतर.”',
    listening: 'Listening…',
    listeningInstruction: 'Speak the full prescription, then tap Done',
    whatIHeard: 'What I heard',
    disclaimer: 'Numbers and drug names are highlighted so you can check them on the next screen.'
  },
  en: {
    micLabel: 'Tap to speak',
    example: '“[Patient Name], BP [120/80], sugar [140]. [Medicine] [Dose] once daily, [Medicine] after food.”',
    listening: 'Listening…',
    listeningInstruction: 'Speak the full prescription, then tap Done',
    whatIHeard: 'What I heard',
    disclaimer: 'Numbers and drug names are highlighted so you can check them on the next screen.'
  }
};

export const SOUND_WAVE_HEIGHTS = [
  14, 22, 34, 48, 30, 56, 72, 44, 86, 60, 38, 70, 96, 64, 42, 80, 54, 30, 66, 90, 52, 36, 60, 28, 44, 20, 32, 16
];

// No dummy patient data - clean initial state
export const INITIAL_PATIENTS = [];

// No dummy prescription data - clean initial state
export const INITIAL_PRESCRIPTION = null;
