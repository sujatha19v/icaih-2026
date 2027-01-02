const crypto = require('crypto');

// ADMIN_PASSWORD opens everything. SCANNER_PASSWORD (optional) opens only the entry scanner, for volunteers.
const MIN_LENGTH = 10;
const digest = value => crypto.createHash('sha256').update(String(value)).digest();
const matches = (given, expected) => Boolean(expected) && crypto.timingSafeEqual(digest(given), digest(expected));
const passwordFrom = name => {
  const value = String(process.env[name] || '').trim();
  return value.length >= MIN_LENGTH ? value : '';
};

// 10 wrong passwords lock that address for 15 minutes.
const failures = new Map();
const WINDOW_MS = 15 * 60 * 1000;

function adminAuth(role = 'admin') {
  return (req, res, next) => {
    const admin = passwordFrom('ADMIN_PASSWORD');
    if (!admin) return res.status(503).json({ ok: false, message: 'The admin password is not set on the server yet.' });

    const now = Date.now();
    const recent = (failures.get(req.ip) || []).filter(time => now - time < WINDOW_MS);
    if (recent.length >= 10) return res.status(429).json({ ok: false, message: 'Too many wrong passwords. Please try again after 15 minutes.' });

    let given = '';
    try { given = decodeURIComponent(req.get('x-admin-password') || ''); } catch (_) { /* wrong password */ }
    if (matches(given, admin)) req.adminRole = 'admin';
    else if (matches(given, passwordFrom('SCANNER_PASSWORD'))) req.adminRole = 'scanner';
    else {
      if (failures.size > 5000) failures.clear();
      if (given) failures.set(req.ip, [...recent, now]); // just opening a closed list is not a password attempt
      return res.status(401).json({ ok: false, message: 'Wrong password.' });
    }
    if (role === 'admin' && req.adminRole !== 'admin') return res.status(403).json({ ok: false, message: 'This password can only scan passes.' });
    res.set('Cache-Control', 'no-store');
    return next();
  };
}

module.exports = adminAuth;
