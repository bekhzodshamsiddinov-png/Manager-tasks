import React, { useMemo, useState } from 'react'
import { AlertCircle, ClipboardList, Plus, Trash2, Check } from 'lucide-react'
import { useStore } from '../lib/store'
import { useDoc } from '../lib/api'
import { useDays } from '../lib/useDays'
import { dailyView, dayScore, isMine, summarize } from '../lib/compute'
import { addDays, dayLabel, daysInMonth, MONTHS, parseDate, shortDate, som, toMin, uid, weekday, WEEKDAYS, WD_SHORT, weekKey, monthKey } from '../lib/time'
import type { Comment, DayDoc, PeriodDoc } from '../lib/types'
import { CommentBox, CommentThread } from './Hisobot'
import { dueDateOf, periodStatus } from './Davriy'
import { input } from '../components/ui'

export default function Panel() {
  const { cfg, day, today, now, debtors, adhoc } = useStore()
  const months = useMemo(() => Array.from(new Set([today.slice(0, 7), addDays(today, -13).slice(0, 7)])), [today])
  const { days } = useDays(months, day.data.report ? 1 : 0)
  const allDays: Record<string, DayDoc> = { ...days, [today]: day.data }

  const views = dailyView(cfg, day.data, today, today, now, debtors.data)
  const done = views.filter((v) => v.status === 'done').length
  const pct = views.length ? Math.round((done / views.length) * 100) : 0
  const lateViews = views.filter((v) => v.status === 'late')
  const checkinDue = cfg.tasks.find((t) => t.form === 'checkin')?.due || '08:45'

  const week = useDoc<PeriodDoc>(`period/${weekKey(today)}`, { tasks: {} })
  const month = useDoc<PeriodDoc>(`period/${monthKey(today)}`, { tasks: {} })
  const periodLate = cfg.tasks.filter((t) => t.freq !== 'kunlik' && isMine(t)).filter((t) => periodStatus((t.freq === 'haftalik' ? week : month).data.tasks[t.id], dueDateOf(t, today), today) === 'late')
  const adhocLate = adhoc.data.filter((a) => !a.done && a.due < today)

  const pay = cfg.tasks.find((t) => t.form === 'payments')
  const p = (pay && day.data.tasks[pay.id]?.data) || {}
  const payments = (p.cash || 0) + (p.card || 0) + (p.transfer || 0)
  const debt = debtors.data.reduce((s, d) => s + d.amount, 0)

  const workdays = useMemo(() => {
    const out: string[] = []
    for (let i = 0; out.length < 14 && i < 30; i++) { const d = addDays(today, -i); if (weekday(d) !== 0) out.push(d) }
    return out
  }, [today])
  const [selected, setSelected] = useState(today)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{dayLabel(today)}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">Boshqaruv paneli</h1>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-sm">
          <span className="flex size-7 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white">M</span>
          <span className="font-medium">Menejer</span>
          {day.data.checkIn ? (
            <span className={`flex items-center gap-1 ${toMin(day.data.checkIn) > toMin(checkinDue) ? 'text-late' : 'text-ok'}`}><span className="size-1.5 rounded-full bg-current" /> {day.data.checkIn} da keldi</span>
          ) : <span className="flex items-center gap-1 text-late"><span className="size-1.5 rounded-full bg-late" /> hali kelmagan</span>}
        </div>
      </header>

      <section className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-muted">Bugungi bajarilish</p>
              <p className="mt-1 text-5xl font-semibold tabular-nums tracking-tight">{pct}%</p>
              <p className="mt-1 text-sm text-muted">{done}/{views.length} kunlik vazifa · soat {now} holatiga</p>
            </div>
          </div>
          <div className="mt-5 flex h-2 gap-1">
            {views.map((v) => <span key={v.id} title={v.title} className={`flex-1 rounded-full ${v.status === 'done' ? 'bg-brand' : v.status === 'late' ? 'bg-late' : 'bg-brand-soft'}`} />)}
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <h2 className="text-sm font-semibold">E’tibor talab qiladi</h2>
            {lateViews.length + periodLate.length + adhocLate.length === 0 && <p className="mt-3 text-sm text-ok">Hozircha kechikkan vazifa yo‘q.</p>}
            <ul className="mt-3 divide-y divide-line">
              {lateViews.map((v) => <Att key={v.id} title={v.title} detail={`Muddat ${v.due} edi${v.meta ? ' · ' + v.meta : ''}`} tag="Kechikdi" />)}
              {periodLate.map((t) => <Att key={t.id} title={t.title} detail={`${t.freq === 'haftalik' ? 'Haftalik' : 'Oylik'} vazifa · muddat ${shortDate(dueDateOf(t, today))} edi`} tag="Kechikdi" />)}
              {adhocLate.map((a) => <Att key={a.id} title={a.title} detail={`Sizning topshirig‘ingiz · muddat ${shortDate(a.due)} edi`} tag="Topshiriq" />)}
            </ul>
          </div>
        </div>
        <div className="grid content-start gap-4 sm:grid-cols-3 lg:grid-cols-1">
          <Metric label="Kechikishlar" value={String(lateViews.length + periodLate.length + adhocLate.length)} sub={`${lateViews.length} kunlik · ${periodLate.length} davriy · ${adhocLate.length} topshiriq`} late />
          <Metric label="Bugungi to‘lovlar" value={som(payments)} sub={p.count ? `${p.count} ta to‘lov` : 'Naqd, karta va o‘tkazma'} />
          <Metric label="Umumiy qarzdorlik" value={som(debt)} sub={`${debtors.data.length} o‘quvchi · ${debtors.data.filter((d) => d.called).length} tasiga qo‘ng‘iroq`} />
        </div>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <WeeklyChart allDays={allDays} />
        <Calendar allDays={allDays} />
      </section>

      <section className="mt-4"><AdhocManager /></section>

      <section className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-line bg-surface">
          <div className="flex items-center justify-between px-6 pb-3 pt-5">
            <h2 className="text-base font-semibold">Kunlik hisobotlar</h2>
            <span className="text-xs text-muted">Oxirgi 14 ish kuni</span>
          </div>
          <ul>
            {workdays.map((d) => {
              const doc = allDays[d]
              const sc = dayScore(cfg, doc)
              const st = !doc?.report ? (d === today ? 'pending' : 'missing') : 'submitted'
              return (
                <li key={d}>
                  <button onClick={() => setSelected(d)} className={`flex w-full items-center gap-4 border-t border-line px-6 py-3.5 text-left transition-colors ${selected === d ? 'bg-brand-soft/60' : 'hover:bg-canvas/70'}`}>
                    <div className="w-28 shrink-0"><p className="text-sm font-medium">{shortDate(d)}</p><p className="text-xs text-muted">{WEEKDAYS[weekday(d)]}</p></div>
                    <span className="w-16 text-sm tabular-nums text-muted">{sc.done}/{sc.total}</span>
                    <span className="hidden min-w-0 flex-1 truncate text-sm text-muted md:block">{doc?.report?.comment || ''}</span>
                    <span className="ml-auto"><ReportStatus status={st} time={doc?.report?.submittedAt} /></span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <ReportDetail date={selected} doc={allDays[selected]} />
      </section>
    </div>
  )
}

function Att({ title, detail, tag }: { title: string; detail: string; tag: string }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-late" />
      <div className="min-w-0 flex-1"><p className="text-sm font-medium">{title}</p><p className="text-xs text-muted">{detail}</p></div>
      <span className="shrink-0 whitespace-nowrap rounded-md bg-late-soft px-2 py-0.5 text-xs font-medium text-late">{tag}</span>
    </li>
  )
}

function Metric({ label, value, sub, late }: { label: string; value: string; sub: string; late?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tabular-nums tracking-tight ${late && value !== '0' ? 'text-late' : ''}`}>{value}</p>
      <p className="mt-1 text-xs text-muted">{sub}</p>
    </div>
  )
}

function ReportStatus({ status, time }: { status: string; time?: string }) {
  const s = { submitted: { l: 'Topshirildi', c: 'bg-ok-soft text-ok' }, pending: { l: 'Kutilmoqda', c: 'bg-brand-soft text-brand' }, missing: { l: 'Topshirilmagan', c: 'bg-late-soft text-late' } }[status]!
  return (
    <span className="flex flex-col items-end">
      <span className={`whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${s.c}`}>{s.l}</span>
      {time && <span className="mt-0.5 text-[11px] tabular-nums text-subtle">{time}</span>}
    </span>
  )
}

function WeeklyChart({ allDays }: { allDays: Record<string, DayDoc> }) {
  const { cfg, today } = useStore()
  const mon = addDays(today, weekday(today) === 0 ? -6 : 1 - weekday(today))
  const cols = [0, 1, 2, 3, 4, 5].map((i) => {
    const cur = addDays(mon, i), prev = addDays(cur, -7)
    const sc = (d: string) => { const s = dayScore(cfg, allDays[d]); return s.total ? Math.round((s.done / s.total) * 100) : 0 }
    return { d: WD_SHORT[(i + 1) % 7], cur: cur <= today ? sc(cur) : null, prev: sc(prev) }
  })
  const prevAvg = Math.round(cols.reduce((s, c) => s + c.prev, 0) / 6)
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div><h2 className="text-base font-semibold">Haftalik bajarilish</h2><p className="mt-0.5 text-sm text-muted">O‘tgan hafta o‘rtacha: {prevAvg}%</p></div>
        <div className="flex items-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-brand" /> Shu hafta</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-brand-line" /> O‘tgan hafta</span>
        </div>
      </div>
      <div className="mt-8 flex h-44 items-end gap-3 sm:gap-5">
        {cols.map((w) => (
          <div key={w.d} className="flex h-full flex-1 flex-col items-center gap-2">
            <div className="flex w-full flex-1 items-end justify-center gap-1">
              <div className="w-1/3 max-w-5 rounded-t bg-brand-line" style={{ height: `${Math.max(w.prev, 2)}%` }} title={`${w.prev}%`} />
              {w.cur !== null ? (
                <div className="relative w-1/3 max-w-5 rounded-t bg-brand" style={{ height: `${Math.max(w.cur, 2)}%` }}>
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[11px] font-medium tabular-nums">{w.cur}%</span>
                </div>
              ) : <div className="w-1/3 max-w-5 rounded-t border border-dashed border-line" style={{ height: '8%' }} />}
            </div>
            <span className="text-xs text-muted">{w.d}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Calendar({ allDays }: { allDays: Record<string, DayDoc> }) {
  const { cfg, today } = useStore()
  const first = `${today.slice(0, 8)}01`
  const lead = (weekday(first) + 6) % 7
  const n = daysInMonth(today)
  let streak = 0
  for (let i = 0; i < 60; i++) {
    const d = addDays(today, -i)
    if (weekday(d) === 0) continue
    const s = dayScore(cfg, allDays[d])
    if (s.total && s.done === s.total) streak++
    else if (i > 0) break
  }
  const cls = (d: string) => {
    if (d === today) return 'border-2 border-brand text-brand font-semibold'
    if (d > today) return 'bg-canvas/60 text-subtle'
    if (weekday(d) === 0) return 'bg-canvas text-subtle'
    const s = dayScore(cfg, allDays[d])
    if (!allDays[d] || s.done === 0) return 'bg-late text-white'
    return s.done === s.total ? 'bg-brand text-white' : 'bg-brand-line text-brand-strong'
  }
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-base font-semibold capitalize">{MONTHS[parseDate(today).getUTCMonth()]}, {today.slice(0, 4)}</h2>
        <span className="text-sm text-muted">Ketma-ket <span className="font-semibold text-ink">{streak}</span> kun to‘liq</span>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[11px] text-subtle">
        {['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((d) => <span key={d}>{d}</span>)}
        {Array.from({ length: lead }).map((_, i) => <span key={'l' + i} />)}
        {Array.from({ length: n }).map((_, i) => {
          const d = `${today.slice(0, 8)}${String(i + 1).padStart(2, '0')}`
          return <span key={d} className={`flex aspect-square items-center justify-center rounded-md text-xs tabular-nums ${cls(d)}`}>{i + 1}</span>
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand" /> Hammasi bajarildi</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-brand-line" /> Qisman</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-late" /> Bajarilmadi</span>
      </div>
    </div>
  )
}

function ReportDetail({ date, doc }: { date: string; doc?: DayDoc }) {
  const { cfg, today, now, debtors } = useStore()
  const comments = useDoc<Comment[]>(`comments/${date}`, [])
  const d: DayDoc = doc || { tasks: {} }
  const views = dailyView(cfg, d, date, today, date === today ? now : '23:59', debtors.data)
  const done = views.filter((v) => v.status === 'done').length
  return (
    <div className="flex flex-col rounded-2xl border border-line bg-surface p-6">
      <p className="text-sm text-muted">{WEEKDAYS[weekday(date)]}</p>
      <h2 className="text-base font-semibold">{shortDate(date)} hisoboti</h2>
      <p className="mt-1 text-sm text-muted">{done}/{views.length} bajarildi · Kelish: {d.checkIn || '—'}{d.report && ` · Topshirildi ${d.report.submittedAt}`}</p>
      <ul className="mt-4 space-y-2">
        {views.map((v) => (
          <li key={v.id} className="flex items-start gap-2 text-sm">
            <span className={`mt-1.5 size-2 shrink-0 rounded-full ${v.status === 'done' ? 'bg-ok' : 'bg-late'}`} />
            <div className="min-w-0">
              <p className="font-medium leading-snug">{v.title}</p>
              {(v.meta || v.entry.note) && <p className="text-xs text-muted">{[v.meta, v.entry.note].filter(Boolean).join(' · ')}</p>}
              {d.report?.reasons?.[v.id] && <p className="text-xs text-warn">Sabab: {d.report.reasons[v.id]}</p>}
            </div>
          </li>
        ))}
      </ul>
      {d.report?.comment && <p className="mt-4 whitespace-pre-line rounded-lg bg-canvas px-3 py-2.5 text-sm text-muted">“{d.report.comment}”</p>}
      <div className="mt-5 flex-1 border-t border-line pt-4">
        <h3 className="text-sm font-semibold">Izohlar</h3>
        <CommentThread comments={comments.data} />
      </div>
      <CommentBox placeholder="Menejerga izoh yoki topshiriq yozing…" onSend={(text) => comments.save((c) => [...c, { role: 'director', text, at: `${shortDate(today)}, ${now}` }])} />
    </div>
  )
}

function AdhocManager() {
  const { adhoc, today } = useStore()
  const [f, setF] = useState({ title: '', due: today, note: '' })
  const list = [...adhoc.data].sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due))
  const add = () => {
    if (!f.title.trim()) return
    adhoc.save((p) => [...p, { id: uid(), title: f.title.trim(), due: f.due || today, note: f.note.trim(), done: false, createdAt: today }])
    setF({ title: '', due: today, note: '' })
  }
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold"><ClipboardList className="size-4 text-brand" /> Menejerga topshiriqlar</h2>
        <span className="text-xs text-muted">Bir martalik ishlar — menejerning "Bugun" sahifasida chiqadi</span>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_160px_auto]">
        <input className={input} placeholder="Masalan: Yangi o‘qituvchi uchun e’lon tayyorlash" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <input type="date" className={input} value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} />
        <button onClick={add} className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong"><Plus className="size-4" /> Berish</button>
        <input className={`${input} sm:col-span-3`} placeholder="Qo‘shimcha izoh (ixtiyoriy)" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
      </div>
      {list.length > 0 && (
        <ul className="mt-4 divide-y divide-line">
          {list.map((a) => (
            <li key={a.id} className="flex items-center gap-3 py-2.5">
              <span className={`flex size-5 shrink-0 items-center justify-center rounded-full ${a.done ? 'bg-ok text-white' : a.due < today ? 'border-2 border-late' : 'border-2 border-line'}`}>{a.done && <Check className="size-3" strokeWidth={3} />}</span>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-medium ${a.done ? 'text-muted line-through' : ''}`}>{a.title}</p>
                {a.note && <p className="text-xs text-muted">{a.note}</p>}
              </div>
              <span className={`shrink-0 text-xs tabular-nums ${!a.done && a.due < today ? 'text-late' : 'text-muted'}`}>{a.done ? 'Bajarildi' : shortDate(a.due)}</span>
              <button aria-label="O‘chirish" onClick={() => adhoc.save((p) => p.filter((x) => x.id !== a.id))} className="rounded-md p-1.5 text-subtle hover:text-late"><Trash2 className="size-3.5" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
