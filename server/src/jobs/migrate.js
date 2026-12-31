import { Letter, User } from '../models/index.js'
import { toUTC } from '../utils/time.js'

// Upgrades letters saved by the previous version; safe to run repeatedly
export async function migrate() {
  const zone = process.env.APP_TIMEZONE || 'Asia/Kolkata'
  for await (const old of Letter.collection.find({ deliveryStatus: { $exists: false } })) {
    const user = await User.findById(old.userId)
    await Letter.collection.updateOne({ _id: old._id }, { $set: {
      deliveryStatus: { sealed: 'scheduled', delivered: 'sent' }[old.status] || 'draft',
      deliveryTime: '00:00', timezone: zone, recipientEmail: user?.email || '',
      scheduledAt: toUTC(old.deliveryDate, '00:00', zone), emailAttempts: old.attempts || 0,
      ...(old.deliveredAt && { emailSentAt: old.deliveredAt }),
    } })
  }
}
