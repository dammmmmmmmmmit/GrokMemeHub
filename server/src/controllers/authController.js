const pool = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  try {
    const { username, email, password, location_lat, location_long } = req.body;

    const [exists] = await pool.query(
      "SELECT id FROM users WHERE email = ? OR username = ?",
      [email, username]
    );
    if (exists.length) return res.status(400).json({ error: "User exists" });

    const hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      "INSERT INTO users (username, email, password, location_lat, location_long) VALUES (?, ?, ?, ?, ?)",
      [username, email, hash, location_lat, location_long]
    );

    const token = jwt.sign({ id: result.insertId, username }, process.env.JWT_SECRET);

    res.json({ token, user: { id: result.insertId, username, email } });
  } catch (err) {
    res.status(500).json({ error: "Registration failed" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password, location_lat, location_long } = req.body;

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    if (!rows.length) return res.status(401).json({ error: "Invalid credentials" });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    if (location_lat && location_long) {
      await pool.query("UPDATE users SET location_lat=?, location_long=? WHERE id=?",
        [location_lat, location_long, user.id]);
    }

    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET);

    res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
};
