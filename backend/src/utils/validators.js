import Joi from 'joi';

/** Allowed university email domain */
const UNIVERSITY_DOMAIN = '@jecrcu.edu.in';

// ─── Auth Schemas ────────────────────────────────────────────────────────────

/**
 * Validates user registration payload.
 */
export const registerSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .custom((value, helpers) => {
      if (!value.endsWith(UNIVERSITY_DOMAIN)) {
        return helpers.error('any.custom', {
          message: `Email must end with ${UNIVERSITY_DOMAIN}`,
        });
      }
      return value.toLowerCase().trim();
    })
    .messages({
      'any.custom': `Email must end with ${UNIVERSITY_DOMAIN}`,
    }),
  password: Joi.string().min(8).max(128).required().messages({
    'string.min': 'Password must be at least 8 characters long.',
  }),
  full_name: Joi.string().trim().min(2).max(100).required(),
  gender: Joi.string().valid('male', 'female', 'other').required(),
  university_id: Joi.string().trim().max(50).allow('', null),
});

/**
 * Validates login payload.
 */
export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// ─── Listing Schema ─────────────────────────────────────────────────────────

/**
 * Validates listing creation / update payload.
 */
export const listingSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().max(5000).allow('', null),
  rent_price: Joi.number().min(0).required(),
  address: Joi.string().trim().max(500).allow('', null),
  gender_pref: Joi.string().valid('male', 'female', 'any').default('any'),
  num_rooms: Joi.number().integer().min(1).default(1),
  move_in_date: Joi.date().iso().allow(null),
  listing_type: Joi.string()
    .valid('flat', 'flatmate_request')
    .default('flat'),
  is_active: Joi.boolean().default(true),
});

// ─── Profile Schema ─────────────────────────────────────────────────────────

/**
 * Validates profile update payload (all fields optional).
 */
export const updateProfileSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(100),
  bio: Joi.string().trim().max(2000).allow('', null),
  gender: Joi.string().valid('male', 'female', 'other'),
  avatar_url: Joi.string().uri().allow('', null),
  university_id: Joi.string().trim().max(50).allow('', null),
}).min(1); // at least one field required
