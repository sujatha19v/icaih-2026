const express = require('express');
const adminAuth = require('../middleware/adminAuth');
const AdminService = require('../services/adminService');

const router = express.Router();
const run = handler => async (req, res) => {
  try {
    await handler(req, res);
  } catch (error) {
    if (!error.status) console.error('Admin request failed:', error.message);
    res.status(error.status || 500).json({ ok: false, message: error.status ? error.message : 'Something went wrong. Please try again.' });
  }
};

router.get('/summary', adminAuth('scanner'), run(async (req, res) => {
  res.json({ ok: true, role: req.adminRole, ...(await AdminService.counts()) });
}));
router.post('/search', adminAuth('scanner'), run(async (req, res) => {
  res.json({ ok: true, people: await AdminService.search(req.body?.text) });
}));
router.post('/enter', adminAuth('scanner'), run(async (req, res) => {
  res.json({ ok: true, ...(await AdminService.enter(req.body || {})) });
}));
router.get('/registrations.xlsx', adminAuth('admin'), run(async (_req, res) => {
  const file = await AdminService.excel();
  res.set({
    'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'Content-Disposition': 'attachment; filename="ICAIH_2027_Registrations.xlsx"'
  });
  res.send(file);
}));

module.exports = router;
