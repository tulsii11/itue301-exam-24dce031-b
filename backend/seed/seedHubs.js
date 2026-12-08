const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '../.env') })

const mongoose = require('mongoose')
const connectDB = require('../config/db')
const Hub = require('../models/Hub')

const SEED_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Diamond Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Rajkot Maintenance Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
]

const seedHubs = async () => {
  await connectDB()

  let insertedCount = 0
  let skippedCount = 0

  for (const hub of SEED_HUBS) {
    const result = await Hub.updateOne(
      { name: hub.name, pincode: hub.pincode },
      { $setOnInsert: hub },
      { upsert: true, runValidators: true }
    )

    if (result.upsertedCount > 0) {
      insertedCount += 1
    } else {
      skippedCount += 1
    }
  }

  const allHubs = await Hub.find().sort({ name: 1 })
  console.log(
    `[SEED] Hubs processed: ${insertedCount} inserted, ${skippedCount} already existed (total: ${allHubs.length}).`
  )
  await mongoose.connection.close()
}

if (require.main === module) {
  seedHubs().catch(async (error) => {
    console.error('[SEED] Failed:', error.message)
    await mongoose.connection.close().catch(() => {})
    process.exit(1)
  })
}

module.exports = { SEED_HUBS, seedHubs }
