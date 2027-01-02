const express = require('express');
const controller = require('../controllers/sponsorController');

const adminAuth = require('../middleware/adminAuth');

const router = express.Router();
router.post('/', controller.submitInquiry);
router.get('/', adminAuth('admin'), controller.getAll);

module.exports = router;
