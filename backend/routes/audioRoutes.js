import { Router } from 'express';
import { transcribeAudio, simulateDictation } from '../controllers/audioController.js';
import { handleSingleAudioUpload } from '../middlewares/uploadMiddleware.js';

const router = Router();

// Audio upload & transcribe
router.post('/audio/transcribe', handleSingleAudioUpload, transcribeAudio);

// Text-only dictation simulation
router.post('/dictate/simulate', simulateDictation);

export default router;
