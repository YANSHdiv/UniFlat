import { Router } from 'express';
import auth from '../middleware/auth.js';
import verified from '../middleware/verified.js';
import { getBrokers } from '../controllers/brokerController.js';

const router = Router();

// All broker routes require auth + verified email
router.use(auth, verified);

/**
 * @route   GET /api/brokers
 * @desc    List all brokers (optionally filter by ?area=)
 * @access  Private (verified)
 */
router.get('/', getBrokers);

export default router;
