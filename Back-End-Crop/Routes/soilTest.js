const express        = require('express')
const router         = express.Router()
const db             = require('../config/db')
const logActivity    = require('../helpers/logActivity')
const authMiddleware = require('../middlewear/authMiddlewear')

  router.use(authMiddleware)

// GET count — only this user's
router.get('/count', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT COUNT(*) FROM soil_tests WHERE user_id = $1`,
      [req.user.id]
    )
    res.json({ count: parseInt(result.rows[0].count) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET all — only this user's
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT soil_tests.*, farms.name AS farm_name
       FROM soil_tests
       LEFT JOIN farms ON soil_tests.farm_id = farms.id
       WHERE soil_tests.user_id = $1
       ORDER BY soil_tests.created_at DESC`,
      [req.user.id]
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST add soil test
router.post('/', async (req, res) => {
  const { farm_id, nitrogen, phosphorus, potassium, ph, soil_type, temperature, humidity, moisture } = req.body
  try {
    const result = await db.query(
      `INSERT INTO soil_tests
        (farm_id, nitrogen, phosphorus, potassium, ph, soil_type, temperature, humidity, moisture, user_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [farm_id||null, nitrogen||null, phosphorus||null, potassium||null,
       ph||null, soil_type||null, temperature||null, humidity||null, moisture||null, req.user.id]
    )
    await logActivity(`Soil test completed`, 'success', req.user.id)
    res.status(201).json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router