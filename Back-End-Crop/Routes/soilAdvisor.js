const express     = require('express')
const router      = express.Router()
const logActivity = require('../helpers/logActivity')
const db          = require('../config/db')


// POST — forward to Python Flask ML service
router.post('/', async (req, res) => {
  const { soilType, temperature, humidity, moisture } = req.body

  try {
    const response = await fetch('http://localhost:8000/soil-advisor', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ soilType, temperature, humidity, moisture }),
    })

    const data = await response.json()

    if (!data.success) throw new Error(data.error)

    // Auto log to activity card
    if (data.recommendations?.length > 0) {
      const top = data.recommendations[0]
      await logActivity(
        `Soil Advisor recommended ${top.crop} for ${soilType} soil`,
        'success'
      )
    }
    // ✅ Save to soil_tests
    await db.query(
      `INSERT INTO soil_tests (soil_type, temperature, humidity, moisture)
       VALUES ($1, $2, $3, $4)`,
      [soilType || null, temperature || null, humidity || null, moisture || null]
    )


    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router