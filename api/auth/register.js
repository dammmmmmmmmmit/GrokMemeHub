const pool = require('../_db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const xss = require('xss');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'object' ? req.body : JSON.parse(req.body || '{}');
    const username = xss(body.username || '').trim();
    const email = xss(body.email || '').trim();
    const password = body.password || '';
    const location_lat = body.location_lat || null;
    const location_long = body.location_long || null;

    if (!username || !email || !password) return res.status(400).json({ error: 'Missing fields' });

    const [exists] = await pool.query(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (exists.length) return res.status(400).json({ error: 'User exists' });

    const hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (username, email, password, location_lat, location_long) VALUES (?, ?, ?, ?, ?)',
      [username, email, hash, location_lat, location_long]
    );

    const token = jwt.sign({ id: result.insertId, username }, process.env.JWT_SECRET);

    res.status(200).json({ token, user: { id: result.insertId, username, email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed' });
  }
};
