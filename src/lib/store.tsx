import React, { createContext, useContext, useEffect, useState } from 'react'
import { useDoc } from './api'
import { DEFAULT_CONFIG } from './defaults'
import { nowTash } from './time'
import type { Adhoc, Config, DayDoc, Debtor } from './types'

export type Role = 'manager' | 'director'
export type PageKey = 'bugun' | 'davriy' | 'hisobot' | 'panel' | 'sozlamalar'

function useStoreValue(role: Role) {
  const [clock, setClock] = useState(nowTash())
  useEffect(() => {
    const iv = setInterval(() => setClock(nowTash()), 20000)
    return () => clearInterval(iv)
  }, [])
  const today = clock.date
  const config = useDoc<Config>('config', DEFAULT_CONFIG)
  const day = useDoc<DayDoc>(`day/${today}`, { tasks: {} })
  const debtors = useDoc<Debtor[]>('debtors', [])
  const adhoc = useDoc<Adhoc[]>('adhoc', [])
  const cfg: Config = { ...DEFAULT_CONFIG, ...config.data }
  return { role, today, now: clock.time, config, cfg, day, debtors, adhoc }
}

type Store = ReturnType<typeof useStoreValue>
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ role, children }: { role: Role; children: React.ReactNode }) {
  const v = useStoreValue(role)
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>
}
export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('no store')
  return v
}

/** Bitta kunlik vazifa yozuvini yangilash */
export function useTaskUpdater() {
  const { day } = useStore()
  return (id: string, patch: Record<string, any>) =>
    day.save((prev) => ({ ...prev, tasks: { ...prev.tasks, [id]: { ...(prev.tasks[id] || {}), ...patch } } }))
}
