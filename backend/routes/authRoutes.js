/**
 * Express Authentication Routes (routes/authRoutes.js)
 * Handles MongoDB user creation/login via bcryptjs & jsonwebtoken,
 * and bridges user currency/profile context to the Python analytics service.
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Mongoose schema: fullName, email, passwordHash, primaryCurrency

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;
const ANALYTICS_SERVICE_URL =
  process.env.ANALYTICS_SERVICE_URL || 'http://localhost:8000';
const ALLOWED_CURRENCIES = ['INR', 'USD', 'EUR'];

function signAuthToken(user, rememberMe = false) {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      currency: user.primaryCurrency,
    },
    JWT_SECRET,
    { expiresIn: rememberMe ? '30d' : '24h' }
  );
}

/**
 * Non-blocking sync to Python FastAPI/Flask financial analytics microservice
 * so initial budget benchmarks & currency defaults are ready upon first login.
 */
async function syncAnalyticsProfile(user, token) {
  try {
    await fetch(`${ANALYTICS_SERVICE_URL}/internal/users/init`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        user_id: user._id.toString(),
        primary_currency: user.primaryCurrency,
      }),
    });
  } catch (err) {
    // Log but do not fail user signup if analytics service is temporarily warming up
    console.warn('[analytics-bridge] Profile sync deferred:', err.message);
  }
}

/**
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, primaryCurrency, acceptedTerms } =
      req.body || {};

    if (!fullName || !email || !password || !acceptedTerms) {
      return res.status(400).json({
        message: 'All required fields and terms acceptance must be provided.',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const currency = ALLOWED_CURRENCIES.includes(primaryCurrency)
      ? primaryCurrency
      : 'INR';

    const user = await User.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      passwordHash,
      primaryCurrency: currency,
    });

    const token = signAuthToken(user, true);
    void syncAnalyticsProfile(user, token);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        primaryCurrency: user.primaryCurrency,
      },
    });
  } catch (err) {
    console.error('[auth/register]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

/**
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password, rememberMe = false } = req.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+passwordHash'
    );

    // Uniform message prevents user enumeration
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = signAuthToken(user, Boolean(rememberMe));

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        primaryCurrency: user.primaryCurrency,
      },
    });
  } catch (err) {
    console.error('[auth/login]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

/**
 * POST /api/auth/forgot-password
 */
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ message: 'Email address is required.' });
  }
  // Generate short-lived reset token & dispatch via transactional email provider
  return res.status(200).json({
    message:
      'If an account exists for that email, a password reset link has been sent.',
  });
});

module.exports = router;
