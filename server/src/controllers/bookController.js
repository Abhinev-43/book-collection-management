const mongoose = require('mongoose');
const Book = require('../models/Book');

const getBooks = async (req, res, next) => {
  try {
    const { search, genre, status } = req.query;
    const filter = {};

    if (search && String(search).trim()) {
      const searchTerm = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(searchTerm, 'i');
      filter.$or = [{ title: regex }, { author: regex }, { genre: regex }];
    }

    if (genre && genre !== 'all') filter.genre = String(genre);
    if (status && status !== 'all') {
      if (!['read', 'unread'].includes(String(status))) {
        return res.status(400).json({ message: 'Status must be read or unread.' });
      }
      filter.status = String(status);
    }

    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.status(200).json(books);
  } catch (error) {
    next(error);
  }
};

const getBookById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID.' });
    }
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.status(200).json(book);
  } catch (error) {
    next(error);
  }
};

const addBook = async (req, res, next) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (error) {
    next(error);
  }
};

const updateBook = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID.' });
    }
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.status(200).json(book);
  } catch (error) {
    next(error);
  }
};

const deleteBook = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID.' });
    }
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.status(200).json({ message: 'Book deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBooks, getBookById, addBook, updateBook, deleteBook };
