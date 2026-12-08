import React, { useEffect, useState } from 'react'
import { Loader2, Lock } from 'lucide-react'
import { getPin, login, setPin } from './lib/api'
import { StoreProvider, useStore, type PageKey, type Role } from './lib/store'
import { dailyView } from './lib/compute'
import { AppShell, Logo } from './components/AppShell'
import Bugun from './pages/Bugun'
import Davriy from './pages/Davriy'
import Hisobot from './pages/Hisobot'
import Panel from './pages/Panel'
import Sozlamalar from './pages/Sozlamalar'

export default function App() {
  const [role, setRole] = useState<Role | null>(null)
  const [checking, setChecking] = useState(!!getPin())

  useEffect(() => {
    const p = getPin()
    if (!p) return
    login(p).then((r) => { if (r) setRole(r); else setPin(''); setChecking(false) }).catch(() => setChecking(false))
  }, [])

  if (checking) return <div className="flex h-dvh items-center justify-center text-muted"><Loader2 className="size-6 animate-spin" /></div>
  if (!role) return <Login onDone={setRole} />
  return (
    <StoreProvider role={role}>
      <Main role={role} />
    </StoreProvider>
  )
}

const HASHES: PageKey[] = ['bugun', 'davriy', 'hisobot', 'panel', 'sozlamalar']

function Main({ role }: { role: Role }) {
  const initial = (HASHES.find((h) => location.hash === '#' + h) as PageKey) || (role === 'manager' ? 'bugun' : 'panel')
  const [page, setPage] = useState<PageKey>(role === 'manager' && (initial === 'panel' || initial === 'sozlamalar') ? 'bugun' : initial)
  const view: Role = page === 'panel' || page === 'sozlamalar' ? 'director' : 'manager'
  const s = useStore()
  const lateCount = dailyView(s.cfg, s.day.data, s.today, s.today, s.now, s.debtors.data).filter((v) => v.status === 'late').length

  const go = (p: PageKey) => { setPage(p); history.replaceState(null, '', '#' + p) }

  return (
    <AppShell role={role} view={view} active={page} badge={lateCount} onNavigate={go} onViewChange={(r) => go(r === 'manager' ? 'bugun' : 'panel')}>
      {page === 'bugun' && <Bugun onNavigate={go} />}
      {page === 'davriy' && <Davriy />}
      {page === 'hisobot' && <Hisobot />}
      {page === 'panel' && role === 'director' && <Panel />}
      {page === 'sozlamalar' && role === 'director' && <Sozlamalar />}
    </AppShell>
  )
}

function Login({ onDone }: { onDone: (r: Role) => void }) {
  const [pin, setP] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true); setErr('')
    try {
      const r = await login(pin.trim())
      if (r) { setPin(pin.trim()); onDone(r) } else setErr('PIN-kod noto‘g‘ri')
    } catch { setErr('Server bilan aloqa yo‘q') }
    setBusy(false)
  }
  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-line bg-surface p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <p className="text-[15px] font-semibold leading-tight">United IT Club</p>
            <p className="text-xs text-subtle">Boshqaruv tizimi</p>
          </div>
        </div>
        <h1 className="mt-8 text-xl font-semibold">Tizimga kirish</h1>
        <p className="mt-1 text-sm text-muted">Menejer yoki direktor PIN-kodini kiriting.</p>
        <label className="mt-6 block">
          <span className="text-sm font-medium">PIN-kod</span>
          <div className="relative mt-1.5">
            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <input autoFocus type="password" inputMode="numeric" value={pin} onChange={(e) => setP(e.target.value)}
              className="w-full rounded-lg border border-line py-2.5 pl-9 pr-3 tracking-widest outline-none focus:border-brand" />
          </div>
        </label>
        {err && <p className="mt-2 text-sm text-late">{err}</p>}
        <button disabled={busy || !pin} className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" />} Kirish
        </button>
      </form>
    </div>
  )
}
