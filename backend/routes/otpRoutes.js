const express = require('express');
const OtpService = require('../services/otpService');

const router = express.Router();

function sendError(res, err) {
  if (!err.status) console.error('OTP error:', err);
  return res.status(err.status || 500).json({
    ok: false,
    message: err.status ? err.message : 'Something went wrong. Please try again.',
    ...(err.retryAfter ? { retryAfter: err.retryAfter } : {})
  });
}

router.get('/status', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ ok: true, enabled: OtpService.isEnabled(), problems: OtpService.getProblems() });
});

router.post('/send', async (req, res) => {
  try {
    return res.json({ ok: true, ...(await OtpService.send(req.body?.phone, req.ip)) });
  } catch (err) {
    return sendError(res, err);
  }
});

router.post('/verify', (req, res) => {
  try {
    return res.json({ ok: true, ...OtpService.verify(req.body?.phone, req.body?.otp) });
  } catch (err) {
    return sendError(res, err);
  }
});

module.exports = router;
