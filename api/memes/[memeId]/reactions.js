const pool = require('../../../_db');

function requireAuth(req) {
  const header = req.headers.authorization;
  if (!header) return null;
  const token = header.split(' ')[1];
  try {
    const jwt = require('jsonwebtoken');
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    return null;
  }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const user = requireAuth(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const memeId = req.query.memeId || (req.url && req.url.split('/')[1]);
    const body = typeof req.body === 'object' ? req.body : JSON.parse(req.body || '{}');
    const reaction_type = body.reaction_type || null;

    await pool.query(
      'INSERT INTO reactions (meme_id, user_id, reaction_type) VALUES (?, ?, ?)',
      [memeId, user.id, reaction_type]
    );

    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Reaction failed' });
  }
};
