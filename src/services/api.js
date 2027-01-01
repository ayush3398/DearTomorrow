const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
const KEY = 'deartomorrow:token'
export const getToken = () => localStorage.getItem(KEY)
export const setToken = (t) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY))

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(getToken() && { Authorization: `Bearer ${getToken()}` }) },
    body: body && JSON.stringify(body),
  }).catch(() => { throw new Error('Cannot reach the server. Check your connection and try again.') })
  const data = res.status === 204 ? null : await res.json().catch(() => ({}))
  if (res.status === 401 && getToken() && path !== '/auth/login') { setToken(null); location.assign('/account?mode=signin') }
  if (!res.ok) throw new Error(data?.error || 'Request failed.')
  return data
}
