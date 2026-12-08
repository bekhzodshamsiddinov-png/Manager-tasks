import React, { useState } from 'react'
import { Check, CalendarDays, Users, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../lib/store'
import { useDoc } from '../lib/api'
import { isMine } from '../lib/compute'
import { addDays, daysInMonth, MONTHS, parseDate, shortDate, som, uid, weekKey, weekStart, WEEKDAYS, monthKey } from '../lib/time'
import type { PeriodDoc, TaskDef, TaskEntry } from '../lib/types'
import { Guide } from '../components/TaskDrawer'
import { MoneyInput, input } from '../components/ui'

type Tab = 'haftalik' | 'oylik'

export function dueDateOf(t: TaskDef, today: string) {
  if (t.freq === 'haftalik') return addDays(weekStart(today), Math.max(0, Number(t.due) - 1))
  const dim = daysInMonth(today)
  return `${today.slice(0, 8)}${String(Math.min(Number(t.due) || dim, dim)).padStart(2, '0')}`
}
export function periodStatus(e: TaskEntry | undefined, due: string, today: string) {
  if (e?.done) return 'done'
  if (today > due) return 'late'
  return (e?.progress || 0) > 0 ? 'progress' : 'pending'
}

export default function Davriy() {
  const { cfg, today } = useStore()
  const [tab, setTab] = useState<Tab>('haftalik')
  const key = tab === 'haftalik' ? `period/${weekKey(today)}` : `period/${monthKey(today)}`
  const doc = useDoc<PeriodDoc>(key, { tasks: {} })
  const list = cfg.tasks.filter((t) => t.freq === tab && isMine(t)).sort((a, b) => Number(a.due) - Number(b.due))
  const [sel, setSel] = useState<string | null>(null)
  const selected = list.find((t) => t.id === sel) ?? list[0]
  const rows = list.map((t) => {
    const e = doc.data.tasks[t.id]
    const due = dueDateOf(t, today)
    return { t, e, due, status: periodStatus(e, due, today), progress: e?.done ? 100 : e?.progress || 0 }
  })
  const done = rows.filter((r) => r.status === 'done').length
  const late = rows.filter((r) => r.status === 'late').length
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.progress, 0) / rows.length) : 0
  const ws = weekStart(today)
  const label = tab === 'haftalik' ? `${shortDate(ws)} – ${shortDate(addDays(ws, 5))} haftasi` : `${MONTHS[parseDate(today).getUTCMonth()]}, ${today.slice(0, 4)}`
  const upd = (id: string, patch: TaskEntry) => doc.save((p) => ({ ...p, tasks: { ...p.tasks, [id]: { ...(p.tasks[id] || {}), ...patch } } }))

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{label}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">Haftalik va oylik vazifalar</h1>
        </div>
        <div className="flex rounded-lg border border-line bg-surface p-1 text-sm font-medium">
          {(['haftalik', 'oylik'] as Tab[]).map((k) => (
            <button key={k} onClick={() => { setTab(k); setSel(null) }} className={`whitespace-nowrap rounded-md px-4 py-1.5 ${tab === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{k === 'haftalik' ? 'Haftalik' : 'Oylik'}</button>
          ))}
        </div>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-2xl border border-line bg-surface px-6 py-4">
        <div className="min-w-48 flex-1">
          <div className="flex items-baseline justify-between text-sm"><span className="font-medium">Umumiy jarayon</span><span className="font-semibold tabular-nums">{avg}%</span></div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-soft"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${avg}%` }} /></div>
        </div>
        <p className="text-sm text-muted"><span className="font-semibold tabular-nums text-ink">{done}/{rows.length}</span> bajarildi</p>
        {late > 0 && <p className="text-sm font-medium text-late">{late} ta muddati o‘tgan</p>}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <ul className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface">
          {rows.map(({ t, e, due, status, progress }, i) => (
            <li key={t.id} className={i > 0 ? 'border-t border-line' : ''}>
              <button onClick={() => setSel(t.id)} className={`flex w-full items-center gap-4 px-5 py-4 text-left transition-colors ${selected?.id === t.id ? 'bg-brand-soft/60' : 'hover:bg-canvas/70'}`}>
                <ProgressMark status={status} progress={progress} />
                <div className="min-w-0 flex-1">
                  <p className={`text-[15px] font-medium leading-snug ${status === 'done' ? 'text-muted' : ''}`}>{t.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted">{e?.note || t.hint || 'Hali boshlanmagan'}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`whitespace-nowrap text-xs font-medium ${status === 'late' ? 'text-late' : status === 'done' ? 'text-ok' : 'text-muted'}`}>{status === 'late' ? 'Muddati o‘tdi' : status === 'done' ? 'Bajarildi' : `${progress}%`}</p>
                  <p className="mt-0.5 whitespace-nowrap text-xs tabular-nums text-subtle">{tab === 'haftalik' ? WEEKDAYS[parseDate(due).getUTCDay()] : shortDate(due)}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>

        {selected && (
          <aside className="rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-8 lg:self-start">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted"><CalendarDays className="size-3.5" /> Muddat: {shortDate(dueDateOf(selected, today))}</p>
            <h2 className="mt-2 text-lg font-semibold leading-snug">{selected.title}</h2>
            {selected.hint && <p className="mt-1 text-sm text-muted">{selected.hint}</p>}
            <div className="mt-5"><Guide text={selected.guide} /></div>
            <Detail key={selected.id + key} task={selected} entry={doc.data.tasks[selected.id] || {}} onChange={(p) => upd(selected.id, p)} />
          </aside>
        )}
      </div>
    </div>
  )
}

function ProgressMark({ status, progress }: { status: string; progress: number }) {
  if (status === 'done') return <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ok text-white"><Check className="size-4" strokeWidth={3} /></span>
  const r = 15, c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 36 36" className="size-9 shrink-0 -rotate-90">
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--color-line)" strokeWidth="3.5" />
      <circle cx="18" cy="18" r={r} fill="none" stroke={status === 'late' ? 'var(--color-late)' : 'var(--color-brand)'} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - progress / 100)} />
    </svg>
  )
}

function Detail({ task, entry, onChange }: { task: TaskDef; entry: TaskEntry; onChange: (p: TaskEntry) => void }) {
  const data = entry.data || {}
  const setData = (p: Record<string, any>) => onChange({ data: { ...data, ...p }, progress: Math.max(entry.progress || 0, 10) })
  return (
    <div className="space-y-5">
      {task.form === 'meeting' && <Meeting data={data} set={setData} />}
      {task.form === 'finance' && <Finance data={data} set={setData} />}
      <div>
        <div className="flex items-baseline justify-between text-sm"><span className="text-muted">Jarayon</span><span className="font-semibold tabular-nums">{entry.done ? 100 : entry.progress || 0}%</span></div>
        <input type="range" min={0} max={100} step={10} value={entry.done ? 100 : entry.progress || 0} onChange={(e) => onChange({ progress: Number(e.target.value), done: Number(e.target.value) === 100 })} className="mt-2 w-full accent-[var(--color-brand)]" />
      </div>
      <label className="block">
        <span className="text-sm font-medium">Natija va izoh</span>
        <textarea rows={4} value={entry.note || ''} onChange={(e) => onChange({ note: e.target.value })} placeholder="Nima qilindi, qanday natija…" className={`${input} mt-1.5 resize-none`} />
      </label>
      <button onClick={() => onChange({ done: !entry.done, progress: entry.done ? entry.progress : 100 })}
        className={`flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold ${entry.done ? 'bg-ok-soft text-ok' : 'bg-brand text-white hover:bg-brand-strong'}`}>
        <Check className="size-4" />{entry.done ? 'Bajarildi · bekor qilish' : 'Bajarildi deb belgilash'}
      </button>
    </div>
  )
}

function Meeting({ data, set }: { data: any; set: (p: any) => void }) {
  const { cfg } = useStore()
  const att: string[] = data.attendees || []
  const dec: { id: string; text: string; who: string; due: string }[] = data.decisions || []
  return (
    <div className="space-y-5">
      <label className="block">
        <span className="text-sm font-semibold">Kun tartibi</span>
        <textarea rows={3} value={data.agenda || ''} onChange={(e) => set({ agenda: e.target.value })} placeholder={'1. O‘tgan hafta natijalari\n2. Muammolar\n3. Keyingi hafta rejasi'} className={`${input} mt-1.5 resize-y`} />
      </label>
      <div>
        <p className="flex items-center gap-1.5 text-sm font-semibold"><Users className="size-4 text-muted" /> Qatnashchilar · {att.length}</p>
        {cfg.staff.length === 0 && <p className="mt-1 text-xs text-muted">Xodimlar "Sozlamalar"da kiritiladi.</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {cfg.staff.map((s) => {
            const on = att.includes(s.id)
            return <button key={s.id} onClick={() => set({ attendees: on ? att.filter((x) => x !== s.id) : [...att, s.id] })} className={`rounded-md px-2 py-1 text-xs ${on ? 'bg-brand text-white' : 'bg-canvas text-muted'}`}>{s.name}</button>
          })}
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold">Qarorlar</p>
        <ul className="mt-2 space-y-2">
          {dec.map((d) => (
            <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-lg border border-line p-2">
              <input className={`${input} col-span-2`} value={d.text} placeholder="Qaror" onChange={(e) => set({ decisions: dec.map((x) => (x.id === d.id ? { ...x, text: e.target.value } : x)) })} />
              <select className={input} value={d.who} onChange={(e) => set({ decisions: dec.map((x) => (x.id === d.id ? { ...x, who: e.target.value } : x)) })}>
                <option value="">Mas’ul</option>{cfg.staff.map((s) => <option key={s.id}>{s.name}</option>)}
              </select>
              <button aria-label="O‘chirish" onClick={() => set({ decisions: dec.filter((x) => x.id !== d.id) })} className="px-2 text-subtle hover:text-late"><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
        <button onClick={() => set({ decisions: [...dec, { id: uid(), text: '', who: '', due: '' }] })} className="mt-2 flex items-center gap-1 text-sm font-medium text-brand"><Plus className="size-4" /> Qaror qo‘shish</button>
      </div>
    </div>
  )
}

function Finance({ data, set }: { data: any; set: (p: any) => void }) {
  const profit = (data.revenue || 0) - (data.expenses || 0)
  return (
    <div className="space-y-3">
      {[{ k: 'revenue', l: 'Oylik tushum' }, { k: 'debt', l: 'Umumiy qarzdorlik' }, { k: 'expenses', l: 'Xarajatlar' }].map((f) => (
        <label key={f.k} className="block"><span className="text-sm font-medium">{f.l}</span><div className="mt-1.5 flex"><MoneyInput value={data[f.k] || 0} onChange={(n) => set({ [f.k]: n })} /></div></label>
      ))}
      <div className="flex items-baseline justify-between rounded-xl bg-canvas px-4 py-3">
        <span className="text-sm font-medium">Sof foyda</span>
        <span className={`text-lg font-semibold tabular-nums ${profit < 0 ? 'text-late' : ''}`}>{som(profit)}</span>
      </div>
    </div>
  )
}
