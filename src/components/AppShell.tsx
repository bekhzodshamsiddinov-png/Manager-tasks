import React, { useEffect, useState } from 'react'
import { CalendarCheck2, CalendarRange, FileText, LayoutDashboard, Settings2, LogOut, Cloud, CloudOff, Loader2 } from 'lucide-react'
import { onSaveStatus, setPin } from '../lib/api'
import type { PageKey, Role } from '../lib/store'

type Props = {
  role: Role
  view: Role
  active: PageKey
  badge?: number
  onNavigate: (p: PageKey) => void
  onViewChange: (r: Role) => void
  children: React.ReactNode
}

const MANAGER_NAV = [
  { key: 'bugun' as PageKey, label: 'Bugun', icon: CalendarCheck2 },
  { key: 'davriy' as PageKey, label: 'Haftalik va oylik', icon: CalendarRange },
  { key: 'hisobot' as PageKey, label: 'Kunlik hisobot', icon: FileText },
]
const DIREKTOR_NAV = [
  { key: 'panel' as PageKey, label: 'Boshqaruv paneli', icon: LayoutDashboard },
  { key: 'sozlamalar' as PageKey, label: 'Sozlamalar', icon: Settings2 },
]

export function AppShell({ role, view, active, badge, onNavigate, onViewChange, children }: Props) {
  const nav = view === 'manager' ? MANAGER_NAV : DIREKTOR_NAV
  const user = role === 'manager' ? { title: 'Menejer', initials: 'M' } : { title: 'Direktor', initials: 'D' }
  const logout = () => { setPin(''); location.reload() }

  return (
    <div className="flex h-dvh flex-col bg-canvas lg:flex-row">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex items-center gap-3 px-5 pb-5 pt-6">
          <Logo />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold leading-tight">United IT Club</p>
            <p className="text-xs text-subtle">Boshqaruv tizimi</p>
          </div>
        </div>
        {role === 'director' && <div className="px-4"><ViewSwitch view={view} onChange={onViewChange} /></div>}
        <nav className="mt-6 flex flex-col gap-1 px-3">
          {nav.map((item) => {
            const Icon = item.icon
            const on = item.key === active
            return (
              <button key={item.key} onClick={() => onNavigate(item.key)}
                className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${on ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-canvas hover:text-ink'}`}>
                <Icon className="size-[18px] shrink-0" strokeWidth={on ? 2.2 : 1.8} />
                <span className="flex-1">{item.label}</span>
                {item.key === 'bugun' && !!badge && (
                  <span className={`rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${on ? 'bg-brand text-white' : 'bg-late-soft text-late'}`}>{badge}</span>
                )}
              </button>
            )
          })}
        </nav>
        <div className="mt-auto border-t border-line p-4">
          <SaveState />
          <div className="mt-3 flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">{user.initials}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user.title}</p>
              <p className="text-xs text-subtle">United IT Club</p>
            </div>
            <button onClick={logout} aria-label="Chiqish" title="Chiqish" className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink">
              <LogOut className="size-[18px]" />
            </button>
          </div>
        </div>
      </aside>

      <header className="shrink-0 border-b border-line bg-surface lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 pt-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">United IT Club</p>
              <SaveState compact />
            </div>
          </div>
          <div className="flex items-center gap-1">
            {role === 'director' && <div className="w-44"><ViewSwitch view={view} onChange={onViewChange} /></div>}
            <button onClick={logout} aria-label="Chiqish" className="rounded-lg p-2 text-muted"><LogOut className="size-[18px]" /></button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 py-2">
          {nav.map((item) => {
            const Icon = item.icon
            const on = item.key === active
            return (
              <button key={item.key} onClick={() => onNavigate(item.key)}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${on ? 'bg-brand-soft text-brand' : 'text-muted'}`}>
                <Icon className="size-4" />{item.label}
                {item.key === 'bugun' && !!badge && <span className="rounded-full bg-late-soft px-1.5 text-[11px] font-semibold text-late">{badge}</span>}
              </button>
            )
          })}
        </nav>
      </header>

      <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}

function SaveState({ compact }: { compact?: boolean }) {
  const [s, setS] = useState<'ready' | 'saving' | 'error' | 'loading'>('ready')
  useEffect(() => onSaveStatus(setS), [])
  const map = {
    ready: { i: Cloud, t: 'Saqlangan', c: 'text-subtle' },
    loading: { i: Loader2, t: 'Yuklanmoqda…', c: 'text-subtle' },
    saving: { i: Loader2, t: 'Saqlanmoqda…', c: 'text-brand' },
    error: { i: CloudOff, t: 'Saqlanmadi — internetni tekshiring', c: 'text-late' },
  }[s]
  const I = map.i
  return (
    <p className={`flex items-center gap-1.5 ${compact ? 'text-[11px]' : 'text-xs'} ${map.c}`}>
      <I className={`size-3.5 ${s === 'saving' ? 'animate-spin' : ''}`} /> {map.t}
    </p>
  )
}

function ViewSwitch({ view, onChange }: { view: Role; onChange: (r: Role) => void }) {
  return (
    <div className="grid grid-cols-2 rounded-lg bg-canvas p-1 text-[13px] font-medium" role="tablist">
      {(['manager', 'director'] as Role[]).map((r) => (
        <button key={r} role="tab" aria-selected={view === r} onClick={() => onChange(r)}
          className={`whitespace-nowrap rounded-md px-2 py-1.5 transition-colors ${view === r ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'}`}>
          {r === 'manager' ? 'Menejer' : 'Direktor'}
        </button>
      ))}
    </div>
  )
}

export function Logo() {
  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 5v8a5 5 0 0 0 10 0V5" /><path d="M12 5v6" />
      </svg>
    </div>
  )
}
