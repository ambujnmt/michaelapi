const express = require('express')
const router = express.Router()
const auth = require('../middleware/authMiddleware')

const { login, updateProfile, updatePassword } = require('../controllers/authController')
const {
  getAllProperties, getPropertyById, createProperty, updateProperty, deleteProperty,
  uploadBanner, getGalleryImages, uploadGalleryImages, deleteGalleryImage,
  getApartmentImages, uploadApartmentImages, deleteApartmentImage,
  updateHomepageOrder, updatePremium, updateListOrder
} = require('../controllers/propertyController')
const {
  getAllInquiries, getInquiryById, updateInquiryStatus, deleteInquiry
} = require('../controllers/inquiryController')
const {
  getAllContacts, updateContactStatus, deleteContact
} = require('../controllers/contactController')
const { getAllSubscribers, deleteSubscriber } = require('../controllers/subscriberController')
const { sendMail } = require('../controllers/mailController')
const {
  getAllSliders, createSlider, updateSlider, deleteSlider
} = require('../controllers/sliderController')
const {
  getAllTestimonials, createTestimonial, updateTestimonial, deleteTestimonial
} = require('../controllers/testimonialController')
const {
  getAllBlogs, getBlogById, createBlog, updateBlog, deleteBlog
} = require('../controllers/blogController')
const {
  getAllTeam, createTeamMember, updateTeamMember, deleteTeamMember
} = require('../controllers/teamController')
const {
  getAllSuchagents, updateSuchagentStatus, deleteSuchagent
} = require('../controllers/suchagentController')
const { getAbout, updateAbout } = require('../controllers/aboutController')
const { getHomeIntro, updateHomeIntro } = require('../controllers/homeIntroController')
const { getVideoBanner, updateVideoBanner } = require('../controllers/videoBannerController')
const { getVerkaufPage, updateVerkaufPage } = require('../controllers/verkaufController')
const { getKontaktPage, updateKontaktPage } = require('../controllers/kontaktPageController')
const { getPrivacyPage, updatePrivacyPage } = require('../controllers/privacyController')
const { getImpressumPage, updateImpressumPage } = require('../controllers/impressumController')
const createUpload = require('../middleware/upload')
const { createVideoUpload } = require('../middleware/upload')
const uploadProperties   = createUpload('properties', 2 * 1024 * 1024) // max 2 MB per image
const uploadSliders      = createUpload('sliders')
const uploadTestimonials = createUpload('testimonials')
const uploadBlogs        = createUpload('blogs')
const uploadTeam         = createUpload('team')
const uploadSettings     = createUpload('settings')
const uploadAbout        = createUpload('about')
const uploadVerkauf      = createUpload('verkauf')
const uploadKontaktPage  = createUpload('kontakt')
const uploadVideoBanner  = createVideoUpload('video-banner')
const db = require('../config/db')

// --- Auth (public) ---
router.post('/login', login)

// === All routes below are protected ===
router.use(auth)

// --- Stats ---
router.get('/stats', (req, res) => {
  const sql = `
    SELECT
      (SELECT COUNT(*) FROM properties)  AS totalProperties,
      (SELECT COUNT(*) FROM inquiries)   AS totalInquiries,
      (SELECT COUNT(*) FROM inquiries WHERE status = 'New') AS newInquiries,
      (SELECT COUNT(*) FROM admins)      AS totalAdmins,
      (SELECT COUNT(*) FROM subscribers) AS totalSubscribers
  `
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ success: false, message: 'Server Error' })
    res.json({ success: true, data: results[0] })
  })
})

// --- Properties ---
router.get('/properties', getAllProperties)
router.get('/properties/:id', getPropertyById)
router.post('/properties', createProperty)
router.put('/properties/:id', updateProperty)
router.patch('/properties/:id/homepage-order', updateHomepageOrder)
router.patch('/properties/:id/list-order', updateListOrder)
router.patch('/properties/:id/premium', updatePremium)
router.delete('/properties/:id', deleteProperty)

// --- Property Images ---
router.post('/properties/:id/banner', uploadProperties.single('banner'), uploadBanner)
router.get('/properties/:id/images', getGalleryImages)
router.post('/properties/:id/images', uploadProperties.array('images', 10), uploadGalleryImages)
router.delete('/properties/images/:imageId', deleteGalleryImage)

// --- Apartment Images (apartments only, multiple) ---
router.get('/properties/:id/apartment-images', getApartmentImages)
router.post('/properties/:id/apartment-images', uploadProperties.array('apartment_images', 15), uploadApartmentImages)
router.delete('/properties/apartment-images/:imageId', deleteApartmentImage)

// --- Inquiries ---
router.get('/inquiries', getAllInquiries)
router.get('/inquiries/:id', getInquiryById)
router.put('/inquiries/:id/status', updateInquiryStatus)
router.delete('/inquiries/:id', deleteInquiry)

// --- Contacts ---
router.get('/contacts', getAllContacts)
router.put('/contacts/:id/status', updateContactStatus)
router.delete('/contacts/:id', deleteContact)

// --- Mail ---
router.post('/send-mail', sendMail)

// --- Sliders ---
router.get('/sliders', getAllSliders)
router.post('/sliders', uploadSliders.single('image'), createSlider)
router.put('/sliders/:id', uploadSliders.single('image'), updateSlider)
router.delete('/sliders/:id', deleteSlider)

// --- Testimonials ---
router.get('/testimonials', getAllTestimonials)
router.post('/testimonials', uploadTestimonials.single('image'), createTestimonial)
router.put('/testimonials/:id', uploadTestimonials.single('image'), updateTestimonial)
router.delete('/testimonials/:id', deleteTestimonial)

// --- Blogs ---
router.get('/blogs', getAllBlogs)
router.get('/blogs/:id', getBlogById)
router.post('/blogs', uploadBlogs.single('image'), createBlog)
router.put('/blogs/:id', uploadBlogs.single('image'), updateBlog)
router.delete('/blogs/:id', deleteBlog)

// --- About / Company Info ---
router.get('/about', getAbout)
router.put('/about', uploadAbout.single('image'), updateAbout)

// --- Home Intro (Michael Leber Immobilien section on the homepage) ---
router.get('/home-intro', getHomeIntro)
router.put('/home-intro', updateHomeIntro)

// --- Video Banner (homepage video section) ---
router.get('/video-banner', getVideoBanner)
router.put('/video-banner', uploadVideoBanner.fields([{ name: 'video', maxCount: 1 }, { name: 'hero_video', maxCount: 1 }]), updateVideoBanner)

// --- Verkauf Page (text + photo) ---
router.get('/verkauf-page', getVerkaufPage)
router.put('/verkauf-page', uploadVerkauf.single('image'), updateVerkaufPage)

// --- Kontakt Page (office section) ---
router.get('/kontakt-page', getKontaktPage)
router.put('/kontakt-page', uploadKontaktPage.single('image'), updateKontaktPage)

// --- Privacy Page (Datenschutz) ---
router.get('/privacy-page', getPrivacyPage)
router.put('/privacy-page', updatePrivacyPage)

// --- Impressum Page ---
router.get('/impressum-page', getImpressumPage)
router.put('/impressum-page', updateImpressumPage)

// --- Team ---
router.get('/team', getAllTeam)
router.post('/team', uploadTeam.single('image'), createTeamMember)
router.put('/team/:id', uploadTeam.single('image'), updateTeamMember)
router.delete('/team/:id', deleteTeamMember)

// --- Suchagents ---
router.get('/suchagents', getAllSuchagents)
router.put('/suchagents/:id/status', updateSuchagentStatus)
router.delete('/suchagents/:id', deleteSuchagent)

// --- Subscribers ---
router.get('/subscribers', getAllSubscribers)
router.delete('/subscribers/:id', deleteSubscriber)

// --- Settings ---
router.put('/settings/profile', updateProfile)
router.put('/settings/password', updatePassword)

// --- Site Info ---
router.get('/settings/site', (req, res) => {
  db.query('SELECT * FROM site_settings WHERE id = 1', (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message })
    if (!rows.length) return res.json({ success: true, data: { site_name: '', email: '', phone: '', address: '', opening_hours: '', newsletter_bg: '' } })
    res.json({ success: true, data: rows[0] })
  })
})

router.put('/settings/site', (req, res) => {
  const { site_name, email, phone, address, opening_hours } = req.body
  db.query(
    `INSERT INTO site_settings (id, site_name, email, phone, address, opening_hours)
     VALUES (1, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE site_name = VALUES(site_name), email = VALUES(email), phone = VALUES(phone), address = VALUES(address), opening_hours = VALUES(opening_hours)`,
    [site_name, email, phone, address, opening_hours],
    (err) => {
      if (err) return res.status(500).json({ success: false, message: err.message })
      res.json({ success: true, message: 'Site info updated successfully' })
    }
  )
})

// --- Newsletter Background Image ---
router.put('/settings/newsletter-bg', uploadSettings.single('newsletter_bg'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image uploaded' })
  }

  const imagePath = `/uploads/settings/${req.file.filename}`

  db.query(
    `INSERT INTO site_settings (id, newsletter_bg)
     VALUES (1, ?)
     ON DUPLICATE KEY UPDATE newsletter_bg = VALUES(newsletter_bg)`,
    [imagePath],
    (err) => {
      if (err) return res.status(500).json({ success: false, message: err.message })
      res.json({ success: true, message: 'Newsletter background updated successfully', data: { newsletter_bg: imagePath } })
    }
  )
})

// --- Social Media Links ---
router.put('/settings/social', (req, res) => {
  const { facebook, instagram, linkedin, youtube, twitter } = req.body
  db.query(
    `INSERT INTO site_settings (id, facebook, instagram, linkedin, youtube, twitter)
     VALUES (1, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE facebook = VALUES(facebook), instagram = VALUES(instagram), linkedin = VALUES(linkedin), youtube = VALUES(youtube), twitter = VALUES(twitter)`,
    [facebook, instagram, linkedin, youtube, twitter],
    (err) => {
      if (err) return res.status(500).json({ success: false, message: err.message })
      res.json({ success: true, message: 'Social links updated successfully' })
    }
  )
})

module.exports = router