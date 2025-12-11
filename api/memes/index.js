const pool = require('../_db');
const path = require('path');
const fs = require('fs');
const os = require('os');
const Busboy = require('busboy');
const crypto = require('crypto');
const AWS = require('aws-sdk');

const s3 = process.env.AWS_S3_BUCKET ? new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
}) : null;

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

async function handleGet(req, res) {
  try {
    const q = req.query.q || '';
    let sql = `
      SELECT m.*, u.username,
      (SELECT COUNT(*) FROM reactions r WHERE r.meme_id = m.id) AS reactions_count
      FROM memes m
      JOIN users u ON m.uploader_id = u.id
    `;
    const params = [];
    if (q) {
      sql += ' WHERE m.title LIKE ? OR m.caption LIKE ?';
      params.push(`%${q}%`, `%${q}%`);
    }
    sql += ' ORDER BY m.created_at DESC LIMIT 100';
    const [rows] = await pool.query(sql, params);
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch memes' });
  }
}

async function uploadToS3(filePath, filename) {
  const fileStream = fs.createReadStream(filePath);
  const params = { Bucket: process.env.AWS_S3_BUCKET, Key: filename, Body: fileStream, ACL: 'public-read' };
  return s3.upload(params).promise();
}

async function handlePost(req, res) {
  const user = requireAuth(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const busboy = new Busboy({ headers: req.headers });
  const fields = {};
  let tmpFilePath = null;
  let saveFilename = null;

  busboy.on('file', (fieldname, file, filename) => {
    const ext = path.extname(filename) || '';
    saveFilename = Date.now() + '-' + crypto.randomBytes(6).toString('hex') + ext;
    const tmpdir = os.tmpdir();
    tmpFilePath = path.join(tmpdir, saveFilename);
    const writeStream = fs.createWriteStream(tmpFilePath);
    file.pipe(writeStream);
  });

  busboy.on('field', (name, val) => {
    fields[name] = val;
  });

  busboy.on('finish', async () => {
    try {
      if (!tmpFilePath) return res.status(400).json({ error: 'Image missing' });

      let image_url = `/tmp/${saveFilename}`;

      if (s3) {
        const uploadRes = await uploadToS3(tmpFilePath, saveFilename);
        image_url = uploadRes.Location;
        fs.unlink(tmpFilePath, () => {});
      }

      const title = fields.title || null;
      const caption = fields.caption || null;
      const category = fields.category || null;

      const [result] = await pool.query(
        'INSERT INTO memes (title, caption, image_url, category, uploader_id) VALUES (?, ?, ?, ?, ?)',
        [title, caption, image_url, category, user.id]
      );

      res.status(200).json({ id: result.insertId, title, caption, category, image_url });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Upload failed' });
    }
  });

  req.pipe(busboy);
}

module.exports = async (req, res) => {
  if (req.method === 'GET') return handleGet(req, res);
  if (req.method === 'POST') return handlePost(req, res);
  res.status(405).json({ error: 'Method not allowed' });
};
