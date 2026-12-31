const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function letterEmail(letter, author) {
  const zone = letter.timezone
  const fmt = (d) => new Intl.DateTimeFormat('en-IN', { timeZone: zone, dateStyle: 'long', timeStyle: 'short' }).format(d)
  const meta = `Written ${fmt(letter.createdAt)}\nDelivered ${fmt(letter.scheduledAt)} (${zone})`
  return {
    subject: `A letter from the past: ${letter.title}`.replace(/[\r\n]+/g, ' '),
    text: `DearTomorrow\n\n${letter.title}\nFrom ${author}\n\n${letter.content}\n\n${meta}`,
    html: `<table role="presentation" width="100%" bgcolor="#090B12" cellpadding="24"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#11141D;border-top:2px solid #C5A46D;text-align:left" cellpadding="28"><tr><td style="color:#F2EBDD;font-family:Georgia,serif">
<p style="color:#C5A46D;font-size:18px;margin:0 0 24px">DearTomorrow</p>
<h1 style="font-weight:400;font-size:32px;margin:0 0 8px">${esc(letter.title)}</h1>
<p style="color:#9698A3;margin:0 0 28px">From ${esc(author)}</p>
<div style="font-size:18px;line-height:1.7;word-break:break-word">${esc(letter.content).replace(/\r?\n/g, '<br>')}</div>
<p style="color:#9698A3;font:12px monospace;margin-top:32px;white-space:pre-line">${esc(meta).replace(/\n/g, '<br>')}</p>
</td></tr></table></td></tr></table>`,
  }
}
