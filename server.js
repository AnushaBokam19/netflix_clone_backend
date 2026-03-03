const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool, initDb } = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://netflix-clone-frontend-seven-gules.vercel.app',
    /\.vercel\.app$/,
  ],
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Initialize DB table on startup
initDb().catch((err) => console.error('DB init error:', err));

// POST registration/signup
app.post('/registration/signup', async (req, res) => {
  try {
    const { username, email, phone_no, password } = req.body;

    if (!username || !email || !phone_no || !password) {
      return res.status(400).json({ message: 'All fields are mandatory' });
    }

    const [rows] = await pool.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );
    if (rows.length > 0) {
      return res.status(400).json({ message: 'Username or email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await pool.execute(
      'INSERT INTO users (username, email, phone_no, password) VALUES (?, ?, ?, ?)',
      [username.trim(), email.trim(), String(phone_no).trim(), hashedPassword]
    );

    return res.status(201).json({ message: 'register successful' });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// POST registration/login
app.post('/registration/login', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email and password are required' });
    }

    const [rows] = await pool.execute(
      'SELECT id, username, email, password FROM users WHERE username = ? AND email = ?',
      [username.trim(), email.trim()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid username or email' });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({ message: 'Login successful', username: user.username });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

// Export for Vercel serverless; only listen when running locally
module.exports = app;
if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
