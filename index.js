const express = require('express');
const app = express();

const urlDatabase = {};

app.use(express.json());

app.post('/shorten', (req, res) => {
  const { longUrl } = req.body;
  const shortCode = Math.random().toString(36).substring(2, 8);
  urlDatabase[shortCode] = longUrl;
  res.json({ shortUrl: `https://url-shortener-app-production-5f7e34e4.up.railway.app/${shortCode}` });
});

app.get('/:code', (req, res) => {
  const longUrl = urlDatabase[req.params.code];
  if (longUrl) {
    res.redirect(longUrl);
  } else {
    res.status(404).send('Link not found');
  }
});

app.listen(3000, () => console.log('Server running'));