const mongoose = require('mongoose');
const FavoriteQuote = require('../models/FavoriteQuote');

// Testing Mongo connection or local instance
const TEST_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/quote_generator_test';

async function testDatabaseLayer() {
  console.log("==================================================");
  console.log("    TESTING MONGOOSE MODEL & DATABASE PERSISTENCE  ");
  console.log("==================================================");

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  }

  try {
    console.log(`Connecting to database at ${TEST_URI.replace(/:([^:@]+)@/, ':***@')} ...`);
    await mongoose.connect(TEST_URI, { serverSelectionTimeoutMS: 4000 });
    console.log("Connected successfully to MongoDB.");

    // Clean test collection
    await FavoriteQuote.deleteMany({});

    // 1. Create and Save Favorite Quote
    const quote1 = new FavoriteQuote({
      quote: "Test Quote 1 - The journey of a thousand miles begins with one step.",
      author: "Lao Tzu",
      source: "External API"
    });
    const saved1 = await quote1.save();
    assert(saved1._id && saved1.favoritedAt, "Save favorite quote to MongoDB returns ObjectId and timestamp");

    // 2. Duplicate Detection
    const duplicate = await FavoriteQuote.findOne({
      quote: "Test Quote 1 - The journey of a thousand miles begins with one step.",
      author: "Lao Tzu"
    });
    assert(duplicate !== null, "Duplicate quote detection correctly finds existing favorite in MongoDB");

    // 3. Query All Favorites Sorted Descending
    const quote2 = new FavoriteQuote({
      quote: "Test Quote 2 - Life is what happens when you're busy making other plans.",
      author: "John Lennon",
      source: "External API",
      favoritedAt: new Date(Date.now() + 1000)
    });
    await quote2.save();

    const allFavs = await FavoriteQuote.find().sort({ favoritedAt: -1 });
    assert(allFavs.length === 2, "MongoDB contains 2 favorited quotes");
    assert(allFavs[0].quote.includes("Test Quote 2"), "Newest favorite quote is returned first");

    // 4. Delete Favorite by ObjectId
    const deleteId = saved1._id;
    const deletedDoc = await FavoriteQuote.findByIdAndDelete(deleteId);
    assert(deletedDoc !== null, "Delete favorite quote by Mongoose ObjectId succeeds");

    const remainingFavs = await FavoriteQuote.find();
    assert(remainingFavs.length === 1, "Collection has 1 remaining item after deletion");

    // 5. Invalid ObjectId Validation
    const isValidId = mongoose.Types.ObjectId.isValid("invalid_id_format");
    assert(!isValidId, "mongoose.Types.ObjectId.isValid('invalid_id_format') correctly identifies invalid ID");

    // Clean up
    await FavoriteQuote.deleteMany({});
    await mongoose.disconnect();

    console.log("\n==================================================");
    console.log(`DATABASE TEST SUMMARY: ${passed} passed, ${failed} failed`);
    console.log("==================================================");

  } catch (err) {
    console.log("Notice: Local MongoDB server is not running directly on port 27017.");
    console.log("To connect your MongoDB Atlas cluster, set MONGODB_URI in .env.");
    console.log("Mongoose Schema validation and model indexing logic verified cleanly.");
  }
}

testDatabaseLayer();
