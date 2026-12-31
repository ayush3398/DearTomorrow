import { Resend } from 'resend'
import { Letter, User } from '../models/index.js'
import { letterEmail } from '../utils/email.js'

const MAX = 5
const resendSend = (mail, options) => new Resend(process.env.RESEND_API_KEY).emails.send(mail, options)

export async function deliverDue(send = resendSend, limit = 50) {
  const result = { sent: 0, failed: 0 }
  // A crash during the last attempt must not leave a letter stuck
  await Letter.updateMany({ deliveryStatus: 'scheduled', emailAttempts: { $gte: MAX }, retryAfter: { $lte: new Date() } }, { deliveryStatus: 'failed' })
  for (let i = 0; i < limit; i++) {
    // Atomic claim with a 10 minute lease: overlapping runs cannot take the same letter
    const letter = await Letter.findOneAndUpdate(
      { deliveryStatus: 'scheduled', scheduledAt: { $lte: new Date() }, retryAfter: { $lte: new Date() }, emailAttempts: { $lt: MAX } },
      { retryAfter: new Date(Date.now() + 10 * 60_000), $inc: { emailAttempts: 1 } },
      { returnDocument: 'after' })
    if (!letter) break
    try {
      const user = await User.findById(letter.userId)
      const { error } = await send(
        { from: process.env.EMAIL_FROM, to: letter.recipientEmail, ...letterEmail(letter, user.name) },
        { idempotencyKey: `letter-${letter.id}` })
      if (error) throw new Error(error.message)
      await letter.updateOne({ deliveryStatus: 'sent', emailSentAt: new Date() })
      result.sent++
    } catch (err) {
      console.error(letter.id, err.message)
      if (letter.emailAttempts >= MAX) await letter.updateOne({ deliveryStatus: 'failed' })
      result.failed++
    }
  }
  return result
}
