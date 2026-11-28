import app from './app.js';
import { connectDB } from './config/db.js';

try {
  process.loadEnvFile();
} catch {
  // .env file optional
}

const PORT = process.env.PORT || 5000;

// Connect to MongoDB then start the server
connectDB().finally(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`===============================================`);
    console.log(`🩺 Bolo-Rx API Server running on port ${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`🎙️ Audio API:   http://localhost:${PORT}/api/audio/transcribe`);
    console.log(`👨‍⚕️ Doctors API: http://localhost:${PORT}/api/doctors`);
    console.log(`===============================================`);
  });
});
