import { query } from '../config/db.js';
import { uploadImage, deleteImage } from '../utils/cloudStorage.js';

// ─── POST /api/images/upload ────────────────────────────────────────────────

/**
 * Upload an image to Cloudinary and save the record in the DB.
 * Expects multipart/form-data with field "image" and query param "listing_id".
 */
export const upload = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'No image file provided.',
      });
    }

    const { listing_id, position } = req.body;

    if (!listing_id) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'listing_id is required.',
      });
    }

    // Verify listing exists and belongs to user
    const listing = await query(
      'SELECT owner_id FROM listings WHERE id = $1',
      [listing_id],
    );
    if (listing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Listing not found.',
      });
    }
    if (listing.rows[0].owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'You can only upload images for your own listings.',
      });
    }

    // Upload to Cloudinary
    const { url, public_id } = await uploadImage(
      req.file.buffer,
      `uniflat/listings/${listing_id}`,
    );

    // Save to DB
    const { rows } = await query(
      `INSERT INTO listing_images (listing_id, url, public_id, position)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [listing_id, url, public_id, Number(position) || 0],
    );

    return res.status(201).json({
      success: true,
      data: rows[0],
      message: 'Image uploaded successfully.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/images/:id ─────────────────────────────────────────────────

/**
 * Delete an image from Cloudinary and remove the DB record.
 */
export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Fetch image record and verify ownership through listing
    const imageResult = await query(
      `SELECT li.*, l.owner_id
       FROM listing_images li
       JOIN listings l ON l.id = li.listing_id
       WHERE li.id = $1`,
      [id],
    );

    if (imageResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Image not found.',
      });
    }

    const image = imageResult.rows[0];

    if (image.owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'You can only delete images from your own listings.',
      });
    }

    // Delete from Cloudinary (ignore errors if public_id is empty)
    if (image.public_id) {
      await deleteImage(image.public_id).catch((err) =>
        console.error('[CLOUDINARY] Delete failed:', err.message),
      );
    }

    // Delete from DB
    await query('DELETE FROM listing_images WHERE id = $1', [id]);

    return res.status(200).json({
      success: true,
      data: null,
      message: 'Image deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};
