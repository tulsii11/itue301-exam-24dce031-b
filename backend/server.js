require('dotenv').config()
require('./listeners/notificationListener')

const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const requestLogger = require('./middleware/requestLogger')
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler')
const authRoutes = require('./routes/authRoutes')
const hubRoutes = require('./routes/hubRoutes')
const parcelRoutes = require('./routes/parcelRoutes')

const app = express()

app.use(requestLogger)
const allowedOrigins = (
  process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:4173'
)
  .split(',')
  .map((o) => o.trim())

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(null, true)
    },
    credentials: true,
    exposedHeaders: ['X-Cache'],
  })
)
app.use(express.json())

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ success: true, message: 'SwiftParcel API is running' })
})

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/hubs', hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()
    app.listen(PORT, () => {
      console.log(`[SERVER] Listening on port ${PORT}`)
    })
  } catch (error) {
    console.error('[SERVER] Failed to start:', error.message)
    process.exit(1)
  }
}

if (require.main === module) {
  startServer()
}

module.exports = app