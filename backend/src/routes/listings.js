import { Router } from 'express';
import auth from '../middleware/auth.js';
import verified from '../middleware/verified.js';
import {
  getListings,
  getMyListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  toggleSaveListing,
  getSavedListings,
} from '../controllers/listingController.js';

const router = Router();

// All listing routes require auth + verified email
router.use(auth, verified);

/**
 * @route   GET /api/listings/saved/all
 * @desc    Get all saved/favourited listings for the current user
 * @access  Private (verified)
 *
 * NOTE: This must be defined BEFORE the /:id route to avoid
 * "saved" being captured as a UUID param.
 */
router.get('/saved/all', getSavedListings);

/**
 * @route   GET /api/listings/my
 * @desc    Get current user's own listings
 * @access  Private (verified)
 */
router.get('/my', getMyListings);

/**
 * @route   GET /api/listings
 * @desc    List all active listings with filters & pagination
 * @access  Private (verified)
 */
router.get('/', getListings);

/**
 * @route   GET /api/listings/:id
 * @desc    Get a single listing by ID with images and owner info
 * @access  Private (verified)
 */
router.get('/:id', getListingById);

/**
 * @route   POST /api/listings
 * @desc    Create a new listing
 * @access  Private (verified)
 */
router.post('/', createListing);

/**
 * @route   PATCH /api/listings/:id
 * @desc    Update an existing listing (owner only)
 * @access  Private (verified)
 */
router.patch('/:id', updateListing);

/**
 * @route   DELETE /api/listings/:id
 * @desc    Delete a listing (owner only)
 * @access  Private (verified)
 */
router.delete('/:id', deleteListing);

/**
 * @route   POST /api/listings/:id/save
 * @desc    Toggle save/unsave a listing
 * @access  Private (verified)
 */
router.post('/:id/save', toggleSaveListing);

export default router;
