import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Clock, Plus, Check, Link2, Phone, Trash2, LogIn, Lightbulb, ChevronDown } from 'lucide-react'
import { useStore, useTaskUpdater } from '../lib/store'
import type { DailyView } from '../lib/compute'
import { lessonsFor } from '../lib/compute'
import { diffLabel, som, toMin, uid } from '../lib/time'
import { Empty, MoneyInput, SectionTitle, input } from './ui'

const EASE = [0.23, 1, 0.32, 1] as const

export function Drawer({ title, onClose, children, footer }: { title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <motion.div className="absolute inset-0 bg-ink/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} />
      <motion.aside role="dialog" aria-label={title} className="relative flex h-full w-full max-w-xl flex-col bg-surface shadow-2xl"
        initial={{ x: 32, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 32, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
        {children}
        {footer}
      </motion.aside>
    </div>
  )
}

export function Guide({ text }: { text?: string }) {
  const [open, setOpen] = useState(false)
  if (!text) return null
  return (
    <div className="mb-6 rounded-xl border border-brand-line bg-brand-soft/60">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium text-brand">
        <Lightbulb className="size-4" /> <span className="flex-1">Qanday bajariladi?</span>
        <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <p className="whitespace-pre-line px-4 pb-4 text-sm leading-relaxed text-ink/80">{text}</p>}
    </div>
  )
}

export function TaskDrawer({ task, onClose, history }: { task: DailyView; onClose: () => void; history: { date: string; time?: string }[] }) {
  const upd = useTaskUpdater()
  const { day } = useStore()
  const done = task.status === 'done'
  const isCheckin = task.form === 'checkin'
  return (
    <Drawer title={task.title} onClose={onClose}
      footer={
        <div className="flex gap-3 border-t border-line px-6 py-4">
          <button onClick={onClose} className="whitespace-nowrap rounded-lg border border-line px-4 py-2.5 text-sm font-medium hover:bg-canvas">Yopish</button>
          {!isCheckin && (
            <button onClick={() => { upd(task.id, { done: !done, doneAt: !done ? new Date().toISOString() : undefined }); if (!done) onClose() }}
              className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${done ? 'bg-ok-soft text-ok' : 'bg-brand text-white hover:bg-brand-strong'}`}>
              <Check className="size-4" />{done ? 'Bajarildi · bekor qilish' : 'Bajarildi deb belgilash'}
            </button>
          )}
        </div>
      }>
      <div className="flex items-start gap-4 border-b border-line px-6 py-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
            <span className="flex items-center gap-1 tabular-nums"><Clock className="size-3" /> {task.due} gacha</span>
            {task.status === 'late' && <span className="rounded bg-late-soft px-1.5 py-0.5 text-late">Kechikmoqda</span>}
            {done && <span className="rounded bg-ok-soft px-1.5 py-0.5 text-ok">Bajarildi</span>}
            {task.owner === 'transfer' && <span className="rounded bg-warn-soft px-1.5 py-0.5 text-warn">Direktordan topshirilmoqda</span>}
          </div>
          <h2 className="mt-1.5 text-lg font-semibold leading-snug">{task.title}</h2>
          <p className="mt-1 text-sm text-muted">{task.hint}</p>
        </div>
        <button onClick={onClose} aria-label="Yopish" className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink"><X className="size-5" /></button>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <Guide text={task.guide} />
        <TaskForm task={task} history={history} />
        <label className="mt-8 block border-t border-line pt-6">
          <span className="text-sm font-medium">Izoh</span>
          <textarea rows={3} value={task.entry.note || ''} onChange={(e) => upd(task.id, { note: e.target.value })}
            placeholder="Qo‘shimcha ma’lumot yoki muammo bo‘lsa yozing…" className={`${input} mt-1.5 resize-none`} />
        </label>
        {isCheckin && day.data.checkIn && (
          <button onClick={() => day.save((p) => ({ ...p, checkIn: undefined }))} className="mt-3 text-xs text-muted underline">Kelish belgisini bekor qilish</button>
        )}
      </div>
    </Drawer>
  )
}

function TaskForm({ task, history }: { task: DailyView; history: { date: string; time?: string }[] }) {
  switch (task.form) {
    case 'checkin': return <CheckInForm due={task.due} history={history} />
    case 'problems': return <ProblemLog task={task} />
    case 'assign': return <Assignments task={task} />
    case 'staffReport': return <StaffReport task={task} />
    case 'lessons': return <Lessons task={task} />
    case 'payments': return <Payments task={task} />
    case 'attendance': return <Attendance task={task} />
    case 'debtors': return <Debtors />
    case 'social': return <Social task={task} />
    default: return null
  }
}

export function CheckInForm({ due, history }: { due: string; history: { date: string; time?: string }[] }) {
  const { day, now } = useStore()
  const t = day.data.checkIn
  const late = t ? toMin(t) - toMin(due) : 0
  return (
    <div>
      {t ? (
        <div className={`rounded-xl p-5 ${late > 0 ? 'bg-late-soft' : 'bg-canvas'}`}>
          <p className="text-sm text-muted">Bugun kelgan vaqt</p>
          <p className={`mt-1 text-4xl font-semibold tabular-nums tracking-tight ${late > 0 ? 'text-late' : ''}`}>{t}</p>
          <p className={`mt-1 text-sm font-medium ${late > 0 ? 'text-late' : 'text-ok'}`}>{late > 0 ? `${diffLabel(late)} kech` : 'O‘z vaqtida'}</p>
        </div>
      ) : (
        <button onClick={() => day.save((p) => ({ ...p, checkIn: now }))}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-4 text-base font-semibold text-white hover:bg-brand-strong">
          <LogIn className="size-5" /> Keldim · {now}
        </button>
      )}
      {history.length > 0 && (
        <div className="mt-6">
          <SectionTitle>Oxirgi kunlar</SectionTitle>
          <ul className="divide-y divide-line">
            {history.map((h) => {
              const l = h.time && toMin(h.time) > toMin(due)
              return (
                <li key={h.date} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted">{h.date}</span>
                  <span className={`font-medium tabular-nums ${!h.time || l ? 'text-late' : ''}`}>{h.time ? `${h.time}${l ? ' · kech' : ''}` : 'belgilanmagan'}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

function useData(task: DailyView) {
  const upd = useTaskUpdater()
  const data = task.entry.data || {}
  return [data, (patch: Record<string, any>) => upd(task.id, { data: { ...data, ...patch } })] as const
}

function ProblemLog({ task }: { task: DailyView }) {
  const { cfg } = useStore()
  const [data, set] = useData(task)
  const rows: { id: string; room: string; issue: string; who: string; resolved: boolean }[] = data.rows || []
  const [f, setF] = useState({ room: '', issue: '', who: '' })
  const add = () => {
    if (!f.issue.trim()) return
    set({ rows: [...rows, { id: uid(), ...f, resolved: false }] })
    setF({ room: '', issue: '', who: '' })
  }
  return (
    <div>
      <SectionTitle right={rows.length ? `${rows.filter((r) => r.resolved).length}/${rows.length} hal qilindi` : undefined}>Aniqlangan muammolar</SectionTitle>
      {rows.length === 0 && <Empty>Muammo yo‘q bo‘lsa, shunchaki "Bajarildi" deb belgilang.</Empty>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-xl border border-line p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                {r.room && <p className="text-xs font-medium text-muted">{r.room}</p>}
                <p className="mt-0.5 text-sm font-medium">{r.issue}</p>
                {r.who && <p className="mt-1 text-xs text-muted">Mas’ul: {r.who}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button onClick={() => set({ rows: rows.map((x) => (x.id === r.id ? { ...x, resolved: !x.resolved } : x)) })}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${r.resolved ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'}`}>
                  {r.resolved ? 'Hal qilindi' : 'Hal qilinmagan'}
                </button>
                <button aria-label="O‘chirish" onClick={() => set({ rows: rows.filter((x) => x.id !== r.id) })} className="rounded-md p-1.5 text-subtle hover:text-late"><Trash2 className="size-3.5" /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 grid gap-2 rounded-xl bg-canvas p-4 sm:grid-cols-2">
        <input className={input} placeholder="Xona (masalan: 202-xona)" value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} />
        <select className={input} value={f.who} onChange={(e) => setF({ ...f, who: e.target.value })}>
          <option value="">Mas’ul xodim</option>
          {cfg.staff.map((s) => <option key={s.id}>{s.name}</option>)}
        </select>
        <input className={`${input} sm:col-span-2`} placeholder="Muammo tavsifi" value={f.issue} onChange={(e) => setF({ ...f, issue: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button onClick={add} className="flex items-center justify-center gap-1.5 rounded-lg bg-surface px-3 py-2 text-sm font-medium text-brand sm:col-span-2"><Plus className="size-4" /> Muammo qo‘shish</button>
      </div>
    </div>
  )
}

function NoStaff() {
  return <Empty>Xodimlar ro‘yxati bo‘sh. Direktor "Sozlamalar → Xodimlar" bo‘limida qo‘shadi.</Empty>
}

function Assignments({ task }: { task: DailyView }) {
  const { cfg } = useStore()
  const [data, set] = useData(task)
  const a: Record<string, string> = data.assign || {}
  if (!cfg.staff.length) return <NoStaff />
  return (
    <div>
      <SectionTitle right={`${cfg.staff.length} xodim`}>Bugungi ish taqsimoti</SectionTitle>
      <ul className="space-y-3">
        {cfg.staff.map((s) => (
          <li key={s.id}>
            <div className="mb-1 flex items-baseline justify-between"><span className="text-sm font-medium">{s.name}</span><span className="text-xs text-muted">{s.role}</span></div>
            <textarea rows={1} className={`${input} resize-y`} placeholder="Bugungi vazifasi…" value={a[s.id] || ''} onChange={(e) => set({ assign: { ...a, [s.id]: e.target.value } })} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function StaffReport({ task }: { task: DailyView }) {
  const { cfg, day } = useStore()
  const [data, set] = useData(task)
  const assignTask = cfg.tasks.find((t) => t.form === 'assign')
  const a: Record<string, string> = (assignTask && day.data.tasks[assignTask.id]?.data?.assign) || {}
  const r: Record<string, string> = data.result || {}
  const list = cfg.staff.filter((s) => a[s.id]?.trim())
  if (!cfg.staff.length) return <NoStaff />
  if (!list.length) return <Empty>Avval "Xodimlarga kunlik ish taqsimoti" vazifasida ish taqsimotini kiriting.</Empty>
  return (
    <div>
      <SectionTitle right={`${Object.keys(r).filter((k) => a[k]).length}/${list.length} qabul qilindi`}>Xodimlar hisoboti</SectionTitle>
      <ul className="divide-y divide-line">
        {list.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="min-w-0 flex-1"><p className="text-sm font-medium">{s.name}</p><p className="text-xs text-muted">{a[s.id]}</p></div>
            <div className="flex rounded-lg bg-canvas p-0.5 text-xs font-medium">
              {[{ k: 'done', l: 'Bajarildi', on: 'bg-ok text-white' }, { k: 'not', l: 'Bajarilmadi', on: 'bg-late text-white' }].map((o) => (
                <button key={o.k} onClick={() => set({ result: { ...r, [s.id]: o.k } })} className={`whitespace-nowrap rounded-md px-2.5 py-1.5 ${r[s.id] === o.k ? o.on : 'text-muted'}`}>{o.l}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

const LESSON_STATUS: Record<string, { label: string; cls: string }> = {
  ontime: { label: 'O‘z vaqtida', cls: 'bg-ok text-white' },
  late: { label: 'Kechikdi', cls: 'bg-late text-white' },
  cancelled: { label: 'Bekor', cls: 'bg-ink text-white' },
}

function Lessons({ task }: { task: DailyView }) {
  const { cfg, today } = useStore()
  const [data, set] = useData(task)
  const st: Record<string, string> = data.status || {}
  const list = lessonsFor(cfg, today)
  if (!cfg.lessons.length) return <Empty>Dars jadvali kiritilmagan. Direktor "Sozlamalar → Dars jadvali" bo‘limida qo‘shadi.</Empty>
  if (!list.length) return <Empty>Bugun jadvalda dars yo‘q.</Empty>
  return (
    <div>
      <SectionTitle right={`${list.length} dars`}>Bugungi dars jadvali</SectionTitle>
      <ul className="divide-y divide-line">
        {list.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center gap-3 py-3">
            <span className="w-12 shrink-0 text-sm font-semibold tabular-nums">{l.time}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{l.group}</p>
              <p className="truncate text-xs text-muted">{l.teacher}{l.room && ` · ${l.room}`}</p>
            </div>
            <div className="flex rounded-lg bg-canvas p-0.5 text-xs font-medium">
              {Object.entries(LESSON_STATUS).map(([k, v]) => (
                <button key={k} onClick={() => set({ status: { ...st, [l.id]: st[l.id] === k ? '' : k } })} className={`whitespace-nowrap rounded-md px-2 py-1.5 ${st[l.id] === k ? v.cls : 'text-muted'}`}>{v.label}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Payments({ task }: { task: DailyView }) {
  const [data, set] = useData(task)
  const total = (data.cash || 0) + (data.card || 0) + (data.transfer || 0)
  const fields = [{ k: 'cash', l: 'Naqd pul' }, { k: 'card', l: 'Plastik karta' }, { k: 'transfer', l: 'Bank o‘tkazmasi' }]
  return (
    <div>
      <SectionTitle>Bugungi to‘lovlar</SectionTitle>
      <div className="space-y-3">
        {fields.map((f) => (
          <label key={f.k} className="flex items-center gap-4">
            <span className="w-32 shrink-0 text-sm text-muted">{f.l}</span>
            <MoneyInput value={data[f.k] || 0} onChange={(n) => set({ [f.k]: n })} />
          </label>
        ))}
        <label className="flex items-center gap-4">
          <span className="w-32 shrink-0 text-sm text-muted">To‘lovlar soni</span>
          <input inputMode="numeric" className={`${input} text-right`} value={data.count || ''} onChange={(e) => set({ count: Number(e.target.value.replace(/\D/g, '')) || 0 })} />
        </label>
      </div>
      <div className="mt-5 flex items-baseline justify-between rounded-xl bg-canvas px-4 py-4">
        <span className="text-sm font-medium">Jami tushum</span>
        <span className="text-xl font-semibold tabular-nums">{som(total)}</span>
      </div>
    </div>
  )
}

function Attendance({ task }: { task: DailyView }) {
  const { cfg, today } = useStore()
  const [data, set] = useData(task)
  const g: Record<string, { present: number; total: number; absent: string }> = data.groups || {}
  const groups = Array.from(new Set(lessonsFor(cfg, today).map((l) => l.group)))
  if (!groups.length) return <Empty>Bugun jadvalda guruh yo‘q. Dars jadvali "Sozlamalar"da kiritiladi.</Empty>
  return (
    <div>
      <SectionTitle right={`${groups.length} guruh`}>Guruhlar davomati</SectionTitle>
      <ul className="space-y-5">
        {groups.map((name) => {
          const v = g[name] || { present: 0, total: 0, absent: '' }
          const pct = v.total ? Math.round((v.present / v.total) * 100) : 0
          const low = v.total > 0 && pct < 80
          const setV = (p: Partial<typeof v>) => set({ groups: { ...g, [name]: { ...v, ...p } } })
          return (
            <li key={name}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium">{name}</span>
                <span className="flex items-center gap-1.5 text-xs text-muted">
                  Keldi <input inputMode="numeric" className="w-14 rounded-md border border-line px-2 py-1 text-right" value={v.present || ''} onChange={(e) => setV({ present: Number(e.target.value) || 0 })} />
                  / jami <input inputMode="numeric" className="w-14 rounded-md border border-line px-2 py-1 text-right" value={v.total || ''} onChange={(e) => setV({ total: Number(e.target.value) || 0 })} />
                  {v.total > 0 && <b className={`ml-1 tabular-nums ${low ? 'text-late' : 'text-ink'}`}>{pct}%</b>}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-canvas"><div className={`h-full rounded-full ${low ? 'bg-late' : 'bg-ok'}`} style={{ width: `${pct}%` }} /></div>
              <input className={`${input} mt-2`} placeholder="Kelmaganlar (ism, vergul bilan)" value={v.absent} onChange={(e) => setV({ absent: e.target.value })} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Debtors() {
  const { debtors } = useStore()
  const rows = debtors.data
  const set = (r: typeof rows) => debtors.save(r)
  const [f, setF] = useState({ name: '', group: '', amount: 0 })
  const total = rows.reduce((s, r) => s + r.amount, 0)
  const add = () => {
    if (!f.name.trim()) return
    set([...rows, { id: uid(), ...f, called: false, promise: '' }])
    setF({ name: '', group: '', amount: 0 })
  }
  return (
    <div>
      <SectionTitle right={rows.length ? `Jami: ${som(total)}` : undefined}>Qarzdorlar ro‘yxati</SectionTitle>
      {rows.length === 0 && <Empty>Qarzdorlar yo‘q. Quyida qo‘shing.</Empty>}
      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-2 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{r.name}</p>
              <p className="text-xs text-muted">{r.group && `${r.group} · `}<span className="tabular-nums">{som(r.amount)}</span></p>
            </div>
            <button onClick={() => set(rows.map((x) => (x.id === r.id ? { ...x, called: !x.called } : x)))}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium ${r.called ? 'bg-ok-soft text-ok' : 'bg-canvas text-muted'}`}>
              <Phone className="size-3" />{r.called ? 'Qo‘ng‘iroq qilindi' : 'Qo‘ng‘iroq qilinmagan'}
            </button>
            <input type="date" value={r.promise} title="To‘lov va’da qilingan sana" onChange={(e) => set(rows.map((x) => (x.id === r.id ? { ...x, promise: e.target.value } : x)))}
              className="w-36 rounded-md border border-line px-2 py-1.5 text-xs outline-none focus:border-brand" />
            <button title="To‘ladi — ro‘yxatdan o‘chirish" onClick={() => set(rows.filter((x) => x.id !== r.id))} className="rounded-md p-1.5 text-subtle hover:text-late"><Trash2 className="size-3.5" /></button>
          </li>
        ))}
      </ul>
      {rows.some((r) => r.called) && (
        <button onClick={() => set(rows.map((r) => ({ ...r, called: false })))} className="mt-2 text-xs text-muted underline">Yangi kun: "qo‘ng‘iroq" belgilarini tozalash</button>
      )}
      <div className="mt-4 grid gap-2 rounded-xl bg-canvas p-4 sm:grid-cols-2">
        <input className={input} placeholder="O‘quvchi ismi" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className={input} placeholder="Guruh" value={f.group} onChange={(e) => setF({ ...f, group: e.target.value })} />
        <div className="sm:col-span-2"><MoneyInput value={f.amount} onChange={(n) => setF({ ...f, amount: n })} placeholder="Qarz summasi" /></div>
        <button onClick={add} className="flex items-center justify-center gap-1.5 rounded-lg bg-surface px-3 py-2 text-sm font-medium text-brand sm:col-span-2"><Plus className="size-4" /> Qarzdor qo‘shish</button>
      </div>
    </div>
  )
}

function Social({ task }: { task: DailyView }) {
  const [data, set] = useData(task)
  const posts: { id: string; url: string }[] = data.posts || []
  const [url, setUrl] = useState('')
  const add = () => { if (url.trim()) { set({ posts: [...posts, { id: uid(), url: url.trim() }] }); setUrl('') } }
  const net = (u: string) => (/t\.me|telegram/i.test(u) ? 'Telegram' : /instagram/i.test(u) ? 'Instagram' : /youtu/i.test(u) ? 'YouTube' : /tiktok/i.test(u) ? 'TikTok' : 'Havola')
  return (
    <div>
      <SectionTitle right="Kunlik reja: kamida 2 ta">Joylangan postlar · {posts.length} ta</SectionTitle>
      <ul className="space-y-2">
        {posts.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5">
            <span className="w-20 shrink-0 text-xs font-medium text-muted">{net(p.url)}</span>
            <Link2 className="size-3.5 shrink-0 text-subtle" />
            {p.url.startsWith('http') ? <a href={p.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-sm text-brand">{p.url}</a> : <span className="min-w-0 flex-1 truncate text-sm">{p.url}</span>}
            <button aria-label="O‘chirish" onClick={() => set({ posts: posts.filter((x) => x.id !== p.id) })} className="text-subtle hover:text-late"><Trash2 className="size-3.5" /></button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex gap-2">
        <input className={input} placeholder="Post havolasini qo‘ying" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button onClick={add} className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-brand-soft px-3 text-sm font-medium text-brand"><Plus className="size-4" /> Qo‘shish</button>
      </div>
    </div>
  )
}
