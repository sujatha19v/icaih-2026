const express = require('express');
const AdminModel = require('../models/adminModel');
const PassService = require('../services/passService');

const router = express.Router();

router.get('/qr/:file', async (req, res) => {
  try {
    const token = req.params.file.replace(/\.png$/, '');
    const row = PassService.isToken(token) ? await AdminModel.findByToken(token) : null;
    if (!row) return res.status(404).json({ ok: false, message: 'Pass not found.' });
    res.set({ 'Content-Type': 'image/png', 'Cache-Control': 'private, max-age=86400' });
    return res.send(await PassService.qrPng(row.ref_id, token));
  } catch (error) {
    console.error('Pass QR failed:', error.message);
    return res.status(500).json({ ok: false, message: 'Could not create the pass.' });
  }
});

module.exports = router;
