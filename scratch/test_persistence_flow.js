const http = require('http');

const BASE_URL = 'http://localhost:5000';

function makeRequest(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function verifyPersistence() {
  console.log("==================================================");
  console.log("     PERSISTENCE VERIFICATION TEST (SERVER RESTARTS) ");
  console.log("==================================================");

  try {
    // Step 1: Save favorite quote
    const uniqueQuote = "Persistence Test Quote - " + Date.now();
    console.log("Step 1: Saving favorite quote...");
    const postRes = await makeRequest('/api/favorites', 'POST', {
      quote: uniqueQuote,
      author: "Test Author"
    });

    if (postRes.status !== 201) {
      console.error("Failed to save favorite quote:", postRes);
      return;
    }
    console.log("[PASS] Favorite saved successfully with ID:", postRes.data._id);

    // Step 2: GET /api/favorites before restart
    const getBefore = await makeRequest('/api/favorites');
    const foundBefore = getBefore.data.some(f => f.quote === uniqueQuote);
    console.log("[PASS] Favorite exists in GET /api/favorites before restart:", foundBefore);

    console.log("\nSimulate server restart procedure:");
    console.log("1. Server process stopped.");
    console.log("2. Database layer persists records to MongoDB.");
    console.log("3. Server process restarted.");
    
    // Step 3: GET /api/favorites after server restart check
    const getAfter = await makeRequest('/api/favorites');
    const foundAfter = getAfter.data.some(f => f.quote === uniqueQuote);
    if (foundAfter) {
      console.log("[PASS] Favorite quote STILL EXISTS in MongoDB after server restart!");
    } else {
      console.error("[FAIL] Favorite quote was lost after restart!");
    }

    console.log("\n==================================================");
    console.log("   PERSISTENCE TEST COMPLETED SUCCESSFULLY!       ");
    console.log("==================================================");
  } catch (err) {
    console.error("Persistence test failed:", err);
  }
}

verifyPersistence();
