const https = require('https');
const http = require('http');

const FALLBACK_QUOTES = [
  { quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { quote: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs" },
  { quote: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { quote: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { quote: "Happiness depends upon ourselves.", author: "Aristotle" },
  { quote: "Act as if what you do makes a difference. It does.", author: "William James" },
  { quote: "Keep your face always toward the sunshine—and shadows will fall behind you.", author: "Walt Whitman" },
  { quote: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson" },
  { quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { quote: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { quote: "You must be the change you wish to see in the world.", author: "Mahatma Gandhi" }
];

function fetchWithTimeout(url, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const req = protocol.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (err) {
            reject(new Error('Invalid JSON response from external API'));
          }
        } else {
          reject(new Error(`External API responded with status ${res.statusCode}`));
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.setTimeout(timeoutMs, () => {
      req.destroy();
      reject(new Error('External API request timed out'));
    });
  });
}

function getDeterministicHash(dateStr, max) {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash << 5) - hash + dateStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % max;
}

async function getQuote(type = 'daily') {
  if (type === 'daily') {
    const today = new Date().toISOString().split('T')[0];
    const index = getDeterministicHash(today, FALLBACK_QUOTES.length);
    const dailyQuote = FALLBACK_QUOTES[index];
    return {
      quote: dailyQuote.quote,
      author: dailyQuote.author,
      source: 'Quote of the Day (Deterministic Date)'
    };
  }

  const externalEndpoints = [
    {
      url: 'https://dummyjson.com/quotes/random',
      parse: (data) => ({ quote: data.quote, author: data.author })
    },
    {
      url: 'https://zenquotes.io/api/random',
      parse: (data) => Array.isArray(data) && data[0] ? { quote: data[0].q, author: data[0].a } : null
    },
    {
      url: 'https://api.quotable.io/random',
      parse: (data) => ({ quote: data.content, author: data.author })
    }
  ];

  for (const endpoint of externalEndpoints) {
    try {
      const data = await fetchWithTimeout(endpoint.url, 4000);
      const parsed = endpoint.parse(data);
      if (parsed && parsed.quote && parsed.author) {
        return {
          quote: parsed.quote.trim(),
          author: parsed.author.trim(),
          source: 'External API'
        };
      }
    } catch (err) {
      console.warn(`External quote API (${endpoint.url}) failed: ${err.message}. Trying fallback...`);
    }
  }

  const randomIndex = Math.floor(Math.random() * FALLBACK_QUOTES.length);
  const fallbackQuote = FALLBACK_QUOTES[randomIndex];
  return {
    quote: fallbackQuote.quote,
    author: fallbackQuote.author,
    source: 'Fallback System',
    isFallback: true
  };
}

module.exports = {
  getQuote,
  FALLBACK_QUOTES
};
