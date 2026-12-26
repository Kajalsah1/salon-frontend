import { useEffect, useState } from 'react'
import { api } from './api'

// Loads data from the API. Pass null as path to skip loading.
export function useApi(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(!!path)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!path) { setData(null); setLoading(false); return }
    let cancelled = false
    setLoading(true)
    api(path)
      .then((d) => { if (!cancelled) { setData(d); setError('') } })
      .catch((e) => { if (!cancelled) setError(e.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [path, reloadKey])

  return { data, error, loading, reload: () => setReloadKey((k) => k + 1) }
}

// Services with "duration" renamed from the database's "duration_min"
export function useServices(path = '/services') {
  const result = useApi(path)
  return { ...result, data: result.data?.map((s) => ({ ...s, duration: s.duration_min, active: !!s.active })) }
}
