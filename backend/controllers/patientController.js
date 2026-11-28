import Patient from '../models/Patient.js';
import { isDbConnected } from '../config/db.js';
import { patients as memoryPatients } from '../models/memoryStore.js';

// GET /api/patients
export async function getPatients(req, res) {
  try {
    let list = [];
    if (isDbConnected()) {
      list = await Patient.find().sort({ createdAt: -1 }).lean();
    } else {
      list = memoryPatients;
    }
    res.json({ success: true, data: list });
  } catch (err) {
    console.error('getPatients error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// GET /api/patients/:id
export async function getPatientById(req, res) {
  try {
    let patient = null;
    if (isDbConnected()) {
      patient = await Patient.findOne({ id: req.params.id }).lean();
    } else {
      patient = memoryPatients.find((p) => p.id === req.params.id);
    }

    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }
    res.json({ success: true, data: patient });
  } catch (err) {
    console.error('getPatientById error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// POST /api/patients
export async function createPatient(req, res) {
  try {
    const newPatientData = {
      id: req.body.id || `patient-${Date.now()}`,
      doctorId: req.body.doctorId || 'dr-deshmukh',
      whatsappStatus: 'Not Shared',
      lastSharedAt: null,
      ...req.body
    };

    let created = newPatientData;
    if (isDbConnected()) {
      const doc = await Patient.create(newPatientData);
      created = doc.toObject();
    }
    memoryPatients.push(newPatientData);

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    console.error('createPatient error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// PATCH /api/patients/:id
export async function updatePatient(req, res) {
  try {
    const { id } = req.params;
    const { phone, whatsappStatus, lastSharedAt } = req.body;
    let updated = null;

    if (isDbConnected()) {
      const doc = await Patient.findOne({ id });
      if (!doc) {
        return res.status(404).json({ success: false, error: 'Patient not found' });
      }
      if (phone !== undefined) doc.phone = phone;
      if (whatsappStatus !== undefined) doc.whatsappStatus = whatsappStatus;
      if (lastSharedAt !== undefined) doc.lastSharedAt = lastSharedAt;
      await doc.save();
      updated = doc.toObject();
    } else {
      const patient = memoryPatients.find((p) => p.id === id);
      if (!patient) {
        return res.status(404).json({ success: false, error: 'Patient not found' });
      }
      if (phone !== undefined) patient.phone = phone;
      if (whatsappStatus !== undefined) patient.whatsappStatus = whatsappStatus;
      if (lastSharedAt !== undefined) patient.lastSharedAt = lastSharedAt;
      updated = patient;
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('updatePatient error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}
