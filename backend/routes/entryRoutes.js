const express = require('express');
const multer = require('multer');
const EntryService = require('../services/entryService');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: EntryService.MAX_FILE_BYTES, files: 1, fields: 5, fieldSize: 1000 } }).single('entryFile');

// At most 20 upload attempts an hour from one address.
const attempts = new Map();
function limitAttempts(req, res, next) {
  const now = Date.now();
  if (attempts.size > 5000) attempts.clear();
  const recent = (attempts.get(req.ip) || []).filter(time => now - time < 60 * 60 * 1000);
  if (recent.length >= 20) return res.status(429).json({ ok: false, message: 'Too many attempts. Please try again after one hour.' });
  attempts.set(req.ip, [...recent, now]);
  return next();
}

router.post('/', limitAttempts, (req, res) => {
  upload(req, res, async err => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'The file is larger than 15 MB. Please upload a smaller PDF.' : 'The file could not be read. Please try again.';
      return res.status(400).json({ ok: false, message });
    }
    try {
      return res.status(201).json({ ok: true, ...(await EntryService.upload(req.body || {}, req.file)) });
    } catch (error) {
      if (!error.status) console.error('Entry upload failed:', error.message);
      return res.status(error.status || 500).json({
        ok: false,
        message: error.status ? error.message : 'The file could not be saved. Please try again, or email it to Info@icaih.in.'
      });
    }
  });
});

// Private link sent only in the organisers' email.
router.get('/file/:token', async (req, res) => {
  try {
    const file = await EntryService.getFile(req.params.token);
    if (!file) return res.status(404).json({ ok: false, message: 'File not found.' });
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${file.file_name}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store'
    });
    return res.send(file.file_data);
  } catch (error) {
    console.error('Entry download failed:', error.message);
    return res.status(500).json({ ok: false, message: 'Could not open the file.' });
  }
});

module.exports = router;
