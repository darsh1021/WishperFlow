import { Router } from 'express';
import {
  getDoctors,
  getDoctorProfile,
  createDoctorProfile,
  updateDoctorProfile,
  getDoctorPatients,
  getDoctorPrescriptions
} from '../controllers/doctorController.js';
import {
  getDoctorRecordings,
  createDoctorRecording,
  deleteDoctorRecording,
  updateDoctorRecording
} from '../controllers/recordingController.js';
import { handleSingleAudioUpload } from '../middlewares/uploadMiddleware.js';

const router = Router();

// Doctor Profiles CRUD
router.get('/', getDoctors);
router.post('/', createDoctorProfile);
router.get('/:doctorId', getDoctorProfile);
router.put('/:doctorId', updateDoctorProfile);

// Specific Doctor's Isolated Data
router.get('/:doctorId/patients', getDoctorPatients);
router.get('/:doctorId/prescriptions', getDoctorPrescriptions);

// Specific Doctor's Audio Recordings Vault
router.get('/:doctorId/recordings', getDoctorRecordings);
router.post('/:doctorId/recordings', handleSingleAudioUpload, createDoctorRecording);
router.delete('/:doctorId/recordings/:id', deleteDoctorRecording);
router.patch('/:doctorId/recordings/:id', updateDoctorRecording);

export default router;
