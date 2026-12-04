import { query } from '../config/db.js';

// ─── GET /api/brokers ───────────────────────────────────────────────────────

/**
 * List all brokers, optionally filtered by area.
 */
export const getBrokers = async (req, res, next) => {
  try {
    const { area, sort } = req.query;

    let sql = 'SELECT * FROM brokers';
    const params = [];

    if (area) {
      sql += ' WHERE area ILIKE $1';
      params.push(`%${area}%`);
    }

    // Sort by rating descending by default
    if (sort === 'rating') {
      sql += ' ORDER BY rating DESC';
    } else {
      sql += ' ORDER BY name ASC';
    }

    const { rows } = await query(sql, params);

    return res.status(200).json({
      success: true,
      data: rows,
      message: 'Brokers retrieved.',
    });
  } catch (err) {
    next(err);
  }
};
