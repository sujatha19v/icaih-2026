const express = require('express');
const controller = require('../controllers/registrationController');

const adminAuth = require('../middleware/adminAuth');

const router = express.Router();

router.post('/', controller.register);
router.get('/', adminAuth('admin'), controller.getAll);

module.exports = router;
