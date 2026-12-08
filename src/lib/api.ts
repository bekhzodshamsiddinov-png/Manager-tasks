import { useCallback, useEffect, useRef, useState } from 'react'

const PIN_KEY = 'uic-pin'
export function getPin() {
  try { return localStorage.getItem(PIN_KEY) || '' } catch { return '' }
}
export function setPin(p: string) {
  try { p ? localStorage.setItem(PIN_KEY, p) : localStorage.removeItem(PIN_KEY) } catch {}
}

async function call(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, headers: { 'content-type': 'application/json', 'x-pin': getPin(), ...(init?.headers || {}) } })
  if (res.status === 401) {
    setPin('')
    location.reload()
  }
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Xatolik')
  return res.json()
}

export async function login(pin: string): Promise<'manager' | 'director' | null> {
  const res = await fetch('/api/data?op=login', { headers: { 'x-pin': pin } })
  if (!res.ok) return null
  return (await res.json()).role
}
export const getKey = (key: string) => call(`/api/data?key=${encodeURIComponent(key)}`).then((r) => r.value)
export const putKey = (key: string, value: unknown) =>
  call(`/api/data?key=${encodeURIComponent(key)}`, { method: 'PUT', body: JSON.stringify({ value }) })
export const listPrefix = (prefix: string): Promise<Record<string, any>> =>
  call(`/api/data?prefix=${encodeURIComponent(prefix)}`).then((r) => r.items)

type Status = 'loading' | 'ready' | 'saving' | 'error'
const listeners = new Set<(s: Status) => void>()
let pending = 0
export function onSaveStatus(fn: (s: Status) => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}
function emit(s: Status) { listeners.forEach((l) => l(s)) }

/** Serverdagi bitta hujjat: o‘qish, avtomatik saqlash va 30 soniyada yangilash */
export function useDoc<T>(key: string | null, fallback: T) {
  const [data, setData] = useState<T>(fallback)
  const [loaded, setLoaded] = useState(false)
  const dirty = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const latest = useRef<T>(fallback)
  const fb = useRef(fallback)

  const load = useCallback(async () => {
    if (!key || dirty.current) return
    try {
      const v = await getKey(key)
      if (dirty.current) return
      const next = (v ?? fb.current) as T
      latest.current = next
      setData(next)
      setLoaded(true)
    } catch {
      setLoaded(true)
    }
  }, [key])

  useEffect(() => {
    setLoaded(false)
    setData(fb.current)
    latest.current = fb.current
    load()
    const iv = window.setInterval(load, 30000)
    const onFocus = () => load()
    window.addEventListener('focus', onFocus)
    return () => { clearInterval(iv); window.removeEventListener('focus', onFocus) }
  }, [key, load])

  const save = useCallback(
    (next: T | ((prev: T) => T)) => {
      if (!key) return
      const value = typeof next === 'function' ? (next as (p: T) => T)(latest.current) : next
      latest.current = value
      setData(value)
      dirty.current = true
      clearTimeout(timer.current)
      emit('saving')
      timer.current = window.setTimeout(async () => {
        pending++
        try {
          await putKey(key, latest.current)
          emit(--pending ? 'saving' : 'ready')
        } catch {
          pending--
          emit('error')
        } finally {
          dirty.current = false
        }
      }, 500)
    },
    [key]
  )

  return { data, loaded, save, reload: load }
}
