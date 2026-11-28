import { parseClinicalTranscriptHybrid } from './clinicalParser.js';

function getMimeType(filename = '') {
  const ext = filename.split('.').pop()?.toLowerCase();
  const mimeMap = {
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    m4a: 'audio/mp4',
    mp4: 'audio/mp4',
    ogg: 'audio/ogg',
    flac: 'audio/flac',
    webm: 'audio/webm'
  };
  return mimeMap[ext] || 'audio/webm';
}

const WHISPER_CLINICAL_PROMPT =
  'Doctor prescription dictation in Marathi, Hindi, and English with Indian drug names: ' +
  'BP, sugar, mg, ml, Telma 40, Telmisartan, Metformin 500, Glycomet, Paracetamol, Dolo 650, ' +
  'Pan-D, Pantoprazole, Amlodipine, Atorvastatin, Ecosprin, Clopidogrel, Azithromycin, Augmentin, ' +
  'Cetirizine, Montair-LC, Losartan, Folic Acid, Shelcal, Omez, ' +
  'दिवसातून एकदा, दोनदा, तीनदा, जेवणानंतर, जेवणापूर्वी, उपाशीपोटी, झोपताना, ' +
  'दिन में एक बार, दो बार, खाने के बाद, खाने से पहले, खाली पेट, सोते समय';

export async function processAudioTranscription(fileBuffer, originalFilename, language = 'mr', clientTranscript = '') {
  let transcript = '';

  // 1. If client sent a live transcript along with audio, prioritize it
  if (clientTranscript && clientTranscript.trim().length > 0) {
    transcript = clientTranscript.trim();
  }
  // 2. Otherwise transcribe audio via Groq Whisper API (whisper-large-v3-turbo)
  else {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('Audio transcription is not working: GROQ_API_KEY is not configured');
    }
    if (!fileBuffer || fileBuffer.length === 0) {
      throw new Error('Audio transcription is not working: No audio file received');
    }

    const filename = originalFilename || 'recording.webm';
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(fileBuffer)], { type: getMimeType(filename) });
    formData.append('file', blob, filename);
    formData.append('model', 'whisper-large-v3');
    formData.append('response_format', 'verbose_json');
    formData.append('language', 'en');
    formData.append('prompt', WHISPER_CLINICAL_PROMPT);

    const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: formData
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Audio transcription is not working (Groq API ${response.status})${errText ? `: ${errText}` : ''}`);
    }

    const data = await response.json();
    if (!data?.text || !data.text.trim()) {
      throw new Error('Audio transcription is not working: Empty transcript returned');
    }

    transcript = data.text.trim();
    language = 'en';
  }

  // 3. Hybrid clinical extraction (Groq LLaMA + fuzzy drug dictionary + regex fallback)
  const parsed = await parseClinicalTranscriptHybrid(transcript, 'en');

  return {
    rawTranscript: transcript,
    parsed,
    language: 'en',
    audioBytesReceived: fileBuffer ? fileBuffer.length : 0
  };
}
