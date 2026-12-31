import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toUTC, isEmail } from '../src/utils/time.js'
import { parse } from '../src/routes/letters.js'
import { deliverDue } from '../src/jobs/deliver.js'
import { Letter, User } from '../src/models/index.js'

test('converts zones to UTC and rejects bad times', () => {
  assert.equal(toUTC('2027-01-01', '09:00', 'Asia/Kolkata').toISOString(), '2027-01-01T03:30:00.000Z')
  assert.equal(toUTC('2027-07-01', '09:00', 'America/New_York').toISOString(), '2027-07-01T13:00:00.000Z')
  assert.equal(toUTC('2027-03-14', '02:30', 'America/New_York'), null)
  assert.equal(toUTC('2027-02-30', '09:00', 'Asia/Kolkata'), null)
})
test('validates email and past times', () => {
  assert.equal(isEmail('a@b.com, c@d.com'), false)
  const base = { title: 't', body: 'b', status: 'scheduled', deliverOn: '2020-01-01', deliveryTime: '09:00' }
  assert.match(parse({ ...base, recipientEmail: 'nope' }).error, /valid recipient/)
  assert.match(parse({ ...base, recipientEmail: 'a@b.com' }).error, /future/)
})
// Database is stubbed: this checks the job's logic, not MongoDB itself
test('sends once, records failures, stops after five', async () => {
  let doc, updates
  const queue = (attempts) => {
    updates = []
    doc = { id: '1', title: '<b>', content: 'hi', timezone: 'Asia/Kolkata', createdAt: new Date(), scheduledAt: new Date(), recipientEmail: 'a@b.com', emailAttempts: attempts, updateOne: async (u) => updates.push(u) }
  }
  Letter.updateMany = async () => {}
  Letter.findOneAndUpdate = async () => { const d = doc; doc = null; return d }
  User.findById = async () => ({ name: 'A' })
  queue(1)
  let mail
  assert.deepEqual(await deliverDue(async (m) => { mail = m; return {} }), { sent: 1, failed: 0 })
  assert.equal(updates[0].deliveryStatus, 'sent')
  assert.ok(!mail.html.includes('<b>'))
  queue(1)
  await deliverDue(async () => ({ error: { message: 'API down' } }))
  assert.equal(updates.length, 0)
  queue(5)
  await deliverDue(async () => ({ error: { message: 'API down' } }))
  assert.equal(updates[0].deliveryStatus, 'failed')
})
