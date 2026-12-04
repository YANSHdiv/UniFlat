import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../config/db.js';
import { registerSchema, loginSchema } from '../utils/validators.js';
import { sendVerificationEmail } from '../utils/email.js';

const SALT_ROUNDS = 12;

/**
 * Generate a signed JWT for the given user id.
 * @param {string} id
 * @returns {string}
 */
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// ─── POST /api/auth/register ─────────────────────────────────────────────────

/**
 * Register a new user.
 * - Validates payload via Joi (including @jecrcu.edu.in domain check)
 * - Hashes password
 * - Creates DB row
 * - Sends verification email
 */
export const register = async (req, res, next) => {
  try {
    // 1. Validate
    const { error, value } = registerSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      return res.status(400).json({
        success: false,
        data: null,
        message: error.details.map((d) => d.message).join('; '),
      });
    }

    const { email, password, full_name, gender, university_id } = value;

    // 2. Check for existing user
    const existing = await query('SELECT id FROM users WHERE email = $1', [
      email,
    ]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        data: null,
        message: 'An account with this email already exists.',
      });
    }

    // 3. Hash password
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    // 4. Generate verification token
    const verification_token = uuidv4();

    // 5. Insert user
    const { rows } = await query(
      `INSERT INTO users (email, password_hash, full_name, gender, university_id, verification_token)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, email, full_name, gender, university_id, is_verified, created_at`,
      [email, password_hash, full_name, gender, university_id || null, verification_token],
    );

    // 6. Send verification email if SMTP is configured
    const smtpConfigured = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
    if (smtpConfigured) {
      sendVerificationEmail(email, verification_token).catch((err) =>
        console.error('[EMAIL] Failed to send verification email:', err.message),
      );
    } else {
      console.warn('[EMAIL] SMTP not configured; returning verification_token for in-app verification.');
    }

    // 7. Respond
    const user = rows[0];
    const token = signToken(user.id);

    return res.status(201).json({
      success: true,
      data: {
        user,
        token,
        ...(smtpConfigured ? {} : { verification_token }),
      },
      message: smtpConfigured
        ? 'Registration successful. Please check your email to verify your account.'
        : 'Registration successful. Complete verification to activate your account.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/login ────────────────────────────────────────────────────

/**
 * Log in an existing user.
 * - Validates credentials
 * - Checks email verification status
 * - Returns JWT
 */
export const login = async (req, res, next) => {
  try {
    // 1. Validate
    const { error, value } = loginSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      return res.status(400).json({
        success: false,
        data: null,
        message: error.details.map((d) => d.message).join('; '),
      });
    }

    const { email, password } = value;

    // 2. Fetch user
    const { rows } = await query(
      `SELECT id, email, password_hash, full_name, gender, bio, avatar_url,
              university_id, is_verified, created_at
       FROM users WHERE email = $1`,
      [email],
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Invalid email or password.',
      });
    }

    const user = rows[0];

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Invalid email or password.',
      });
    }

    // 4. Check verified
    if (!user.is_verified) {
      return res.status(403).json({
        success: false,
        data: null,
        message:
          'Email not verified. Please check your inbox for the verification link.',
      });
    }

    // 5. Remove sensitive fields and respond
    delete user.password_hash;
    const token = signToken(user.id);

    return res.status(200).json({
      success: true,
      data: { user, token },
      message: 'Login successful.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/auth/verify/:token ─────────────────────────────────────────────

/**
 * Verify a user's email using the token sent via email.
 */
export const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;

    const { rows } = await query(
      `UPDATE users
       SET is_verified = TRUE, verification_token = NULL, updated_at = NOW()
       WHERE verification_token = $1 AND is_verified = FALSE
       RETURNING id, email, full_name, is_verified`,
      [token],
    );

    if (rows.length === 0) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Invalid or expired verification token.',
      });
    }

    return res.status(200).json({
      success: true,
      data: rows[0],
      message: 'Email verified successfully. You can now log in.',
    });
  } catch (err) {
    next(err);
  }
};
