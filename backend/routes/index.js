import { Router } from 'express';
import authRoutes from './authRoutes.js';
import audioRoutes from './audioRoutes.js';
import doctorRoutes from './doctorRoutes.js';
import recordingRoutes from './recordingRoutes.js';
import patientRoutes from './patientRoutes.js';
import prescriptionRoutes from './prescriptionRoutes.js';

const apiRouter = Router();

// Health Check
apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Bolo-Rx Audio & Prescription API Service',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});

// Mount Sub-routers
apiRouter.use('/auth', authRoutes);
apiRouter.use('/', audioRoutes);
apiRouter.use('/doctors', doctorRoutes);
apiRouter.use('/recordings', recordingRoutes);
apiRouter.use('/patients', patientRoutes);
apiRouter.use('/prescriptions', prescriptionRoutes);

export default apiRouter;
