/**
 * 20 dummy properties for testing the admin list / website pages.
 *
 *   node scripts/seedDummyProperties.js          -> add 20 (skips if demo ones already exist)
 *   node scripts/seedDummyProperties.js --remove -> delete the demo properties again
 *
 * Run from the backend folder (reads .env). Demo rows are recognised by slug "demo-...".
 * Images: existing files from uploads/properties are reused (nothing is copied).
 */
const fs = require('fs')
const path = require('path')
const db = require('../config/db')

const q = (sql, params = []) =>
  new Promise((resolve, reject) => db.query(sql, params, (err, rows) => (err ? reject(err) : resolve(rows))))

const LOCATIONS = [
  ['Palma de Mallorca', 'Palma, Mallorca'],
  ['Port d\'Andratx', 'Port d\'Andratx, Mallorca'],
  ['Santa Ponsa', 'Santa Ponsa, Mallorca'],
  ['Puerto Portals', 'Puerto Portals, Mallorca'],
  ['Sóller', 'Sóller, Mallorca'],
  ['Deià', 'Deià, Mallorca'],
  ['Pollença', 'Pollença, Mallorca'],
  ['Alcúdia', 'Alcúdia, Mallorca'],
  ['Santanyí', 'Santanyí, Mallorca'],
  ['Cala d\'Or', 'Cala d\'Or, Mallorca'],
]

const TYPES = [
  { type: 'villa', de: 'Luxusvilla', en: 'Luxury Villa' },
  { type: 'villa', de: 'Moderne Villa mit Meerblick', en: 'Modern Villa with Sea View' },
  { type: 'apartment', de: 'Penthouse-Wohnung', en: 'Penthouse Apartment' },
  { type: 'apartment', de: 'Wohnung mit Terrasse', en: 'Apartment with Terrace' },
  { type: 'various', de: 'Finca mit Pool', en: 'Finca with Pool' },
]

const EXTRAS = ['Pool, Garage, Garten', 'Balkon, Aufzug, Tiefgarage', 'Terrasse, Klimaanlage, Kamin', 'Meerblick, Pool, Sauna', 'Garten, Keller, Carport']

const html = (text) => `<p>${text}</p>`

function buildProperty(index, images) {
  const [location, locationEn] = LOCATIONS[index % LOCATIONS.length]
  const kind = TYPES[index % TYPES.length]
  const isApartment = kind.type === 'apartment'
  const bedrooms = isApartment ? 2 + (index % 3) : 3 + (index % 4)
  const size = isApartment ? 85 + index * 7 : 220 + index * 18
  const price = (isApartment ? 650000 : 1450000) + index * 85000

  return {
    title: `${kind.de} in ${location}`,
    title_en: `${kind.en} in ${location}`,
    location,
    location_en: locationEn,
    price,
    size,
    plot_size: isApartment ? null : 800 + index * 60,
    outdoor_area: 40 + index * 5,
    rooms: bedrooms + 2,
    bedrooms,
    bathrooms: Math.max(1, bedrooms - 1),
    status: index % 7 === 6 ? 'Pending' : 'Active',
    property_type: kind.type,
    description: html(`Diese ${kind.de.toLowerCase()} in ${location} überzeugt durch hochwertige Ausstattung, lichtdurchflutete Räume und eine ruhige Lage. Ideal als Hauptwohnsitz oder Feriendomizil.`),
    description_en: html(`This ${kind.en.toLowerCase()} in ${location} impresses with high-quality finishes, bright rooms and a quiet location. Ideal as a main residence or holiday home.`),
    location_details: html(`Strand, Restaurants und Einkaufsmöglichkeiten sind in wenigen Minuten erreichbar. Der Flughafen Palma liegt ca. ${15 + index} Minuten entfernt.`),
    location_details_en: html(`Beach, restaurants and shops are a few minutes away. Palma airport is about ${15 + index} minutes away.`),
    features: html(`${bedrooms} Schlafzimmer, offene Küche, Fußbodenheizung, Klimaanlage.`),
    features_en: html(`${bedrooms} bedrooms, open kitchen, underfloor heating, air conditioning.`),
    information: html('Demo-Immobilie zu Testzwecken.'),
    information_en: html('Demo property for testing.'),
    floor: isApartment ? `${1 + (index % 5)}. Etage` : null,
    commission: '3% zzgl. MwSt.',
    extras: EXTRAS[index % EXTRAS.length],
    image: images.length ? `/uploads/properties/${images[index % images.length]}` : null,
  }
}

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

async function seed() {
  const existing = await q("SELECT COUNT(*) AS total FROM properties WHERE slug LIKE 'demo-%'")
  if (existing[0].total > 0) {
    console.log(`${existing[0].total} demo properties already exist. Run with --remove first to add them again.`)
    return
  }

  const dir = path.join(__dirname, '..', 'uploads', 'properties')
  const images = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)) : []

  for (let i = 0; i < 20; i++) {
    const p = buildProperty(i, images)
    const result = await q(
      `INSERT INTO properties (title, location, price, size, plot_size, outdoor_area, rooms, bedrooms, bathrooms, status, property_type,
        description, image, show_in_sales, show_on_homepage, show_in_premium, location_details, features, information,
        title_en, location_en, description_en, location_details_en, features_en, information_en, floor, commission, extras)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.title, p.location, p.price, p.size, p.plot_size, p.outdoor_area, p.rooms, p.bedrooms, p.bathrooms, p.status, p.property_type,
        p.description, p.image, p.location_details, p.features, p.information,
        p.title_en, p.location_en, p.description_en, p.location_details_en, p.features_en, p.information_en, p.floor, p.commission, p.extras]
    )
    await q('UPDATE properties SET slug = ? WHERE id = ?', [`demo-${slugify(p.title)}-${result.insertId}`, result.insertId])
    console.log(`+ ${result.insertId}  ${p.title}`)
  }

  console.log('20 demo properties added.')
}

async function remove() {
  const result = await q("DELETE FROM properties WHERE slug LIKE 'demo-%'")
  console.log(`${result.affectedRows} demo properties deleted.`)
}

;(process.argv.includes('--remove') ? remove() : seed())
  .catch((err) => {
    console.error('Error:', err.message)
    process.exitCode = 1
  })
  .finally(() => setTimeout(() => db.end(), 500)) // let the db.js bootstrap queries finish
