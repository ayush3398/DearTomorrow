import mongoose from 'mongoose'
const { Schema, model } = mongoose

export const User = model('User', new Schema({
  name: { type: String, required: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true }))

const letter = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, maxlength: 100 },
  content: { type: String, default: '', maxlength: 20000 },
  category: { type: String, default: '', maxlength: 30 },
  deliveryDate: { type: String, default: '' }, // YYYY-MM-DD in APP_TIMEZONE
  recipientEmail: { type: String, default: '', lowercase: true },
  deliveryTime: { type: String, default: '' },
  timezone: { type: String, default: 'Asia/Kolkata' },
  scheduledAt: Date, // the delivery instant, in UTC
  deliveryStatus: { type: String, enum: ['draft', 'scheduled', 'sent', 'failed'], default: 'draft' },
  emailSentAt: Date,
  emailAttempts: { type: Number, default: 0 },
  reflection: { type: String, default: '', maxlength: 5000 },
  retryAfter: { type: Date, default: new Date(0) },
}, { timestamps: true })
letter.index({ deliveryStatus: 1, scheduledAt: 1 })
export const Letter = model('Letter', letter)
