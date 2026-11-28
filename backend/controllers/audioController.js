import { processAudioTranscription } from '../services/speechService.js';
import { parseClinicalTranscriptHybrid } from '../services/clinicalParser.js';
import Recording from '../models/Recording.js';
import Doctor from '../models/Doctor.js';
import { isDbConnected } from '../config/db.js';
import { recordings as memoryRecordings, audioBlobs, doctors as memoryDoctors } from '../models/memoryStore.js';

// POST /api/audio/transcribe
export async function transcribeAudio(req, res) {
  try {
    const language = req.body?.language || 'mr';
    const doctorId = req.body?.doctorId || 'dr-deshmukh';
    const clientTranscript = req.body?.clientTranscript || '';
    const fileBuffer = req.file ? req.file.buffer : null;
    const filename = req.file ? req.file.originalname : 'audio_recording.webm';

    console.log(`Received audio upload: size=${fileBuffer ? fileBuffer.length : 0} bytes, lang=${language}, doctor=${doctorId}, file=${filename}`);

    const result = await processAudioTranscription(fileBuffer, filename, language, clientTranscript);

    // Save recording under the specific doctor's vault
    const recordingId = `rec-${Date.now()}`;
    let doctor = null;
    if (isDbConnected()) {
      doctor = await Doctor.findOne({ id: doctorId }).lean();
    }
    if (!doctor) {
      doctor = memoryDoctors.find((d) => d.id === doctorId) || memoryDoctors[0];
    }

    if (fileBuffer) {
      audioBlobs.set(recordingId, {
        buffer: fileBuffer,
        mimeType: req.file.mimetype || 'audio/webm',
        filename
      });
    }

    const newRecording = {
      id: recordingId,
      doctorId: doctor.id,
      doctorName: doctor.name,
      createdAt: new Date(),
      timestampFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dateFormatted: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      language: result.language || language,
      durationSec: Math.max(10, Math.round((fileBuffer ? fileBuffer.length : 10000) / 16000)),
      durationFormatted: '0:24',
      sizeBytes: fileBuffer ? fileBuffer.length : 0,
      filename,
      hasAudioFile: !!fileBuffer,
      audioUrl: fileBuffer ? `/api/recordings/${recordingId}/audio` : null,
      rawTranscript: result.rawTranscript || '',
      patientName: result.parsed?.patientName || 'New Patient',
      patientInitials: result.parsed?.initials || 'PT',
      bp: result.parsed?.bp || '—',
      sugar: result.parsed?.sugar || '—',
      medicinesCount: (result.parsed?.medicines || []).length,
      status: 'Processed',
      parsed: result.parsed
    };

    let saved = newRecording;
    if (isDbConnected()) {
      const doc = await Recording.create(newRecording);
      saved = doc.toObject();
    }
    memoryRecordings.unshift(newRecording);

    return res.json({
      success: true,
      data: {
        ...result,
        recording: saved
      }
    });
  } catch (error) {
    console.error('Audio transcription error:', error.message || error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Audio transcription is not working'
    });
  }
}

// POST /api/dictate/simulate
export async function simulateDictation(req, res) {
  const { speechText, language = 'mr' } = req.body;
  if (!speechText) {
    return res.status(400).json({ success: false, error: 'speechText is required' });
  }

  const parsed = await parseClinicalTranscriptHybrid(speechText, language);

  res.json({
    success: true,
    raw: speechText,
    parsed
  });
}
