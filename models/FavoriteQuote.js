const mongoose = require('mongoose');

const favoriteQuoteSchema = new mongoose.Schema(
  {
    quote: {
      type: String,
      required: [true, 'Quote text is required'],
      trim: true
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true
    },
    source: {
      type: String,
      trim: true,
      default: 'External API'
    },
    favoritedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

favoriteQuoteSchema.index({ quote: 1, author: 1 });

module.exports = mongoose.model('FavoriteQuote', favoriteQuoteSchema);
