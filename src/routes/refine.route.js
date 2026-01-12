// Route handler for prompt refinement endpoint
const express = require('express');
const multer = require('multer');
const refineController = require('../controllers/refine.controller');

const router = express.Router();

// Multer config - store files in memory, max 10MB per file, up to 5 files
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Only images, PDFs, and DOCX files are allowed.`), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5
  }
});

// POST /api/refine - accepts text and/or files
router.post('/', (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err);
      return res.status(400).json({
        error: 'File upload error',
        message: err.message || 'Error processing file upload'
      });
    }
    
    // Normalize files array
    if (req.files && Array.isArray(req.files)) {
      const filteredFiles = req.files.filter(f => f.fieldname === 'files');
      req.files = { files: filteredFiles };
    } else {
      req.files = { files: [] };
    }
    next();
  });
}, refineController.refinePrompt);

module.exports = router;

