const pool = require('../_db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const xss = require('xss');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'object' ? req.body : JSON.parse(req.body || '{}');
    const email = xss(body.email || '').trim();
    const password = body.password || '';
    const location_lat = body.location_lat || null;
    const location_long = body.location_long || null;

    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    if (location_lat && location_long) {
      await pool.query('UPDATE users SET location_lat=?, location_long=? WHERE id=?',
        [location_lat, location_long, user.id]);
    }

    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET);

    res.status(200).json({ token, user: { id: user.id, username: user.username, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
};
