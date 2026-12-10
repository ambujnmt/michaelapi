const express = require('express')
const cors = require('cors')
const path = require('path')
require('dotenv').config()

const app = express()

// Keep the API process alive if a stray async error escapes (e.g. a fatal
// DB socket error from mysql2). Log it loudly instead of letting Node exit.
process.on('uncaughtException', (err) => {
  console.error('uncaughtException:', err)
})
process.on('unhandledRejection', (reason) => {
  console.error('unhandledRejection:', reason)
})

// Middleware
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Routes
const adminRoutes = require('./routes/adminRoutes')
const websiteRoutes = require('./routes/websiteRoutes')

app.use('/api/admin', adminRoutes)
app.use('/api/website', websiteRoutes)

// Test Route
app.get('/', (req, res) => {
  res.json({
    message: 'API Running Successfully'
  })
})

// Upload errors (file too large, wrong type) → JSON instead of Express's HTML 500,
// so the admin panel can show the message. Property images are limited to 2 MB.
app.use((err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    const max = req.originalUrl.includes('/properties/') ? '2 MB' : '5 MB'
    return res.status(413).json({ success: false, message: `Image is too large. Maximum size is ${max}.` })
  }
  if (err && err.message === 'Only image files allowed') {
    return res.status(400).json({ success: false, message: err.message })
  }
  next(err)
})

// Server Start
const PORT = process.env.PORT || 7001

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Run: npx kill-port ${PORT}`)
    process.exit(1)
  }
})
