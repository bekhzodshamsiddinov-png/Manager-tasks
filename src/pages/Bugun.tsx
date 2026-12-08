import React, { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Check, ChevronRight, LogIn, FileText, ClipboardList } from 'lucide-react'
import { useStore, type PageKey } from '../lib/store'
import { dailyView, PERIODS, periodOf } from '../lib/compute'
import { addDays, dayLabel, diffLabel, shortDate, toMin, WEEKDAYS, weekday } from '../lib/time'
import { useDays } from '../lib/useDays'
import { TaskDrawer } from '../components/TaskDrawer'
import { DuePill, StatusDot } from '../components/ui'

export default function Bugun({ onNavigate }: { onNavigate: (p: PageKey) => void }) {
  const s = useStore()
  const { cfg, day, today, now, debtors, adhoc } = s
  const [open, setOpen] = useState<string | null>(null)
  const views = dailyView(cfg, day.data, today, today, now, debtors.data)
  const done = views.filter((t) => t.status === 'done').length
  const late = views.filter((t) => t.status === 'late').length
  const opened = views.find((t) => t.id === open) || null
  const checkinDue = cfg.tasks.find((t) => t.form === 'checkin')?.due || '08:45'

  const months = useMemo(() => Array.from(new Set([today.slice(0, 7), addDays(today, -8).slice(0, 7)])), [today])
  const { days } = useDays(months)
  const history = useMemo(() => {
    const out: { date: string; time?: string }[] = []
    for (let i = 1; out.length < 6 && i < 14; i++) {
      const d = addDays(today, -i)
      if (weekday(d) === 0) continue
      out.push({ date: `${WEEKDAYS[weekday(d)].slice(0, 4)}, ${shortDate(d)}`, time: days[d]?.checkIn })
    }
    return out
  }, [days, today])
  const streak = useMemo(() => {
    let n = 0
    for (let i = 1; i < 60; i++) {
      const d = addDays(today, -i)
      if (weekday(d) === 0) continue
      const t = days[d]?.checkIn
      if (t && toMin(t) <= toMin(checkinDue)) n++
      else break
    }
    return n
  }, [days, today, checkinDue])

  const myAdhoc = adhoc.data.filter((a) => !a.done || a.doneAt?.slice(0, 10) === today)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{dayLabel(today)}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">{greeting(now)}</h1>
        </div>
        <p className="text-sm text-muted">
          Hozir <span className="font-medium tabular-nums text-ink">{now}</span> ·{' '}
          {late > 0 ? <span className="font-medium text-late">{late} ta vazifa kechikmoqda</span> : 'Hammasi o‘z vaqtida'}
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="order-2 min-w-0 space-y-6 lg:order-1">
          {myAdhoc.length > 0 && (
            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold"><ClipboardList className="size-5 text-brand" /> Direktor topshiriqlari</h2>
                <span className="text-sm tabular-nums text-muted">{myAdhoc.filter((a) => !a.done).length} ta ochiq</span>
              </div>
              <ul className="overflow-hidden rounded-2xl border border-brand-line bg-surface">
                {myAdhoc.map((a) => {
                  const overdue = !a.done && a.due < today
                  return (
                    <li key={a.id} className="flex items-start gap-4 border-t border-line px-5 py-4 first:border-t-0">
                      <button aria-label="Bajarildi" className="shrink-0" onClick={() => adhoc.save((p) => p.map((x) => (x.id === a.id ? { ...x, done: !x.done, doneAt: !x.done ? new Date().toISOString() : undefined } : x)))}>
                        <StatusDot status={a.done ? 'done' : overdue ? 'late' : 'pending'} />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className={`text-[15px] font-medium leading-snug ${a.done ? 'text-muted line-through' : ''}`}>{a.title}</p>
                        {a.note && <p className="mt-1 text-[13px] text-subtle">{a.note}</p>}
                      </div>
                      <span className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium ${overdue ? 'bg-late-soft text-late' : 'bg-canvas text-muted'}`}>{a.due === today ? 'Bugun' : shortDate(a.due)}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          <div>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-lg font-semibold">Kunlik vazifalar</h2>
              <span className="text-sm tabular-nums text-muted">{done}/{views.length} bajarildi</span>
            </div>
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              {PERIODS.map((p, pi) => {
                const list = views.filter((t) => periodOf(t.due) === p.key)
                if (!list.length) return null
                return (
                  <div key={p.key} className={pi > 0 ? 'border-t border-line' : ''}>
                    <div className="flex items-center justify-between bg-canvas/60 px-5 py-2.5">
                      <span className="text-[13px] font-semibold">{p.label}</span>
                      <span className="text-xs tabular-nums text-subtle">{p.range}</span>
                    </div>
                    <ul>
                      {list.map((t) => (
                        <li key={t.id} className="border-t border-line first:border-t-0">
                          <button onClick={() => setOpen(t.id)} className="group flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-canvas/70">
                            <StatusDot status={t.status} />
                            <div className="min-w-0 flex-1">
                              <p className={`text-[15px] font-medium leading-snug ${t.status === 'done' ? 'text-muted' : ''}`}>{t.title}</p>
                              <p className={`mt-1 text-[13px] ${t.status === 'late' ? 'text-late' : 'text-subtle'}`}>{t.meta ?? t.hint}</p>
                            </div>
                            <DuePill due={t.due} status={t.status} />
                            <ChevronRight className="mt-0.5 hidden size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 sm:block" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <aside className="order-1 flex flex-col gap-4 lg:order-2">
          <CheckInCard due={checkinDue} streak={streak} />
          <ProgressCard done={done} total={views.length} late={late} />
          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-sm font-semibold"><FileText className="size-4 text-brand" /> Kunlik hisobot</div>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              {day.data.report ? <span className="font-medium text-ok">Bugungi hisobot topshirilgan.</span> : <>Hisobot vazifalardan avtomatik to‘ldiriladi. Topshirish muddati — <span className="font-medium text-ink">19:00</span>.</>}
            </p>
            <button onClick={() => onNavigate('hisobot')} className="mt-4 w-full whitespace-nowrap rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white hover:bg-ink/90">Hisobotni ochish</button>
          </div>
        </aside>
      </div>

      <AnimatePresence>{opened && <TaskDrawer key={opened.id} task={opened} history={history} onClose={() => setOpen(null)} />}</AnimatePresence>
    </div>
  )
}

function greeting(now: string) {
  const h = Number(now.slice(0, 2))
  return h < 12 ? 'Xayrli tong' : h < 18 ? 'Xayrli kun' : 'Xayrli kech'
}

function CheckInCard({ due, streak }: { due: string; streak: number }) {
  const { day, now } = useStore()
  const t = day.data.checkIn
  if (!t) {
    const late = toMin(now) > toMin(due)
    return (
      <div className={`rounded-2xl p-5 text-white ${late ? 'bg-late' : 'bg-brand'}`}>
        <p className="text-sm font-medium text-white/80">Ishga kelish</p>
        <p className="mt-1 text-[15px] leading-snug">{late ? `${diffLabel(toMin(now) - toMin(due))} kechikmoqda — darhol belgilang` : `${due} gacha kelganingizni belgilang`}</p>
        <button onClick={() => day.save((p) => ({ ...p, checkIn: now }))}
          className={`mt-4 flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white px-4 py-2.5 text-sm font-semibold active:scale-[0.98] ${late ? 'text-late' : 'text-brand'}`}>
          <LogIn className="size-4" /> Keldim
        </button>
      </div>
    )
  }
  const late = toMin(t) - toMin(due)
  return (
    <div className={`rounded-2xl border p-5 ${late > 0 ? 'border-late/30 bg-late-soft' : 'border-line bg-surface'}`}>
      <p className="text-sm text-muted">Ishga kelish</p>
      <div className="mt-1 flex items-baseline gap-2">
        <span className={`text-3xl font-semibold tabular-nums tracking-tight ${late > 0 ? 'text-late' : ''}`}>{t}</span>
        <span className={`text-sm font-medium ${late > 0 ? 'text-late' : 'text-ok'}`}>{late > 0 ? `${diffLabel(late)} kech` : 'O‘z vaqtida'}</span>
      </div>
      <p className="mt-2 text-[13px] text-muted">Belgilangan vaqt: {due}{streak > 0 && ` · Ketma-ket ${streak + (late > 0 ? 0 : 1)} kun o‘z vaqtida`}</p>
    </div>
  )
}

function ProgressCard({ done, total, late }: { done: number; total: number; late: number }) {
  const r = 34
  const c = 2 * Math.PI * r
  const pct = total ? done / total : 0
  return (
    <div className="flex items-center gap-5 rounded-2xl border border-line bg-surface p-5">
      <div className="relative size-20 shrink-0">
        <svg viewBox="0 0 80 80" className="size-20 -rotate-90">
          <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-brand-soft)" strokeWidth="8" />
          <circle cx="40" cy="40" r={r} fill="none" stroke={pct === 1 ? 'var(--color-ok)' : 'var(--color-brand)'} strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset .5s' }} />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold tabular-nums">{Math.round(pct * 100)}%</span>
      </div>
      <div className="min-w-0">
        <p className="text-xl font-semibold tabular-nums">{done}/{total} <span className="text-base font-medium text-muted">bajarildi</span></p>
        <p className="mt-1 text-[13px] text-muted">
          {done === total ? <span className="flex items-center gap-1 text-ok"><Check className="size-3.5" /> Barcha vazifalar bajarildi</span> : <>{total - done} ta qoldi{late > 0 && <span className="text-late"> · {late} kechikkan</span>}</>}
        </p>
      </div>
    </div>
  )
}
