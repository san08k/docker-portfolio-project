const express = require('express');
const { createClient } = require('redis');
const { Pool } = require('pg');

// --- Configuration ---
const PORT = 3000;
const app = express();

// --- Redis Client Setup ---
const redisClient = createClient({
  // The 'cache' name comes from our docker-compose service name
  url: 'redis://cache'
});
redisClient.on('error', (err) => console.log('Redis Client Error', err));

// --- PostgreSQL Client Setup ---
const pgClient = new Pool({
  user: process.env.POSTGRES_USER,
  host: 'db', // The 'db' name comes from our docker-compose service name
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: 5432,
});

// Create table for visit logs if it doesn't exist
pgClient.on('connect', (client) => {
  client
    .query('CREATE TABLE IF NOT EXISTS visits (visit_time TIMESTAMP)')
    .catch((err) => console.error('Error creating table!', err.stack));
});


// --- Middleware & Routes ---
app.get('/', async (req, res) => {
  try {
    // Increment visitor count in Redis
    let visits = await redisClient.get('visits');
    if (visits === null) {
      visits = 0;
    }
    await redisClient.set('visits', parseInt(visits) + 1);

    // Log the visit timestamp to Postgres
    await pgClient.query('INSERT INTO visits(visit_time) VALUES(NOW())');

    res.send(`<h1>Hello! You are visitor number ${parseInt(visits) + 1}.</h1>`);
  } catch (e) {
    res.status(500).send('<h1>Something went wrong! Could not connect to services.</h1><p>' + e.message + '</p>');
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
