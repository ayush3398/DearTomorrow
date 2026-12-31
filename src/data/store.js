export const today = () => new Date().toLocaleDateString('sv-SE')
export const isLocked = (l) => l.locked ?? l.deliverOn > today()
export const formatDate = (d) =>
  d ? new Date(d.length === 10 ? `${d}T00:00` : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No date yet'
