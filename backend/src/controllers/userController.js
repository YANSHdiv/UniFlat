import { query } from '../config/db.js';
import { updateProfileSchema } from '../utils/validators.js';

// ─── GET /api/users/me ──────────────────────────────────────────────────────

/**
 * Return the currently authenticated user's profile.
 */
export const getMe = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      data: req.user,
      message: 'Profile retrieved.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /api/users/me ────────────────────────────────────────────────────

/**
 * Update the currently authenticated user's profile.
 * Accepts: full_name, bio, gender, avatar_url, university_id
 */
export const updateMe = async (req, res, next) => {
  try {
    // 1. Validate
    const { error, value } = updateProfileSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      return res.status(400).json({
        success: false,
        data: null,
        message: error.details.map((d) => d.message).join('; '),
      });
    }

    // 2. Build dynamic SET clause
    const fields = Object.keys(value);
    const values = Object.values(value);

    const setClauses = fields.map((f, i) => `${f} = $${i + 1}`);
    setClauses.push(`updated_at = NOW()`);

    const sql = `
      UPDATE users
      SET ${setClauses.join(', ')}
      WHERE id = $${fields.length + 1}
      RETURNING id, email, full_name, gender, bio, avatar_url, university_id,
                is_verified, created_at, updated_at
    `;

    const { rows } = await query(sql, [...values, req.user.id]);

    return res.status(200).json({
      success: true,
      data: rows[0],
      message: 'Profile updated successfully.',
    });
  } catch (err) {
    next(err);
  }
};
