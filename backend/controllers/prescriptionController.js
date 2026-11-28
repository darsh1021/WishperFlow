import Prescription from '../models/Prescription.js';
import Patient from '../models/Patient.js';
import Recording from '../models/Recording.js';
import { isDbConnected } from '../config/db.js';
import {
  prescriptions as memoryPrescriptions,
  patients as memoryPatients,
  recordings as memoryRecordings
} from '../models/memoryStore.js';

// GET /api/prescriptions
export async function getPrescriptions(req, res) {
  try {
    let list = [];
    if (isDbConnected()) {
      list = await Prescription.find().sort({ createdAt: -1 }).lean();
    } else {
      list = memoryPrescriptions;
    }
    res.json({ success: true, data: list });
  } catch (err) {
    console.error('getPrescriptions error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}

// POST /api/prescriptions
export async function createPrescription(req, res) {
  try {
    const doctorId = req.body.doctorId || 'dr-deshmukh';
    const todayStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const newRx = {
      id: req.body.id || `rx-${Date.now()}`,
      doctorId,
      date: todayStr,
      createdAt: new Date(),
      ...req.body,
      status: 'confirmed'
    };

    let savedRx = newRx;
    if (isDbConnected()) {
      const doc = await Prescription.create(newRx);
      savedRx = doc.toObject();
    }
    memoryPrescriptions.unshift(newRx);

    // Mark linked recording as Confirmed if recordingId is provided
    if (req.body.recordingId) {
      if (isDbConnected()) {
        await Recording.findOneAndUpdate(
          { id: req.body.recordingId, doctorId },
          {
            $set: {
              status: 'Confirmed',
              patientName: newRx.patientName,
              bp: newRx.bp,
              sugar: newRx.sugar,
              medicinesCount: (newRx.medicines || []).length
            }
          }
        );
      }
      const rec = memoryRecordings.find((r) => r.id === req.body.recordingId && r.doctorId === doctorId);
      if (rec) {
        rec.status = 'Confirmed';
        rec.patientName = newRx.patientName || rec.patientName;
        rec.bp = newRx.bp || rec.bp;
        rec.sugar = newRx.sugar || rec.sugar;
        rec.medicinesCount = (newRx.medicines || []).length;
      }
    }

    // Upsert unique patient record per doctor
    let savedPatient = null;
    if (newRx.patientName) {
      const cleanPhone = (newRx.phone || '').replace(/\D/g, '');
      const initials = newRx.patientName
        .trim()
        .split(/\s+/)
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase() || 'PT';

      if (isDbConnected()) {
        let existingPatient = null;
        if (req.body.patientId) {
          existingPatient = await Patient.findOne({ id: req.body.patientId, doctorId });
        }
        if (!existingPatient && cleanPhone) {
          existingPatient = await Patient.findOne({
            doctorId,
            phone: { $regex: cleanPhone.slice(-10) + '$' }
          });
        }
        if (!existingPatient) {
          existingPatient = await Patient.findOne({
            doctorId,
            name: { $regex: `^${newRx.patientName.trim()}$`, $options: 'i' }
          });
        }

        const patientData = {
          id: existingPatient ? existingPatient.id : `pat-${Date.now()}`,
          doctorId,
          initials,
          name: newRx.patientName.trim(),
          phone: newRx.phone || existingPatient?.phone || '',
          whatsappStatus: existingPatient?.whatsappStatus || 'Not Shared',
          lastSharedAt: existingPatient?.lastSharedAt || null,
          lastPrescriptionId: savedRx.id,
          age: newRx.age || '—',
          meta: `${newRx.age ? `${newRx.age} · ` : ''}Last visit ${newRx.date}`,
          lastVisitDate: newRx.date,
          bp: newRx.bp || '—',
          sugar: newRx.sugar || '—',
          lastMeds: (newRx.medicines || []).map((m) => ({
            name: m.name,
            dose: m.dose,
            how: m.howOften
          }))
        };

        if (existingPatient) {
          Object.assign(existingPatient, patientData);
          await existingPatient.save();
          savedPatient = existingPatient.toObject();
        } else {
          const created = await Patient.create(patientData);
          savedPatient = created.toObject();
        }
      } else {
        const existingIndex = memoryPatients.findIndex((p) => {
          if (p.doctorId !== doctorId) return false;
          if (req.body.patientId && p.id === req.body.patientId) return true;
          const pPhone = (p.phone || '').replace(/\D/g, '');
          if (cleanPhone && pPhone && cleanPhone.slice(-10) === pPhone.slice(-10)) return true;
          return p.name?.toLowerCase() === newRx.patientName.trim().toLowerCase();
        });

        const existing = existingIndex >= 0 ? memoryPatients[existingIndex] : null;
        const patientRecord = {
          id: existing ? existing.id : `pat-${Date.now()}`,
          doctorId,
          initials,
          name: newRx.patientName.trim(),
          phone: newRx.phone || existing?.phone || '',
          whatsappStatus: existing?.whatsappStatus || 'Not Shared',
          lastSharedAt: existing?.lastSharedAt || null,
          lastPrescriptionId: newRx.id,
          age: newRx.age || '—',
          meta: `${newRx.age ? `${newRx.age} · ` : ''}Last visit ${newRx.date}`,
          lastVisitDate: newRx.date,
          bp: newRx.bp || '—',
          sugar: newRx.sugar || '—',
          lastMeds: (newRx.medicines || []).map((m) => ({
            name: m.name,
            dose: m.dose,
            how: m.howOften
          }))
        };

        if (existingIndex >= 0) {
          memoryPatients[existingIndex] = patientRecord;
        } else {
          memoryPatients.unshift(patientRecord);
        }
        savedPatient = patientRecord;
      }
    }

    res.status(201).json({
      success: true,
      message: 'Prescription confirmed and saved successfully',
      data: savedRx,
      patient: savedPatient
    });
  } catch (err) {
    console.error('createPrescription error:', err);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
}
