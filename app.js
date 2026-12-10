const express = require('express')
const cors = require('cors')
const path = require('path')
require('dotenv').config()

const adminRoutes = require('./routes/adminRoutes')
const websiteRoutes = require('./routes/websiteRoutes')

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Upload filenames are unique (timestamp + random, see middleware/upload.js),
// so a file at a given URL never changes — let browsers cache it long-term
// instead of re-downloading every image/video on each visit.
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: '30d',
  immutable: true,
}))

app.get('/', (req, res) => {
  res.json({ message: 'API Running Successfully' })
})

app.use('/api/admin', adminRoutes)
app.use('/api/website', websiteRoutes)

const PORT = process.env.PORT || 7001

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
