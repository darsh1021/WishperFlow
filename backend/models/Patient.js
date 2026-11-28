import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    doctorId: { type: String, required: true, index: true },
    initials: { type: String, default: 'PT' },
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: '' },
    whatsappStatus: { type: String, default: 'Not Shared' },
    lastSharedAt: { type: String, default: null },
    lastPrescriptionId: { type: String, default: null },
    age: { type: String, default: '—' },
    meta: { type: String, default: '' },
    lastVisitDate: { type: String, default: 'Today' },
    bp: { type: String, default: '—' },
    sugar: { type: String, default: '—' },
    lastMeds: [
      {
        name: { type: String },
        dose: { type: String },
        how: { type: String }
      }
    ]
  },
  {
    timestamps: true
  }
);

const Patient = mongoose.models.Patient || mongoose.model('Patient', patientSchema);
export default Patient;
