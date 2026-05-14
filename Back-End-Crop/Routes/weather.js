const express = require('express')
const router  = express.Router()

const WEATHER_API_KEY = '8267dbfd2c613c82a97d1c6b38524917'
const CITY = 'Faisalabad'

// GET current weather + 5 day forecast
router.get('/', async (req, res) => {
  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${WEATHER_API_KEY}&units=metric`),
      fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${CITY}&appid=${WEATHER_API_KEY}&units=metric`)
    ])

    const current  = await currentRes.json()
    const forecast = await forecastRes.json()

    res.json({ current, forecast })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router