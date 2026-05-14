const express = require('express')
const router  = express.Router()

const NEWS_API_KEY = 'db22e3a7cda842c6b2ad22715965ca9f'

// GET farming news by topic
router.get('/:topic', async (req, res) => {
  const topics = {
    farming: 'Pakistan farming agriculture',
    crops:   'crop management wheat cotton rice',
    market:  'Pakistan crop market prices',
  }

  const query = topics[req.params.topic] || 'Pakistan farming'

  try {
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=6&apiKey=${NEWS_API_KEY}`
    const response = await fetch(url)
    const data     = await response.json()
    if (data.status !== 'ok') throw new Error(data.message)
    res.json(data.articles.filter(a => a.title !== '[Removed]'))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router