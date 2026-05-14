const express     = require('express')
const router      = express.Router()
const logActivity = require('../helpers/logActivity')
const db          = require('../config/db')

router.post('/', async (req, res) => {
  const { nitrogen, phosphorus, potassium, ph, farmName } = req.body

  try {
    const response = await fetch('http://localhost:8000/recommend', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nitrogen, phosphorus, potassium, ph }),
    })

    const data = await response.json()
    if (!data.success) throw new Error(data.error)

    // Auto log top recommendation
    if (data.recommendations?.length > 0) {
      const top = data.recommendations[0]
      await logActivity(
        `AI recommended ${top.crop} for ${farmName || 'your farm'} based on pH ${ph}`,
        'success'
      )
    }

    // ✅ Save to soil_tests — INSIDE the function
    await db.query(
      `INSERT INTO soil_tests (nitrogen, phosphorus, potassium, ph)
       VALUES ($1, $2, $3, $4)`,
      [nitrogen || null, phosphorus || null, potassium || null, ph || null]
    )

    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router