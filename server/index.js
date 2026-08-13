require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const { open, getDb } = require('./db');
const { fetchJolts } = require('./fred');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/entries', (req, res) => {
  const db = getDb();
  const entries = db.all('SELECT * FROM job_entries ORDER BY date DESC');
  res.json(entries);
});

app.post('/api/entries', (req, res) => {
  const { date, platform, keywords, location, new_job_opening_amount } = req.body;
  if (!date || !platform || !keywords || !location || new_job_opening_amount == null) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const db = getDb();
  const result = db.run(
    'INSERT INTO job_entries (date, platform, keywords, location, new_job_opening_amount, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [date, platform, keywords, location, Number(new_job_opening_amount), new Date().toISOString()]
  );
  res.status(201).json({ id: result.lastInsertRowid });
});

app.delete('/api/entries/:id', (req, res) => {
  const db = getDb();
  db.run('DELETE FROM job_entries WHERE id = ?', [Number(req.params.id)]);
  res.status(204).end();
});

app.get('/api/macro/latest', (req, res) => {
  const db = getDb();
  const row = db.get('SELECT * FROM macro_data ORDER BY fetched_at DESC LIMIT 1');
  res.json(row || null);
});

app.post('/api/macro/refresh', async (req, res) => {
  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey || apiKey === 'your_fred_api_key') {
    return res.status(500).json({ error: 'FRED_API_KEY not configured in .env' });
  }
  try {
    const data = await fetchJolts(apiKey);
    const db = getDb();
    const result = db.run(
      'INSERT INTO macro_data (fetched_at, job_openings, quit_rate, hires, layoffs, period) VALUES (?, ?, ?, ?, ?, ?)',
      [new Date().toISOString(), data.job_openings, data.quit_rate, data.hires, data.layoffs, data.period]
    );
    const row = db.get('SELECT * FROM macro_data WHERE id = ?', [result.lastInsertRowid]);
    res.json(row);
  } catch (err) {
    console.error('FRED fetch error:', err.message);
    res.status(500).json({ error: 'Failed to fetch FRED data: ' + err.message });
  }
});

open().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}).catch(err => {
  console.error('Failed to open database:', err);
  process.exit(1);
});
