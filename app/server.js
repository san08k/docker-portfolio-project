const express = require('express');
const { createClient } = require('redis');
const { Pool } = require('pg');
const cors = require('cors'); // Import the cors package

// --- Configuration ---
const PORT = 3000;
const app = express();
app.use(cors()); // Enable CORS for all routes

// --- Redis Client Setup ---
const redisClient = createClient({
  url: 'redis://cache'
});
redisClient.on('error', (err) => console.log('Redis Client Error', err));

// --- PostgreSQL Client Setup ---
const pgClient = new Pool({
  user: process.env.POSTGRES_USER,
  host: 'db',
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: 5432,
});
pgClient.on('connect', (client) => {
  client
    .query('CREATE TABLE IF NOT EXISTS visits (visit_time TIMESTAMP)')
    .catch((err) => console.error('Error creating table!', err.stack));
});

// --- Middleware & Routes ---

// Original route for basic testing
app.get('/', (req, res) => {
  res.send('<h1>Backend is running</h1>');
});

// NEW: API endpoint to get and increment visit count
app.get('/api/visits', async (req, res) => {
  try {
    let visits = await redisClient.get('visits');
    if (visits === null) {
      visits = 0;
    }
    const newVisits = parseInt(visits) + 1;
    await redisClient.set('visits', newVisits);
    await pgClient.query('INSERT INTO visits(visit_time) VALUES(NOW())');
    res.json({ visits: newVisits });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- Start Server ---
const startApp = async () => {
  await redisClient.connect();
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
  });
};

startApp();
