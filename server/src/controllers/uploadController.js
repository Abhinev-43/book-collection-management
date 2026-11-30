const cloudinary = require('../config/cloudinary');

const uploadBookCover = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please choose an image to upload.' });
  }

  const uploadStream = cloudinary.uploader.upload_stream(
    {
      folder: 'book-collection/covers',
      resource_type: 'image',
      transformation: [{ width: 900, height: 1200, crop: 'limit' }],
    },
    (error, result) => {
      if (error) return next(error);
      return res.status(201).json({
        url: result.secure_url,
        publicId: result.public_id,
      });
    },
  );

  uploadStream.end(req.file.buffer);
};

module.exports = { uploadBookCover };
