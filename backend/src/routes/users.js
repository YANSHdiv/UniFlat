import { Router } from 'express';
import auth from '../middleware/auth.js';
import { getMe, updateMe } from '../controllers/userController.js';

const router = Router();

// All user routes require authentication
router.use(auth);

/**
 * @route   GET /api/users/me
 * @desc    Get current user's profile
 * @access  Private
 */
router.get('/me', getMe);

/**
 * @route   PATCH /api/users/me
 * @desc    Update current user's profile
 * @access  Private
 */
router.patch('/me', updateMe);

export default router;
