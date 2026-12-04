import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

/**
 * JWT authentication middleware.
 * Expects header: Authorization: Bearer <token>
 * On success attaches the full user row (minus password_hash) to req.user.
 */
const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Authentication required. Please provide a valid token.',
      });
    }

    const token = header.split(' ')[1];

    /** @type {{ id: string }} */
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const msg =
        err.name === 'TokenExpiredError'
          ? 'Token has expired. Please log in again.'
          : 'Invalid token. Please log in again.';
      return res.status(401).json({ success: false, data: null, message: msg });
    }

    const { rows } = await query(
      `SELECT id, email, full_name, gender, bio, avatar_url, university_id,
              is_verified, created_at, updated_at
       FROM users WHERE id = $1`,
      [decoded.id],
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'User belonging to this token no longer exists.',
      });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    next(err);
  }
};

export default auth;
