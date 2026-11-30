const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required.'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters.'],
    },
    author: {
      type: String,
      required: [true, 'Author name is required.'],
      trim: true,
      maxlength: [120, 'Author cannot exceed 120 characters.'],
    },
    genre: {
      type: String,
      trim: true,
      maxlength: [60, 'Genre cannot exceed 60 characters.'],
      default: '',
    },
    publicationYear: {
      type: Number,
      min: [0, 'Publication year cannot be negative.'],
      max: [new Date().getFullYear(), 'Publication year cannot be in the future.'],
    },
    coverImage: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (value) => !value || /^https?:\/\/.+/i.test(value),
        message: 'Cover image must be a valid HTTP or HTTPS URL.',
      },
    },
    status: {
      type: String,
      enum: ['read', 'unread'],
      default: 'unread',
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Book', bookSchema);
