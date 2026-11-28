import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    tenantId: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    title: { type: String, default: 'MD (General Medicine)' },
    role: { type: String, default: 'General Physician' },
    regNo: { type: String, default: '' },
    initials: { type: String, default: 'DR' },
    clinicName: { type: String, default: 'Private Clinical Practice' },
    department: { type: String, default: '' },
    phone: { type: String, default: '' },
    experience: { type: String, default: '5 years' },
    preferredLanguage: { type: String, default: 'mr' },
    bio: { type: String, default: '' }
  },
  {
    timestamps: true
  }
);

// Prevent mongoose OverwriteModelError
const Doctor = mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);
export default Doctor;
