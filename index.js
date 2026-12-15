const express = require('express');
const { Pool } = require('pg');
const app = express();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function setupDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS links (
      id SERIAL PRIMARY KEY,
      short_code TEXT UNIQUE NOT NULL,
      long_url TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
  console.log('Database ready');
}
setupDatabase();

app.use(express.json());

app.post('/shorten', async (req, res) => {
  try {
    const { longUrl } = req.body;
    if (!longUrl) {
      return res.status(400).json({ error: 'longUrl is required' });
    }
    const shortCode = Math.random().toString(36).substring(2, 8);

    await pool.query(
      'INSERT INTO links (short_code, long_url) VALUES ($1, $2)',
      [shortCode, longUrl]
    );

    res.json({
      shortUrl: `https://url-shortener-app-production-5f7e34e4.up.railway.app/${shortCode}`
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

app.get('/:code', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT long_url FROM links WHERE short_code = $1',
      [req.params.code]
    );

    if (result.rows.length > 0) {
      res.redirect(result.rows[0].long_url);
    } else {
      res.status(404).send('Link not found');
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong');
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Server running'));