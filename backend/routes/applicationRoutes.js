const express = require('express');
const multer = require('multer');
const path = require('path');
const controller = require('../controllers/applicationController');
const { allowedFileTypes, allowedFileExtensions } = require('../services/applicationService');

const adminAuth = require('../middleware/adminAuth');

const router = express.Router();

// Files are kept in memory only (Railway storage is temporary) —
// the uploaded paper is attached to the admin email instead of being saved on disk.
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (allowedFileTypes.has(file.mimetype) || allowedFileExtensions.has(ext)) return cb(null, true);
    return cb(new Error('Invalid file type. Accepted formats: PDF, DOC, DOCX, PPT, PPTX, PNG, JPG.'));
  }
});

const applicationUpload = upload.fields([
  { name: 'submissionFile', maxCount: 1 },
  { name: 'idProofFile', maxCount: 1 },
  { name: 'paperFile', maxCount: 5 }
]);

router.post('/', (req, res, next) => {
  applicationUpload(req, res, (err) => {
    if (err) {
      console.error('Application upload error:', err.message);
      return res.status(400).json({ ok: false, message: err.message });
    }
    return controller.submit(req, res, next);
  });
});

router.get('/', adminAuth('admin'), controller.getAll);

module.exports = router;
