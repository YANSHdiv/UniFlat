import { Router } from 'express';
import auth from '../middleware/auth.js';
import verified from '../middleware/verified.js';
import uploadMiddleware from '../middleware/upload.js';
import { upload, remove } from '../controllers/imageController.js';

const router = Router();

// All image routes require auth + verified email
router.use(auth, verified);

/**
 * @route   POST /api/images/upload
 * @desc    Upload an image to Cloudinary and save record in DB
 * @access  Private (verified)
 * @body    multipart/form-data — field "image", plus "listing_id" and optional "position"
 */
router.post('/upload', uploadMiddleware.single('image'), upload);

/**
 * @route   DELETE /api/images/:id
 * @desc    Delete an image from Cloudinary and DB
 * @access  Private (verified)
 */
router.delete('/:id', remove);

export default router;
