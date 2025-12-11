const pool = require("../db");
const fs = require("fs");
const path = require("path");

exports.getMemes = async (req, res) => {
  try {
    const { q } = req.query;

    let sql = `
      SELECT m.*, u.username,
      (SELECT COUNT(*) FROM reactions r WHERE r.meme_id = m.id) AS reactions_count
      FROM memes m
      JOIN users u ON m.uploader_id = u.id
    `;

    const params = [];

    if (q) {
      sql += " WHERE m.title LIKE ? OR m.caption LIKE ?";
      params.push(`%${q}%`, `%${q}%`);
    }

    sql += " ORDER BY m.created_at DESC LIMIT 100";

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch memes" });
  }
};

exports.uploadMeme = async (req, res) => {
  try {
    const { title, caption, category } = req.body;

    if (!req.file) return res.status(400).json({ error: "Image missing" });

    const image_url = `/uploads/${req.file.filename}`;

    const [result] = await pool.query(
      "INSERT INTO memes (title, caption, image_url, category, uploader_id) VALUES (?, ?, ?, ?, ?)",
      [title, caption, image_url, category, req.user.id]
    );

    res.json({ id: result.insertId, title, caption, category, image_url });
  } catch (err) {
    res.status(500).json({ error: "Upload failed" });
  }
};

exports.addReaction = async (req, res) => {
  try {
    const { reaction_type } = req.body;
    const memeId = req.params.memeId;

    await pool.query(
      "INSERT INTO reactions (meme_id, user_id, reaction_type) VALUES (?, ?, ?)",
      [memeId, req.user.id, reaction_type]
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Reaction failed" });
  }
};
