const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const FavoriteQuote = require('../models/FavoriteQuote');

function checkDatabaseConnection(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: 'Database persistence is currently unavailable. Please verify MongoDB connection configuration.'
    });
  }
  next();
}

router.get('/', checkDatabaseConnection, async (req, res) => {
  try {
    const favorites = await FavoriteQuote.find()
      .sort({ favoritedAt: -1 })
      .exec();

    return res.status(200).json(favorites);
  } catch (error) {
    console.error('Error fetching favorites:', error.message);
    return res.status(500).json({
      message: 'Unable to retrieve favorite quotes. Please try again later.'
    });
  }
});

router.post('/', checkDatabaseConnection, async (req, res) => {
  try {
    const { quote, author, source } = req.body;

    if (!quote || !author) {
      return res.status(400).json({
        message: 'Both quote text and author name are required.'
      });
    }

    const trimmedQuote = String(quote).trim();
    const trimmedAuthor = String(author).trim();

    if (!trimmedQuote || !trimmedAuthor) {
      return res.status(400).json({
        message: 'Quote text and author name cannot be empty.'
      });
    }

    const existing = await FavoriteQuote.findOne({
      quote: trimmedQuote,
      author: trimmedAuthor
    });

    if (existing) {
      return res.status(409).json({
        message: 'Quote already exists in favorites',
        isDuplicate: true,
        favorite: existing
      });
    }

    const newFavorite = new FavoriteQuote({
      quote: trimmedQuote,
      author: trimmedAuthor,
      source: (source && String(source).trim()) || 'External API',
      favoritedAt: new Date()
    });

    const savedFavorite = await newFavorite.save();

    return res.status(201).json(savedFavorite);
  } catch (error) {
    console.error('Error saving favorite quote:', error.message);
    return res.status(500).json({
      message: 'Unable to save quote to favorites. Please try again.'
    });
  }
});

router.delete('/:id', checkDatabaseConnection, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid favorite ID format.'
      });
    }

    const deleted = await FavoriteQuote.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        message: 'Favorite quote not found.'
      });
    }

    return res.status(200).json({
      message: 'Favorite quote removed successfully.',
      id: id
    });
  } catch (error) {
    console.error('Error deleting favorite quote:', error.message);
    return res.status(500).json({
      message: 'Unable to remove favorite quote. Please try again.'
    });
  }
});

module.exports = router;
