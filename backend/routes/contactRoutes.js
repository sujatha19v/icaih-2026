const express = require('express');
const controller = require('../controllers/contactController');

const adminAuth = require('../middleware/adminAuth');

const router = express.Router();
router.post('/', controller.sendMessage);
router.get('/', adminAuth('admin'), controller.getAll);

module.exports = router;
