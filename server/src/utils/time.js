export const isEmail = (s) => typeof s === 'string' && s.length <= 254 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(s)

const wall = (t, timeZone) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(t).map((x) => [x.type, x.value]))
  return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`)
}

// Local date and time in an IANA zone to a UTC Date; null if invalid or skipped by DST
export function toUTC(date, time, zone) {
  const local = Date.parse(`${date}T${time}:00Z`)
  if (isNaN(local) || new Date(local).toISOString().slice(0, 16) !== `${date}T${time}`) return null
  try {
    let t = local - (wall(local, zone) - local)
    t = local - (wall(t, zone) - t)
    return wall(t, zone) === local ? new Date(t) : null
  } catch { return null }
}
