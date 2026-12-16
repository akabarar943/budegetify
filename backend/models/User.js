const crypto = require('crypto');

/**
 * In-memory User model compatible with the Mongoose queries used in authRoutes.js
 * (supports both `await User.findOne(q)` and `await User.findOne(q).select('+passwordHash')`).
 */
const users = new Map();

function buildQuery(email) {
  const normalized = String(email || '').trim().toLowerCase();
  let includeHash = false;

  const query = {
    select(fields) {
      if (typeof fields === 'string' && fields.includes('passwordHash')) {
        includeHash = true;
      }
      return query;
    },
    then(resolve, reject) {
      try {
        const record = users.get(normalized) || null;
        if (!record) {
          resolve(null);
          return;
        }
        if (includeHash) {
          resolve({ ...record });
          return;
        }
        const { passwordHash, ...safeUser } = record;
        resolve(safeUser);
      } catch (err) {
        reject(err);
      }
    },
  };

  return query;
}

const User = {
  findOne(filter = {}) {
    return buildQuery(filter.email);
  },

  async create({ fullName, email, passwordHash, primaryCurrency = 'INR' }) {
    const normalized = String(email).trim().toLowerCase();
    const record = {
      _id: crypto.randomUUID(),
      fullName,
      email: normalized,
      passwordHash,
      primaryCurrency,
      createdAt: new Date().toISOString(),
    };
    users.set(normalized, record);
    const { passwordHash: _omit, ...safeUser } = record;
    return safeUser;
  },
};

module.exports = User;
