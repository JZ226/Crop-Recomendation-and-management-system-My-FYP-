const express        = require('express')
const router         = express.Router()
const db             = require('../config/db')
const authMiddleware = require('../middlewear/authMiddlewear')

router.use(authMiddleware)

// GET latest 4 activities — only this user's
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, text, type,
        CASE
          WHEN created_at > NOW() - INTERVAL '1 hour'   THEN 'Just now'
          WHEN created_at > NOW() - INTERVAL '24 hours' THEN 'Today'
          WHEN created_at > NOW() - INTERVAL '48 hours' THEN 'Yesterday'
          ELSE TO_CHAR(created_at, 'DD Mon YYYY')
        END AS time
       FROM activities
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 4`,
      [req.user.id]
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router