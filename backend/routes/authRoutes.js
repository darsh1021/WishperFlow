import { Router } from 'express';
import {
  loginDoctor,
  signupDoctor,
  getCurrentDoctor,
  getSeedDoctors
} from '../controllers/authController.js';

const router = Router();

router.post('/login', loginDoctor);
router.post('/signup', signupDoctor);
router.get('/me', getCurrentDoctor);
router.get('/seed-accounts', getSeedDoctors);

export default router;
