import multer from 'multer';

/**
 * Multer configuration — stores files in memory as Buffer objects
 * so they can be streamed directly to Cloudinary without touching disk.
 *
 * Limits:
 *  - 5 MB per file
 *  - Only image MIME types accepted
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'), false);
    }
  },
});

export default upload;
