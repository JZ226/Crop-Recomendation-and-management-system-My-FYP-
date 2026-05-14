const express     = require('express')
const router      = express.Router()
const db          = require('../config/db')
const logActivity = require('../helpers/logActivity')
const authMiddleware = require('../middlewear/authMiddlewear')

// Apply auth to all routes
  router.use(authMiddleware)


// GET all farms
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
  `SELECT * FROM farms WHERE user_id = $1 ORDER BY created_at DESC`,
  [req.user.id]
)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST add a new farm
router.post('/', async (req, res) => {
  const { name, area, status = 'Active', region, current_crop } = req.body
  try {
   const result = await db.query(
  `INSERT INTO farms (name, area, status, region, current_crop, user_id)
   VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
  [name, area, status, region, current_crop, req.user.id]
)
await logActivity(`New farm added: ${name} (${area})`, 'info', req.user.id)
    res.status(201).json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})
// DELETE a farm
router.delete('/:id', async (req, res) => {
  const { id } = req.params
  try {
   const result = await db.query(
  `DELETE FROM farms WHERE id = $1 AND user_id = $2 RETURNING *`,
  [id, req.user.id]
)
    const farm = result.rows[0]
    await logActivity(`Farm deleted: ${farm.name} (${farm.area})`, 'warning')
    res.json({ message: 'Farm deleted successfully' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})
// GET farm growth per month
router.get('/stats/growth', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        TO_CHAR(created_at, 'Mon YYYY') AS month,
        TO_CHAR(created_at, 'YYYY-MM') AS month_key,
        COUNT(*) AS farms_added,
        SUM(CAST(REPLACE(area, ' acres', '') AS NUMERIC)) AS acres_added
       FROM farms
       GROUP BY month, month_key
       ORDER BY month_key ASC`
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})
module.exports = router