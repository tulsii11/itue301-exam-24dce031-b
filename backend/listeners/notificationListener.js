const parcelEvents = require('../events/parcelEvents')

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const registerNotificationListener = () => {
  if (parcelEvents.listenerCount('parcel-booked') > 0) {
    return
  }

  parcelEvents.on('parcel-booked', async (payload) => {
    try {
      const { trackingId, destinationCity, email } = payload || {}
      console.log(
        `[NOTIFY] start ${new Date().toISOString()} | SMS queued for ${email || 'customer'} (${trackingId} -> ${destinationCity})`
      )

      await delay(2000)

      console.log(
        `[NOTIFY] done ${new Date().toISOString()} | SMS sent for ${trackingId}`
      )
    } catch (error) {
      console.error(
        `[NOTIFY] error ${new Date().toISOString()}:`,
        error.message
      )
    }
  })
}

registerNotificationListener()

module.exports = { registerNotificationListener }
