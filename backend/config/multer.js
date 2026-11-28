import multer from 'multer';

// In-memory Multer storage for clinical audio recordings (25MB limit)
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024 // 25 MB limit
  }
});
