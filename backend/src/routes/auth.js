import { Router } from 'express';
import { register, login, verifyEmail } from '../controllers/authController.js';

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (must use @jecrcu.edu.in email)
 * @access  Public
 */
router.post('/register', register);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & return JWT
 * @access  Public
 */
router.post('/login', login);

/**
 * @route   GET /api/auth/verify/:token
 * @desc    Verify user email via token
 * @access  Public
 */
router.get('/verify/:token', verifyEmail);

export default router;
