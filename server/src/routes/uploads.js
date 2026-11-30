const express = require('express');
const uploadImage = require('../middleware/uploadImage');
const { uploadBookCover } = require('../controllers/uploadController');

const router = express.Router();

router.post('/book-cover', uploadImage.single('image'), uploadBookCover);

module.exports = router;
