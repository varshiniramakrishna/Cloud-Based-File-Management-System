const multer = require('multer');
const multerS3 = require('multer-s3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const { s3Client, BUCKET_NAME } = require('../config/s3');

const ALLOWED_TYPES = (process.env.ALLOWED_FILE_TYPES || '').split(',');
const MAX_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024; // 50MB

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.length && !ALLOWED_TYPES.includes(file.mimetype)) {
    return cb(new Error(`File type ${file.mimetype} is not allowed`), false);
  }
  cb(null, true);
};

const upload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: BUCKET_NAME,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: (req, file, cb) => {
      cb(null, {
        fieldName: file.fieldname,
        uploadedBy: req.user._id.toString(),
        originalName: file.originalname
      });
    },
    key: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const uniqueKey = `uploads/${req.user._id}/${uuidv4()}${ext}`;
      cb(null, uniqueKey);
    },
    acl: 'private'
  }),
  limits: { fileSize: MAX_SIZE },
  fileFilter
});

module.exports = upload;
