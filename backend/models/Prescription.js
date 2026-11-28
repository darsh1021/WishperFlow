import mongoose from 'mongoose';

const prescriptionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    doctorId: { type: String, required: true, index: true },
    recordingId: { type: String, default: null },
    patientId: { type: String, default: null },
    patientName: { type: String, required: true, trim: true },
    initials: { type: String, default: 'PT' },
    age: { type: String, default: '—' },
    phone: { type: String, default: '' },
    date: { type: String, default: '' },
    bp: { type: String, default: '—' },
    sugar: { type: String, default: '—' },
    duration: { type: String, default: '30 days' },
    medicines: [
      {
        num: { type: Number },
        name: { type: String, required: true },
        dose: { type: String, default: '—' },
        howOften: { type: String, default: 'Once daily' },
        marathiHow: { type: String, default: 'दिवसातून एकदा' },
        hindiHow: { type: String, default: 'दिन में एक बार' },
        when: { type: String, default: 'After food' },
        marathiWhen: { type: String, default: 'जेवणानंतर' },
        hindiWhen: { type: String, default: 'खाने के बाद' },
        forHowLong: { type: String, default: '30 days' },
        marathiSpan: { type: String, default: '30 दिवस' },
        hindiSpan: { type: String, default: '30 दिन' }
      }
    ],
    followUp: {
      test: { type: String },
      marathiTest: { type: String },
      hindiTest: { type: String },
      date: { type: String },
      marathiDate: { type: String },
      hindiDate: { type: String },
      note: { type: String }
    },
    voiceNote: {
      duration: { type: String, default: '0:24' },
      en: { type: String, default: '' },
      mr: { type: String, default: '' },
      hi: { type: String, default: '' }
    },
    status: { type: String, default: 'confirmed' }
  },
  {
    timestamps: true
  }
);

const Prescription = mongoose.models.Prescription || mongoose.model('Prescription', prescriptionSchema);
export default Prescription;
