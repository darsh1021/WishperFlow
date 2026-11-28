import mongoose from 'mongoose';

const recordingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    doctorId: { type: String, required: true, index: true },
    doctorName: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
    timestampFormatted: { type: String, default: '' },
    dateFormatted: { type: String, default: '' },
    language: { type: String, default: 'mr' },
    durationSec: { type: Number, default: 24 },
    durationFormatted: { type: String, default: '0:24' },
    sizeBytes: { type: Number, default: 0 },
    filename: { type: String, default: 'recording.webm' },
    hasAudioFile: { type: Boolean, default: false },
    audioUrl: { type: String, default: null },
    rawTranscript: { type: String, default: '' },
    patientName: { type: String, default: 'New Patient' },
    patientInitials: { type: String, default: 'PT' },
    bp: { type: String, default: '—' },
    sugar: { type: String, default: '—' },
    medicinesCount: { type: Number, default: 0 },
    status: { type: String, default: 'Processed' },
    parsed: { type: mongoose.Schema.Types.Mixed, default: null }
  },
  {
    timestamps: true
  }
);

const Recording = mongoose.models.Recording || mongoose.model('Recording', recordingSchema);
export default Recording;
