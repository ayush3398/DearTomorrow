import { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function useApi(path) {
  const [state, setState] = useState({ loading: Boolean(path) })
  useEffect(() => {
    if (!path) return
    let live = true
    api(path).then((data) => live && setState({ data }), (e) => live && setState({ error: e.message }))
    return () => { live = false }
  }, [path])
  return state
}
