const crypto = require('crypto');
const QRCode = require('qrcode');

const PUBLIC_API_URL = String(process.env.PUBLIC_API_URL || 'https://icaih-2026-production.up.railway.app').replace(/\/+$/, '');
const TOKEN_PATTERN = /^[a-f0-9]{24}$/;

// The QR holds the Registration ID and a secret code, so nobody can make a pass by guessing an ID.
const PassService = {
  newToken: () => crypto.randomBytes(12).toString('hex'),
  isToken: value => TOKEN_PATTERN.test(String(value || '')),
  qrText: (refId, token) => `ICAIH2027|${refId}|${token}`,
  qrUrl: token => `${PUBLIC_API_URL}/api/pass/qr/${token}.png`,
  qrPng: (refId, token) => QRCode.toBuffer(PassService.qrText(refId, token), { width: 480, margin: 3, errorCorrectionLevel: 'M' }),

  parse(value) {
    const [prefix, refId, token] = String(value || '').trim().split('|');
    return prefix === 'ICAIH2027' && refId && TOKEN_PATTERN.test(token || '') ? { refId, token } : null;
  }
};

module.exports = PassService;
