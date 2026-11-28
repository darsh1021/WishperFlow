import Doctor from '../models/Doctor.js';
import Recording from '../models/Recording.js';
import Patient from '../models/Patient.js';
import Prescription from '../models/Prescription.js';
import { isDbConnected } from '../config/db.js';
import {
  doctors as memoryDoctors,
  recordings as memoryRecordings,
  patients as memoryPatients,
  prescriptions as memoryPrescriptions
} from '../models/memoryStore.js';

// GET /api/doctors - List all doctor profiles with their individual statistics
export async function getDoctors(req, res) {
  try {
    let docs = [];
    if (isDbConnected()) {
      docs = await Doctor.find().lean();
    } else {
      docs = memoryDoctors;
    }

    const doctorsWithStats = await Promise.all(
      docs.map(async (doc) => {
        let recCount = 0;
        let patCount = 0;
        let totalDurationSec = 0;

        if (isDbConnected()) {
          const recs = await Recording.find({ doctorId: doc.id }).select('durationSec').lean();
          recCount = recs.length;
          totalDurationSec = recs.reduce((sum, r) => sum + (r.durationSec || 0), 0);
          patCount = await Patient.countDocuments({ doctorId: doc.id });
        } else {
          const docRecordings = memoryRecordings.filter((r) => r.doctorId === doc.id);
          const docPatients = memoryPatients.filter((p) => p.doctorId === doc.id);
          recCount = docRecordings.length;
          patCount = docPatients.length;
          totalDurationSec = docRecordings.reduce((sum, r) => sum + (r.durationSec || 0), 0);
        }

        const { password: _, _id, __v, ...rest } = doc;
        return {
          ...rest,
          totalRecordings: recCount,
          totalPatients: patCount,
          totalDurationSec,
          totalMinutes: Math.round(totalDurationSec / 60)
        };
      })
    );

    res.json({ success: true, data: doctorsWithStats });
  } catch (err) {
    console.error('getDoctors error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// GET /api/doctors/:doctorId - Get a single specific doctor profile
export async function getDoctorProfile(req, res) {
  try {
    const { doctorId } = req.params;
    let doctor = null;

    if (isDbConnected()) {
      doctor = await Doctor.findOne({ id: doctorId }).lean();
    } else {
      doctor = memoryDoctors.find((d) => d.id === doctorId);
    }

    if (!doctor) {
      return res.status(404).json({ success: false, error: 'Doctor profile not found' });
    }

    let recCount = 0;
    let patCount = 0;
    let totalDurationSec = 0;

    if (isDbConnected()) {
      const recs = await Recording.find({ doctorId }).select('durationSec').lean();
      recCount = recs.length;
      totalDurationSec = recs.reduce((sum, r) => sum + (r.durationSec || 0), 0);
      patCount = await Patient.countDocuments({ doctorId });
    } else {
      const docRecordings = memoryRecordings.filter((r) => r.doctorId === doctorId);
      const docPatients = memoryPatients.filter((p) => p.doctorId === doctorId);
      recCount = docRecordings.length;
      patCount = docPatients.length;
      totalDurationSec = docRecordings.reduce((sum, r) => sum + (r.durationSec || 0), 0);
    }

    const { password: _, _id, __v, ...profile } = doctor;
    res.json({
      success: true,
      data: {
        ...profile,
        totalRecordings: recCount,
        totalPatients: patCount,
        totalDurationSec,
        totalMinutes: Math.round(totalDurationSec / 60)
      }
    });
  } catch (err) {
    console.error('getDoctorProfile error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// POST /api/doctors - Create a new separate doctor profile
export async function createDoctorProfile(req, res) {
  try {
    const {
      name,
      email = '',
      title = 'MD (General Medicine)',
      role = 'Physician',
      regNo = '',
      clinicName = '',
      department = '',
      phone = '',
      experience = '5 years',
      preferredLanguage = 'mr',
      bio = ''
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Doctor name is required' });
    }

    const id = `dr-${Date.now()}`;
    const tenantId = `tenant-${Date.now()}`;
    const initials = name
      .replace(/^Dr\.\s*/i, '')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'DR';

    const newDoctor = {
      id,
      tenantId,
      name: name.startsWith('Dr.') ? name : `Dr. ${name}`,
      email: email.trim().toLowerCase(),
      title,
      role,
      regNo: regNo || `MCI-${Math.floor(10000 + Math.random() * 90000)}`,
      initials,
      clinicName: clinicName || 'Private Practice Clinic',
      department: department || role,
      phone,
      experience,
      preferredLanguage,
      bio
    };

    let saved = newDoctor;
    if (isDbConnected()) {
      const doc = await Doctor.create(newDoctor);
      saved = doc.toObject();
    }
    memoryDoctors.push(newDoctor);

    const { password: _, _id, __v, ...profile } = saved;
    res.status(201).json({ success: true, data: profile });
  } catch (err) {
    console.error('createDoctorProfile error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// PUT /api/doctors/:doctorId - Update an existing doctor's profile
export async function updateDoctorProfile(req, res) {
  try {
    const { doctorId } = req.params;
    let updated = null;

    if (isDbConnected()) {
      const existing = await Doctor.findOne({ id: doctorId });
      if (!existing) {
        return res.status(404).json({ success: false, error: 'Doctor profile not found' });
      }

      Object.assign(existing, req.body);
      if (req.body.name) {
        existing.initials = req.body.name
          .replace(/^Dr\.\s*/i, '')
          .split(' ')
          .map((n) => n[0])
          .join('')
          .substring(0, 2)
          .toUpperCase() || existing.initials;
      }
      await existing.save();
      updated = existing.toObject();
    } else {
      const index = memoryDoctors.findIndex((d) => d.id === doctorId);
      if (index === -1) {
        return res.status(404).json({ success: false, error: 'Doctor profile not found' });
      }
      const existing = memoryDoctors[index];
      updated = { ...existing, ...req.body, id: existing.id };
      if (req.body.name) {
        updated.initials = req.body.name
          .replace(/^Dr\.\s*/i, '')
          .split(' ')
          .map((n) => n[0])
          .join('')
          .substring(0, 2)
          .toUpperCase() || existing.initials;
      }
      memoryDoctors[index] = updated;
    }

    const { password: _, _id, __v, ...profile } = updated;
    res.json({ success: true, data: profile });
  } catch (err) {
    console.error('updateDoctorProfile error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// GET /api/doctors/:doctorId/patients - Get only patients assigned to this specific doctor
export async function getDoctorPatients(req, res) {
  try {
    const { doctorId } = req.params;
    let docPatients = [];

    if (isDbConnected()) {
      docPatients = await Patient.find({ doctorId }).sort({ createdAt: -1 }).lean();
    } else {
      docPatients = memoryPatients.filter((p) => !p.doctorId || p.doctorId === doctorId);
    }

    res.json({ success: true, doctorId, count: docPatients.length, data: docPatients });
  } catch (err) {
    console.error('getDoctorPatients error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// GET /api/doctors/:doctorId/prescriptions - Get only prescriptions created by this specific doctor
export async function getDoctorPrescriptions(req, res) {
  try {
    const { doctorId } = req.params;
    let docPrescriptions = [];

    if (isDbConnected()) {
      docPrescriptions = await Prescription.find({ doctorId }).sort({ createdAt: -1 }).lean();
    } else {
      docPrescriptions = memoryPrescriptions.filter((p) => !p.doctorId || p.doctorId === doctorId);
    }

    res.json({ success: true, doctorId, count: docPrescriptions.length, data: docPrescriptions });
  } catch (err) {
    console.error('getDoctorPrescriptions error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}
