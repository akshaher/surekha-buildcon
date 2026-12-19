import { Router } from 'express';
import passport from 'passport';
import { env } from '../config/env.js';

const router = Router();

function ensureOAuthConfigured(_req, res, next) {
  if (!env.google.clientId || !env.google.clientSecret) {
    return res.status(503).json({
      message: 'Google OAuth is not configured on the server.',
    });
  }
  return next();
}

// Initiate Google OAuth 2.0 with CSRF state validation
router.get(
  '/google',
  ensureOAuthConfigured,
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    state: true,
    prompt: 'select_account',
  }),
);

// Google OAuth 2.0 callback
router.get(
  '/google/callback',
  ensureOAuthConfigured,
  (req, res, next) => {
    passport.authenticate('google', (err, user, info) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        const reason = encodeURIComponent(info?.message || 'oauth_failed');
        return res.redirect(`${env.clientUrl.replace(/\/$/, '')}/login?authError=${reason}`);
      }
      return req.logIn(user, (loginErr) => {
        if (loginErr) {
          return next(loginErr);
        }
        return res.redirect(`${env.clientUrl.replace(/\/$/, '')}/login`);
      });
    })(req, res, next);
  },
);

// Get current authenticated user
router.get('/me', (req, res) => {
  if (!req.isAuthenticated || !req.isAuthenticated() || !req.user) {
    return res.status(401).json({
      authenticated: false,
      user: null,
    });
  }

  return res.status(200).json({
    authenticated: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      avatar: req.user.avatar,
      provider: req.user.provider,
    },
  });
});

// Logout & destroy server-side session
router.post('/logout', (req, res, next) => {
  req.logout((logoutErr) => {
    if (logoutErr) {
      return next(logoutErr);
    }
    if (!req.session) {
      res.clearCookie('sb.sid');
      return res.status(200).json({ message: 'Logged out successfully.' });
    }
    return req.session.destroy((sessionErr) => {
      if (sessionErr) {
        return next(sessionErr);
      }
      res.clearCookie('sb.sid', {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.isProd,
      });
      return res.status(200).json({ message: 'Logged out successfully.' });
    });
  });
});

export default router;
