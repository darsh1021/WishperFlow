import { upload } from '../config/multer.js';

// Safe multer middleware wrapper to prevent unhandled 500 error on upload issues
export function handleSingleAudioUpload(req, res, next) {
  upload.single('audio')(req, res, (err) => {
    if (err) {
      console.warn('Multer upload warning:', err.message);
      return res.status(400).json({
        success: false,
        error: `File upload error: ${err.message}`
      });
    }
    next();
  });
}
