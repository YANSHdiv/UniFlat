/**
 * Middleware that ensures the authenticated user has verified their email.
 * Must be used AFTER the auth middleware so that req.user is available.
 */
const verified = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      data: null,
      message: 'Authentication required.',
    });
  }

  if (!req.user.is_verified) {
    return res.status(403).json({
      success: false,
      data: null,
      message: 'Please verify your email before accessing this resource.',
    });
  }

  next();
};

export default verified;
