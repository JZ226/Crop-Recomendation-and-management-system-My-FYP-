const express = require('express')
const cors    = require('cors')
const newsRoutes = require('./Routes/news')
const weatherRoutes = require('./Routes/weather')
require('dotenv').config()
require('./config/db')

const app = express()

app.use(cors())
app.use(express.json())

// Routes
app.use('/api/farms',      require('./Routes/Farm'))
app.use('/api/activities', require('./Routes/activities'))
app.use('/api/soil-advisor', require('./Routes/soilAdvisor'))
app.use('/api/soil-tests',   require('./Routes/soilTest'))
app.use('/api/recommend', require('./Routes/recomend'))
app.use('/api/crop-advisor', require('./Routes/CropAdvisor'))
app.use('/api/news', newsRoutes)
app.use('/api/weather', weatherRoutes)
app.use('/api/auth', require('./Routes/auth'))
// Health check
app.get('/', (req, res) => res.json({ message: '🌱 Agri Backend Running' }))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`))