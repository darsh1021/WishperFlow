import Recording from '../models/Recording.js';
import Doctor from '../models/Doctor.js';
import { isDbConnected } from '../config/db.js';
import { recordings as memoryRecordings, audioBlobs, doctors as memoryDoctors } from '../models/memoryStore.js';

// GET /api/doctors/:doctorId/recordings
export async function getDoctorRecordings(req, res) {
  try {
    const { doctorId } = req.params;
    const { search, status, language } = req.query;

    let list = [];
    if (isDbConnected()) {
      const filter = { doctorId };
      if (status && status !== 'all') {
        filter.status = new RegExp(`^${status}$`, 'i');
      }
      if (language && language !== 'all') {
        filter.language = language;
      }
      list = await Recording.find(filter).sort({ createdAt: -1 }).lean();
      if (search) {
        const q = search.toLowerCase();
        list = list.filter((r) =>
          r.patientName?.toLowerCase().includes(q) ||
          r.rawTranscript?.toLowerCase().includes(q) ||
          (r.parsed?.medicines || []).some((m) => m.name?.toLowerCase().includes(q))
        );
      }
    } else {
      let filtered = memoryRecordings.filter((r) => r.doctorId === doctorId);
      if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter((r) =>
          r.patientName?.toLowerCase().includes(q) ||
          r.rawTranscript?.toLowerCase().includes(q) ||
          (r.parsed?.medicines || []).some((m) => m.name?.toLowerCase().includes(q))
        );
      }
      if (status && status !== 'all') {
        filtered = filtered.filter((r) => r.status?.toLowerCase() === status.toLowerCase());
      }
      if (language && language !== 'all') {
        filtered = filtered.filter((r) => r.language === language);
      }
      list = filtered;
    }

    res.json({
      success: true,
      doctorId,
      count: list.length,
      data: list
    });
  } catch (err) {
    console.error('getDoctorRecordings error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// POST /api/doctors/:doctorId/recordings
export async function createDoctorRecording(req, res) {
  try {
    const { doctorId } = req.params;
    let doctor = null;
    if (isDbConnected()) {
      doctor = await Doctor.findOne({ id: doctorId }).lean();
    }
    if (!doctor) {
      doctor = memoryDoctors.find((d) => d.id === doctorId) || memoryDoctors[0];
    }

    const fileBuffer = req.file ? req.file.buffer : null;
    const filename = req.file ? req.file.originalname : 'recording.webm';
    const recordingId = req.body.id || `rec-${Date.now()}`;

    if (fileBuffer) {
      audioBlobs.set(recordingId, {
        buffer: fileBuffer,
        mimeType: req.file.mimetype || 'audio/webm',
        filename
      });
    }

    const recordingData = {
      id: recordingId,
      doctorId: doctor.id,
      doctorName: doctor.name,
      createdAt: new Date(),
      timestampFormatted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dateFormatted: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      language: req.body.language || 'mr',
      durationSec: Number(req.body.durationSec) || 24,
      durationFormatted: req.body.durationFormatted || '0:24',
      sizeBytes: fileBuffer ? fileBuffer.length : Number(req.body.sizeBytes) || 0,
      filename,
      hasAudioFile: !!fileBuffer || !!req.body.hasAudio,
      audioUrl: fileBuffer ? `/api/recordings/${recordingId}/audio` : req.body.audioUrl || null,
      rawTranscript: req.body.rawTranscript || '',
      patientName: req.body.patientName || 'New Patient',
      patientInitials: req.body.patientInitials || 'PT',
      bp: req.body.bp || '—',
      sugar: req.body.sugar || '—',
      medicinesCount: req.body.medicinesCount || 0,
      status: req.body.status || 'Processed',
      parsed: req.body.parsed ? (typeof req.body.parsed === 'string' ? JSON.parse(req.body.parsed) : req.body.parsed) : null
    };

    let saved = recordingData;
    if (isDbConnected()) {
      const doc = await Recording.create(recordingData);
      saved = doc.toObject();
    }
    memoryRecordings.unshift(recordingData);

    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    console.error('createDoctorRecording error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// DELETE /api/doctors/:doctorId/recordings/:id
export async function deleteDoctorRecording(req, res) {
  try {
    const { doctorId, id } = req.params;

    if (isDbConnected()) {
      await Recording.findOneAndDelete({ id, doctorId });
    }
    const index = memoryRecordings.findIndex((r) => r.id === id && r.doctorId === doctorId);
    if (index !== -1) {
      memoryRecordings.splice(index, 1);
    }
    audioBlobs.delete(id);

    res.json({ success: true, message: 'Recording deleted successfully', id });
  } catch (err) {
    console.error('deleteDoctorRecording error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// PATCH /api/doctors/:doctorId/recordings/:id
export async function updateDoctorRecording(req, res) {
  try {
    const { doctorId, id } = req.params;
    let updated = null;

    if (isDbConnected()) {
      const doc = await Recording.findOneAndUpdate({ id, doctorId }, { $set: req.body }, { new: true }).lean();
      if (!doc) {
        return res.status(404).json({ success: false, error: 'Recording not found' });
      }
      updated = doc;
    } else {
      const recording = memoryRecordings.find((r) => r.id === id && r.doctorId === doctorId);
      if (!recording) {
        return res.status(404).json({ success: false, error: 'Recording not found' });
      }
      Object.assign(recording, req.body);
      updated = recording;
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('updateDoctorRecording error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// GET /api/recordings/:id/audio
export function streamRecordingAudio(req, res) {
  const audioData = audioBlobs.get(req.params.id);
  if (!audioData || !audioData.buffer) {
    return res.status(404).json({ success: false, error: 'Audio file not found' });
  }

  res.writeHead(200, {
    'Content-Type': audioData.mimeType || 'audio/webm',
    'Content-Length': audioData.buffer.length,
    'Accept-Ranges': 'bytes',
    'Content-Disposition': `inline; filename="${audioData.filename || 'recording.webm'}"`
  });
  res.end(audioData.buffer);
}
