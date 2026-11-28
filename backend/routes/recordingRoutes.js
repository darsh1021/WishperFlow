import { Router } from 'express';
import { streamRecordingAudio } from '../controllers/recordingController.js';

const router = Router();

// Stream audio for any recording
router.get('/:id/audio', streamRecordingAudio);

export default router;
