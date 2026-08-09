const express = require('express');
const router = express.Router();
const quoteService = require('../services/quoteService');

router.get('/', async (req, res) => {
  try {
    let type = req.query.type;
    
    if (!type && req.query.random === 'true') {
      type = 'random';
    }

    if (type !== 'random' && type !== 'daily') {
      type = 'daily';
    }

    const quoteData = await quoteService.getQuote(type);
    
    return res.status(200).json({
      quote: quoteData.quote,
      author: quoteData.author,
      source: quoteData.source
    });
  } catch (error) {
    console.error('Error fetching quote:', error.message);
    return res.status(500).json({
      message: 'Unable to fetch quote at this time. Please try again.'
    });
  }
});

module.exports = router;
