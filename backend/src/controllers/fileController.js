const { DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { s3Client, BUCKET_NAME } = require('../config/s3');
const File = require('../models/File');
const User = require('../models/User');

// POST /api/files/upload
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { originalname, mimetype, size, key, location } = req.file;

    // Check storage limit
    const user = await User.findById(req.user._id);
    if (user.storageUsed + size > user.storageLimit) {
      // Delete uploaded file from S3 since we can't store it
      await s3Client.send(new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: key }));
      return res.status(400).json({ error: 'Storage limit exceeded' });
    }

    const file = await File.create({
      originalName: originalname,
      storedName: key.split('/').pop(),
      mimeType: mimetype,
      size,
      s3Key: key,
      s3Url: location,
      owner: req.user._id
    });

    // Update user storage
    await User.findByIdAndUpdate(req.user._id, { $inc: { storageUsed: size } });

    res.status(201).json({ message: 'File uploaded successfully', file });
  } catch (err) {
    next(err);
  }
};

// GET /api/files
const getFiles = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, category } = req.query;
    const skip = (page - 1) * limit;

    const query = { owner: req.user._id };

    if (search) {
      query.originalName = { $regex: search, $options: 'i' };
    }

    if (category && category !== 'all') {
      const categoryMimes = {
        image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        pdf: ['application/pdf'],
        document: ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        archive: ['application/zip', 'application/x-tar', 'application/x-rar-compressed']
      };
      if (categoryMimes[category]) {
        query.mimeType = { $in: categoryMimes[category] };
      }
    }

    const [files, total] = await Promise.all([
      File.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      File.countDocuments(query)
    ]);

    const user = await User.findById(req.user._id);

    res.json({
      files,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
      storage: { used: user.storageUsed, limit: user.storageLimit }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/files/:id/download
const getDownloadUrl = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ error: 'File not found' });

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: file.s3Key,
      ResponseContentDisposition: `attachment; filename="${file.originalName}"`
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn: 300 }); // 5 min
    await File.findByIdAndUpdate(file._id, { $inc: { downloadCount: 1 } });

    res.json({ url, expiresIn: 300 });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/files/:id
const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ error: 'File not found' });

    // Delete from S3
    await s3Client.send(new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: file.s3Key }));

    // Delete from DB
    await File.findByIdAndDelete(file._id);

    // Update user storage
    await User.findByIdAndUpdate(req.user._id, { $inc: { storageUsed: -file.size } });

    res.json({ message: 'File deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// GET /api/files/stats
const getStats = async (req, res, next) => {
  try {
    const [stats, user] = await Promise.all([
      File.aggregate([
        { $match: { owner: req.user._id } },
        {
          $group: {
            _id: null,
            totalFiles: { $sum: 1 },
            totalSize: { $sum: '$size' },
            totalDownloads: { $sum: '$downloadCount' }
          }
        }
      ]),
      User.findById(req.user._id)
    ]);

    res.json({
      totalFiles: stats[0]?.totalFiles || 0,
      totalSize: stats[0]?.totalSize || 0,
      totalDownloads: stats[0]?.totalDownloads || 0,
      storageUsed: user.storageUsed,
      storageLimit: user.storageLimit
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadFile, getFiles, getDownloadUrl, deleteFile, getStats };
