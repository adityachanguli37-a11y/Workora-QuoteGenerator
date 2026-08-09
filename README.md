# Quote Generator with History

> A production-ready full-stack web application built for the **Workora Full-Stack Development Internship**.

---

## 📌 Project Overview & Objective

The **Quote Generator with History** allows users to discover inspiring daily quotes, fetch random quotes dynamically from external third-party quote APIs, favorite quotes with persistent storage in **MongoDB Atlas**, copy quotes to clipboard with toast notifications, and manage their favorite quotes history.

### Key Objectives Demonstrated:
- **Third-Party API Integration**: Express backend fetching quotes from public endpoints (`DummyJSON Quotes API`, `ZenQuotes API`) with timeout resiliency and fallback mechanisms.
- **REST API Development**: Clean Express REST API endpoints with robust error handling and input validation.
- **Database Persistence**: Persistent storage of favorite quotes using **MongoDB Atlas** and **Mongoose**.
- **Frontend/Backend Communication**: Asynchronous `fetch()` requests without page reloads.
- **Modern Vanilla Web UI**: Fully responsive, single-page application built with semantic HTML5, CSS3 glassmorphic design system, and Vanilla JavaScript.

---

## ✨ Features

- 📅 **Quote of the Day**: Deterministic date-based daily quote experience ensuring all visitors see the same inspiring quote for today.
- 🎲 **Random Quote Generator**: Asynchronously fetches fresh quotes directly through the backend from external quote APIs.
- ♡ **Favorite System**: Save quotes with author, source, and date timestamp. Button toggles from `♡ Favorite` to `♥ Favorited`.
- 📚 **Favorite History**: Display saved quotes in reverse chronological order (`newest first`).
- 🗑️ **Delete Favorites**: Remove individual quotes from history with MongoDB ObjectId validation.
- 📋 **Clipboard API**: Copy quote formatted as `"Quote text" — Author` with instant toast notification.
- 🛡️ **Duplicate Prevention**: Rejects duplicate quote + author entries to maintain data integrity.
- ⚡ **Loading & Empty States**: Polished loading animations and friendly empty-state views when no favorites exist.
- 📱 **Responsive Design**: Flawlessly optimized across Mobile, Tablet, Laptop, and Desktop screens.

---

## 🏗️ Architecture

```text
                               ┌──────────────────────────┐
                               │       User Browser       │
                               │  (Vanilla HTML/CSS/JS)   │
                               └────────────┬─────────────┘
                                            │
                                  Async fetch() API
                                            │
                                            ▼
                               ┌──────────────────────────┐
                               │  Node.js / Express App   │
                               └──────┬────────────┬──────┘
                                      │            │
             GET /api/quote           │            │ GET/POST/DELETE /api/favorites
                                      ▼            ▼
                           ┌────────────────┐   ┌─────────────────┐
                           │ Quote Service  │   │  Mongoose ORM   │
                           └───────┬────────┘   └────────┬────────┘
                                   │                     │
                     External HTTP │                     │ TLS Connection
                                   ▼                     ▼
                        ┌────────────────────┐   ┌───────────────┐
                        │ External Quote API │   │ MongoDB Atlas │
                        │  (DummyJSON / Zen) │   │   Database    │
                        └────────────────────┘   └───────────────┘
```

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Vanilla HTML5, CSS3 (Glassmorphism, CSS Grid/Flexbox), Vanilla JavaScript (ES6+), Fetch API, Clipboard API |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Utilities** | `dotenv` (environment configuration), `cors` (Cross-Origin Resource Sharing) |

---

## 🔌 API Endpoints Documentation

### 1. Health Check
`GET /api/health`
- **Purpose**: Verify backend server and MongoDB database status.
- **Response**:
```json
{
  "status": "OK",
  "message": "Quote Generator API is running",
  "database": "connected",
  "timestamp": "2026-08-09T21:40:00.000Z"
}
```

---

### 2. Fetch Quote
`GET /api/quote?type=daily` or `GET /api/quote?type=random`
- **Purpose**: Fetch quote of the day or a random quote from external API.
- **Parameters**:
  - `type` (optional): `daily` (default) or `random`
  - `random` (optional): `true`
- **Response (200 OK)**:
```json
{
  "quote": "Success is not final; failure is not fatal: it is the courage to continue that counts.",
  "author": "Winston Churchill",
  "source": "External API"
}
```
- **Fallback Behavior**: If third-party APIs are down or timing out, the backend gracefully provides a quote from a local fallback collection with `"source": "Fallback System"`.

---

### 3. Get Favorite History
`GET /api/favorites`
- **Purpose**: Retrieve all saved favorite quotes from MongoDB Atlas sorted by `favoritedAt` descending (`newest first`).
- **Response (200 OK)**:
```json
[
  {
    "_id": "66b6c201a4e12c1234567890",
    "quote": "The only way to do great work is to love what you do.",
    "author": "Steve Jobs",
    "source": "External API",
    "favoritedAt": "2026-08-09T20:30:00.000Z",
    "createdAt": "2026-08-09T20:30:00.000Z",
    "updatedAt": "2026-08-09T20:30:00.000Z"
  }
]
```

---

### 4. Add Favorite Quote
`POST /api/favorites`
- **Purpose**: Save a quote to MongoDB Atlas.
- **Request Body**:
```json
{
  "quote": "Believe you can and you're halfway there.",
  "author": "Theodore Roosevelt",
  "source": "External API"
}
```
- **Response Codes**:
  - `201 Created`: Successfully saved.
  - `400 Bad Request`: Missing or empty quote/author.
  - `409 Conflict`: Duplicate quote already exists in database.
  - `503 Service Unavailable`: MongoDB database is not connected.

---

### 5. Delete Favorite Quote
`DELETE /api/favorites/:id`
- **Purpose**: Remove a favorite quote from MongoDB Atlas by ObjectId.
- **Response Codes**:
  - `200 OK`: `{ "message": "Favorite quote removed successfully.", "id": "..." }`
  - `400 Bad Request`: Invalid Mongoose ObjectId format.
  - `404 Not Found`: Favorite quote ID does not exist in database.

---

## 🚀 Local Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [npm](https://www.npmjs.com/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account (or local MongoDB connection string)

### Step 1: Clone Repository
```bash
git clone https://github.com/adityachanguli37-a11y/Workora-QuoteGenerator.git
cd quote-generator
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/quote_generator?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5000
```

### Step 4: Run Application locally
Start development server with Nodemon auto-reload:
```bash
npm run dev
```
Or start standard production process:
```bash
npm start
```

Open your browser and navigate to:
```text
http://localhost:5000
```

---

## 🍃 MongoDB Atlas Setup Instructions

1. Log into [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database cluster (Shared M0 free tier).
3. Under **Database Access**, create a database user with read/write permissions.
4. Under **Network Access**, add IP address `0.0.0.0/0` to allow access from any location (required for Render deployment).
5. Click **Connect** -> **Drivers** (Node.js) and copy the connection string.
6. Replace `<username>` and `<password>` with your database user credentials.
7. Paste the connection string into `.env` as `MONGODB_URI`.

---

## 🌍 Deploying to Render

This application is ready to deploy as a **Single Render Web Service**.

1. Sign in to [Render](https://render.com/).
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository: `https://github.com/adityachanguli37-a11y/Workora-QuoteGenerator.git`
4. Set configuration parameters:
   - **Name**: `workora-quotegenerator`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add **Environment Variables**:
   - `MONGODB_URI`: `your_mongodb_atlas_connection_string`
   - `CLIENT_URL`: `https://workora-quotegenerator.onrender.com`
6. Click **Create Web Service**.

---

## 🧪 Testing Checklist

- [x] `GET /api/health` returns `200 OK` and status.
- [x] `GET /api/quote?type=daily` returns deterministic daily quote.
- [x] `GET /api/quote?type=random` fetches from external API.
- [x] `POST /api/favorites` saves quote to MongoDB Atlas and returns `201 Created`.
- [x] Duplicate `POST /api/favorites` returns `409 Conflict`.
- [x] `GET /api/favorites` returns favorites array sorted by newest first.
- [x] `DELETE /api/favorites/:id` removes favorite and returns `200 OK`.
- [x] Invalid ObjectId on `DELETE` returns `400 Bad Request`.
- [x] Data persistence verified across server restarts.
- [x] Clipboard copy works and shows toast notification.
- [x] Responsive layout verified on mobile and desktop viewports.

---

## 📝 Internship Submission Links

```text
GitHub Repository:
https://github.com/adityachanguli37-a11y/Workora-QuoteGenerator

Live Web App:
https://workora-quotegenerator.onrender.com
```
