import { query } from '../config/db.js';
import { listingSchema } from '../utils/validators.js';

// ─── GET /api/listings ──────────────────────────────────────────────────────

/**
 * List active listings with optional filters:
 *   - gender_pref   (male | female | any)
 *   - min_price     (number)
 *   - max_price     (number)
 *   - listing_type  (flat | flatmate_request)
 *   - search        (free-text search on title/description/address)
 *   - page / limit  (pagination, defaults 1 / 20)
 */
export const getListings = async (req, res, next) => {
  try {
    const {
      gender_pref,
      min_price,
      max_price,
      listing_type,
      search,
      page = 1,
      limit = 20,
    } = req.query;

    const conditions = ['l.is_active = TRUE'];
    const params = [];
    let idx = 1;

    if (gender_pref) {
      conditions.push(`l.gender_pref = $${idx++}`);
      params.push(gender_pref);
    }

    if (min_price !== undefined) {
      conditions.push(`l.rent_price >= $${idx++}`);
      params.push(Number(min_price));
    }

    if (max_price !== undefined) {
      conditions.push(`l.rent_price <= $${idx++}`);
      params.push(Number(max_price));
    }

    if (listing_type) {
      conditions.push(`l.listing_type = $${idx++}`);
      params.push(listing_type);
    }

    if (search) {
      conditions.push(
        `(l.title ILIKE $${idx} OR l.description ILIKE $${idx} OR l.address ILIKE $${idx})`,
      );
      params.push(`%${search}%`);
      idx++;
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const offset = (Number(page) - 1) * Number(limit);

    // Count total for pagination
    const countResult = await query(
      `SELECT COUNT(*) FROM listings l ${where}`,
      params,
    );
    const total = parseInt(countResult.rows[0].count, 10);

    // Fetch listings with owner info and first image
    const sql = `
      SELECT l.*,
             u.full_name AS owner_name,
             u.avatar_url AS owner_avatar,
             (
               SELECT json_agg(json_build_object(
                 'id', li.id, 'url', li.url, 'public_id', li.public_id, 'position', li.position
               ) ORDER BY li.position)
               FROM listing_images li WHERE li.listing_id = l.id
             ) AS images
      FROM listings l
      JOIN users u ON u.id = l.owner_id
      ${where}
      ORDER BY l.created_at DESC
      LIMIT $${idx++} OFFSET $${idx++}
    `;
    params.push(Number(limit), offset);

    const { rows } = await query(sql, params);

    return res.status(200).json({
      success: true,
      data: {
        listings: rows,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
      message: 'Listings retrieved.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/listings/my ───────────────────────────────────────────────────

/**
 * Get all listings created by the authenticated user.
 */
export const getMyListings = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT l.*,
              (
                SELECT json_agg(json_build_object(
                  'id', li.id, 'url', li.url, 'public_id', li.public_id, 'position', li.position
                ) ORDER BY li.position)
                FROM listing_images li WHERE li.listing_id = l.id
              ) AS images
       FROM listings l
       WHERE l.owner_id = $1
       ORDER BY l.created_at DESC`,
      [req.user.id],
    );

    return res.status(200).json({
      success: true,
      data: rows,
      message: 'Your listings retrieved.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/listings/:id ──────────────────────────────────────────────────

/**
 * Get a single listing by ID with images and owner info.
 */
export const getListingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { rows } = await query(
      `SELECT l.*,
              u.full_name AS owner_name,
              u.avatar_url AS owner_avatar,
              u.email AS owner_email,
              u.gender AS owner_gender,
              u.bio AS owner_bio,
              (
                SELECT json_agg(json_build_object(
                  'id', li.id, 'url', li.url, 'public_id', li.public_id, 'position', li.position
                ) ORDER BY li.position)
                FROM listing_images li WHERE li.listing_id = l.id
              ) AS images
       FROM listings l
       JOIN users u ON u.id = l.owner_id
       WHERE l.id = $1`,
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Listing not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: rows[0],
      message: 'Listing retrieved.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/listings ────────────────────────────────────────────────────

/**
 * Create a new listing.
 */
export const createListing = async (req, res, next) => {
  try {
    const { error, value } = listingSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      return res.status(400).json({
        success: false,
        data: null,
        message: error.details.map((d) => d.message).join('; '),
      });
    }

    const {
      title,
      description,
      rent_price,
      address,
      gender_pref,
      num_rooms,
      move_in_date,
      listing_type,
      is_active,
    } = value;

    const { rows } = await query(
      `INSERT INTO listings
         (owner_id, title, description, rent_price, address,
          gender_pref, num_rooms, move_in_date, listing_type, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        req.user.id,
        title,
        description || '',
        rent_price,
        address || '',
        gender_pref,
        num_rooms,
        move_in_date || null,
        listing_type,
        is_active,
      ],
    );

    return res.status(201).json({
      success: true,
      data: rows[0],
      message: 'Listing created successfully.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /api/listings/:id ────────────────────────────────────────────────

/**
 * Update an existing listing (owner only).
 */
export const updateListing = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check ownership
    const ownerCheck = await query(
      'SELECT owner_id FROM listings WHERE id = $1',
      [id],
    );
    if (ownerCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Listing not found.',
      });
    }
    if (ownerCheck.rows[0].owner_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'You can only update your own listings.',
      });
    }

    // Validate (all fields optional for PATCH)
    const patchSchema = listingSchema.fork(
      ['title', 'rent_price'],
      (field) => field.optional(),
    );
    const { error, value } = patchSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      return res.status(400).json({
        success: false,
        data: null,
        message: error.details.map((d) => d.message).join('; '),
      });
    }

    // Build dynamic SET clause
    const fields = Object.keys(value);
    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'No fields to update.',
      });
    }

    const values = Object.values(value);
    const setClauses = fields.map((f, i) => `${f} = $${i + 1}`);
    setClauses.push('updated_at = NOW()');

    const sql = `
      UPDATE listings
      SET ${setClauses.join(', ')}
      WHERE id = $${fields.length + 1}
      RETURNING *
    `;

    const { rows } = await query(sql, [...values, id]);

    return res.status(200).json({
      success: true,
      data: rows[0],
      message: 'Listing updated successfully.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/listings/:id ───────────────────────────────────────────────

/**
 * Delete a listing (owner only).
 */
export const deleteListing = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { rows } = await query(
      'DELETE FROM listings WHERE id = $1 AND owner_id = $2 RETURNING id',
      [id, req.user.id],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Listing not found or you are not the owner.',
      });
    }

    return res.status(200).json({
      success: true,
      data: null,
      message: 'Listing deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/listings/:id/save ────────────────────────────────────────────

/**
 * Toggle save/unsave (favourite) a listing.
 */
export const toggleSaveListing = async (req, res, next) => {
  try {
    const { id: listing_id } = req.params;
    const user_id = req.user.id;

    // Check listing exists
    const listingExists = await query('SELECT id FROM listings WHERE id = $1', [
      listing_id,
    ]);
    if (listingExists.rows.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Listing not found.',
      });
    }

    // Check if already saved
    const existing = await query(
      'SELECT * FROM saved_listings WHERE user_id = $1 AND listing_id = $2',
      [user_id, listing_id],
    );

    if (existing.rows.length > 0) {
      // Unsave
      await query(
        'DELETE FROM saved_listings WHERE user_id = $1 AND listing_id = $2',
        [user_id, listing_id],
      );
      return res.status(200).json({
        success: true,
        data: { saved: false },
        message: 'Listing unsaved.',
      });
    }

    // Save
    await query(
      'INSERT INTO saved_listings (user_id, listing_id) VALUES ($1, $2)',
      [user_id, listing_id],
    );

    return res.status(200).json({
      success: true,
      data: { saved: true },
      message: 'Listing saved.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/listings/saved/all ────────────────────────────────────────────

/**
 * Get all listings saved/favourited by the current user.
 */
export const getSavedListings = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT l.*,
              u.full_name AS owner_name,
              u.avatar_url AS owner_avatar,
              sl.saved_at,
              (
                SELECT json_agg(json_build_object(
                  'id', li.id, 'url', li.url, 'public_id', li.public_id, 'position', li.position
                ) ORDER BY li.position)
                FROM listing_images li WHERE li.listing_id = l.id
              ) AS images
       FROM saved_listings sl
       JOIN listings l ON l.id = sl.listing_id
       JOIN users u ON u.id = l.owner_id
       WHERE sl.user_id = $1
       ORDER BY sl.saved_at DESC`,
      [req.user.id],
    );

    return res.status(200).json({
      success: true,
      data: rows,
      message: 'Saved listings retrieved.',
    });
  } catch (err) {
    next(err);
  }
};
