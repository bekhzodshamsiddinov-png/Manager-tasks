import { useEffect, useState } from 'react'
import { listPrefix } from './api'
import type { DayDoc } from './types'

/** Berilgan oylardagi barcha kun hujjatlari: { 'YYYY-MM-DD': DayDoc } */
export function useDays(months: string[], refreshKey = 0) {
  const [days, setDays] = useState<Record<string, DayDoc>>({})
  const [loaded, setLoaded] = useState(false)
  const k = months.join(',')
  useEffect(() => {
    let alive = true
    Promise.all(months.map((m) => listPrefix(`day/${m}`)))
      .then((rs) => {
        if (!alive) return
        const out: Record<string, DayDoc> = {}
        rs.forEach((items) => Object.entries(items).forEach(([key, v]) => { if (v) out[key.slice(4)] = v }))
        setDays(out)
        setLoaded(true)
      })
      .catch(() => setLoaded(true))
    return () => { alive = false }
  }, [k, refreshKey])
  return { days, loaded }
}
