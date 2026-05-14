const express = require('express')
const router  = express.Router()
const bcrypt  = require('bcryptjs')
const jwt     = require('jsonwebtoken')
const db      = require('../config/db')
require('dotenv').config() 

const JWT_SECRET = process.env.JWT_SECRET
console.log('JWT_SECRET loaded:', JWT_SECRET ? '✅ Yes' : '❌ Missing')

// ── SIGNUP ───────────────────────────────────────────────
router.post('/signup', async (req, res) => {
  const { fullName, email, phone, region, username, password } = req.body

  try {
    // Check required fields
    if (!fullName || !email || !phone || !region || !username || !password) {
      return res.status(400).json({ error: 'All fields are required' })
    }

    // Validate username length
    if (username.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters' })
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' })
    }

    // Check if username already exists
    const existingUsername = await db.query(
      `SELECT id FROM users WHERE username = $1`, [username]
    )
    if (existingUsername.rows.length > 0) {
      return res.status(400).json({ error: 'Username already taken — please choose another' })
    }

    // Check if email already exists
    const existingEmail = await db.query(
      `SELECT id FROM users WHERE email = $1`, [email]
    )
    if (existingEmail.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered — please login instead' })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Save user
    const result = await db.query(
      `INSERT INTO users (full_name, email, phone, region, username, password)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, full_name, email, phone, region, username, created_at`,
      [fullName, email, phone, region, username, hashedPassword]
    )

    const user = result.rows[0]

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username, fullName: user.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id:       user.id,
        fullName: user.full_name,
        email:    user.email,
        phone:    user.phone,
        region:   user.region,
        username: user.username,
      }
    })

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ── LOGIN ─────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { username, password } = req.body

  try {
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' })
    }

    // Find user
    const result = await db.query(
      `SELECT * FROM users WHERE username = $1`, [username]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Account not found — please sign up first'
      })
    }

    const user = result.rows[0]

    // Check password
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect password — please try again' })
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username, fullName: user.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id:       user.id,
        fullName: user.full_name,
        email:    user.email,
        phone:    user.phone,
        region:   user.region,
        username: user.username,
      }
    })

  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ── VERIFY TOKEN ──────────────────────────────────────────
router.get('/verify', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: 'No token provided' })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    res.json({ success: true, user: decoded })
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' })
  }
})

module.exports = router