const express = require('express');
const router = express.Router();
const { uploadFile, getFiles, getDownloadUrl, deleteFile, getStats } = require('../controllers/fileController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/stats', getStats);
router.get('/', getFiles);
router.post('/upload', upload.single('file'), uploadFile);
router.get('/:id/download', getDownloadUrl);
router.delete('/:id', deleteFile);

module.exports = router;
