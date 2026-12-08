import React, { useState } from 'react'
import { Plus, Search, ArrowRight, Trash2, RotateCcw } from 'lucide-react'
import { useStore } from '../lib/store'
import { DEFAULT_TASKS, FORM_LABELS } from '../lib/defaults'
import { uid, WD_SHORT, WEEKDAYS } from '../lib/time'
import type { Config, Freq, Owner, TaskDef } from '../lib/types'
import { Empty, input } from '../components/ui'

type Tab = 'vazifalar' | 'xodimlar' | 'darslar'

export default function Sozlamalar() {
  const [tab, setTab] = useState<Tab>('vazifalar')
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Sozlamalar</h1>
        <p className="mt-1 text-sm text-muted">Menejer vazifalari, xodimlar va dars jadvali. O‘zgarishlar darhol menejerga ko‘rinadi.</p>
      </header>
      <div className="mt-6 flex w-fit gap-1 rounded-lg border border-line bg-surface p-1 text-sm font-medium">
        {([['vazifalar', 'Vazifalar'], ['xodimlar', 'Xodimlar'], ['darslar', 'Dars jadvali']] as [Tab, string][]).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`whitespace-nowrap rounded-md px-3 py-1.5 ${tab === k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>{l}</button>
        ))}
      </div>
      <div className="mt-6">
        {tab === 'vazifalar' && <Tasks />}
        {tab === 'xodimlar' && <StaffTab />}
        {tab === 'darslar' && <LessonsTab />}
      </div>
    </div>
  )
}

function useCfg() {
  const { cfg, config } = useStore()
  return [cfg, (patch: Partial<Config>) => config.save((p) => ({ ...cfg, ...p, ...patch }))] as const
}

const FREQS: { k: Freq; l: string }[] = [{ k: 'kunlik', l: 'Kunlik' }, { k: 'haftalik', l: 'Haftalik' }, { k: 'oylik', l: 'Oylik' }]

function dueLabel(t: TaskDef) {
  if (t.freq === 'kunlik') return t.due
  if (t.freq === 'haftalik') return WEEKDAYS[Number(t.due) % 7]
  return `${t.due}-sana`
}

function Tasks() {
  const [cfg, setCfg] = useCfg()
  const [freq, setFreq] = useState<Freq>('kunlik')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState<string>('new')
  const rows = cfg.tasks.filter((t) => t.freq === freq && t.title.toLowerCase().includes(q.toLowerCase()))
  const current = cfg.tasks.find((t) => t.id === edit) || null
  const saveTask = (t: TaskDef) => {
    const exists = cfg.tasks.some((x) => x.id === t.id)
    setCfg({ tasks: exists ? cfg.tasks.map((x) => (x.id === t.id ? t : x)) : [...cfg.tasks, t] })
    setFreq(t.freq); setEdit(t.id)
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg border border-line bg-surface p-1 text-sm font-medium">
          {FREQS.map((f) => (
            <button key={f.k} onClick={() => setFreq(f.k)} className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 ${freq === f.k ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
              {f.l}<span className={`text-xs tabular-nums ${freq === f.k ? 'text-white/70' : 'text-subtle'}`}>{cfg.tasks.filter((t) => t.freq === f.k).length}</span>
            </button>
          ))}
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <label className="flex flex-1 items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 sm:w-64">
            <Search className="size-4 text-subtle" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Vazifa qidirish" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
          <button onClick={() => setEdit('new')} className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong"><Plus className="size-4" /> Yangi</button>
        </div>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="hidden grid-cols-[minmax(0,1fr)_100px_130px] gap-4 border-b border-line bg-canvas/60 px-5 py-2.5 text-xs font-medium text-muted md:grid">
            <span>Vazifa</span><span>Muddat</span><span>Mas’ul</span>
          </div>
          {rows.length === 0 && <div className="p-5"><Empty>Bu bo‘limda vazifa yo‘q.</Empty></div>}
          <ul>
            {rows.map((t) => (
              <li key={t.id} className="border-t border-line first:border-t-0">
                <button onClick={() => setEdit(t.id)} className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 text-left md:grid-cols-[minmax(0,1fr)_100px_130px] ${edit === t.id ? 'bg-brand-soft/60' : 'hover:bg-canvas/70'} ${t.active ? '' : 'opacity-50'}`}>
                  <span className="min-w-0"><span className="block text-sm font-medium leading-snug">{t.title}</span><span className="mt-0.5 block text-xs text-muted">{FORM_LABELS[t.form]}{!t.active && ' · o‘chirilgan'}</span></span>
                  <span className="text-sm tabular-nums text-muted">{dueLabel(t)}</span>
                  <span className="col-span-2 md:col-span-1"><OwnerTag owner={t.owner} date={t.transferDate} /></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <aside className="rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-8 lg:self-start">
          <EditForm key={edit + freq} task={current} freq={freq} onSave={saveTask}
            onDelete={(id) => { setCfg({ tasks: cfg.tasks.filter((x) => x.id !== id) }); setEdit('new') }} />
        </aside>
      </div>
      <button onClick={() => { const missing = DEFAULT_TASKS.filter((d) => !cfg.tasks.some((t) => t.id === d.id)); if (missing.length) setCfg({ tasks: [...cfg.tasks, ...missing] }) }}
        className="mt-4 flex items-center gap-1.5 text-xs text-muted underline"><RotateCcw className="size-3" /> O‘chirilgan standart vazifalarni tiklash</button>
    </>
  )
}

function OwnerTag({ owner, date }: { owner: Owner; date?: string }) {
  if (owner === 'direktor') return <span className="whitespace-nowrap rounded-md bg-canvas px-2 py-1 text-xs font-medium text-muted">Direktor</span>
  if (owner === 'transfer') return <span className="whitespace-nowrap rounded-md bg-warn-soft px-2 py-1 text-xs font-medium text-warn" title={date ? `To‘liq topshirish: ${date}` : ''}>Topshirilmoqda</span>
  return <span className="whitespace-nowrap rounded-md bg-brand-soft px-2 py-1 text-xs font-medium text-brand">Menejer</span>
}

function EditForm({ task, freq, onSave, onDelete }: { task: TaskDef | null; freq: Freq; onSave: (t: TaskDef) => void; onDelete: (id: string) => void }) {
  const [t, setT] = useState<TaskDef>(task || { id: uid(), title: '', hint: '', freq, due: freq === 'kunlik' ? '18:00' : freq === 'haftalik' ? '5' : '28', form: 'generic', owner: 'menejer', active: true, guide: '' })
  const set = (p: Partial<TaskDef>) => setT({ ...t, ...p })
  const changeFreq = (f: Freq) => set({ freq: f, due: f === 'kunlik' ? '18:00' : f === 'haftalik' ? '5' : '28' })
  return (
    <div>
      <h2 className="text-base font-semibold">{task ? 'Vazifani tahrirlash' : 'Yangi vazifa'}</h2>
      <div className="mt-5 space-y-4">
        <label className="block"><span className="text-sm font-medium">Nomi</span><input value={t.title} onChange={(e) => set({ title: e.target.value })} placeholder="Masalan: Ota-onalar bilan uchrashuv" className={`${input} mt-1.5`} /></label>
        <label className="block"><span className="text-sm font-medium">Qisqa tavsif</span><input value={t.hint} onChange={(e) => set({ hint: e.target.value })} className={`${input} mt-1.5`} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="text-sm font-medium">Davriylik</span>
            <select value={t.freq} onChange={(e) => changeFreq(e.target.value as Freq)} className={`${input} mt-1.5`}>{FREQS.map((f) => <option key={f.k} value={f.k}>{f.l}</option>)}</select>
          </label>
          <label className="block"><span className="text-sm font-medium">Muddat</span>
            {t.freq === 'kunlik' && <input type="time" value={t.due} onChange={(e) => set({ due: e.target.value })} className={`${input} mt-1.5`} />}
            {t.freq === 'haftalik' && <select value={t.due} onChange={(e) => set({ due: e.target.value })} className={`${input} mt-1.5`}>{[1, 2, 3, 4, 5, 6].map((d) => <option key={d} value={String(d)}>{WEEKDAYS[d]}</option>)}</select>}
            {t.freq === 'oylik' && <select value={t.due} onChange={(e) => set({ due: e.target.value })} className={`${input} mt-1.5`}>{Array.from({ length: 31 }, (_, i) => <option key={i} value={String(i + 1)}>{i + 1}-sana</option>)}</select>}
          </label>
        </div>
        <label className="block"><span className="text-sm font-medium">Hisobot shakli</span>
          <select value={t.form} onChange={(e) => set({ form: e.target.value as TaskDef['form'] })} className={`${input} mt-1.5`}>
            {Object.entries(FORM_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <div>
          <span className="text-sm font-medium">Mas’ul</span>
          <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-canvas p-1 text-sm font-medium">
            {([['direktor', 'Direktor'], ['transfer', 'Topshirish'], ['menejer', 'Menejer']] as [Owner, string][]).map(([k, l]) => (
              <button key={k} onClick={() => set({ owner: k })} className={`whitespace-nowrap rounded-md px-2 py-1.5 ${t.owner === k ? 'bg-surface text-ink shadow-sm' : 'text-muted'}`}>{l}</button>
            ))}
          </div>
        </div>
        {t.owner === 'transfer' && (
          <div className="rounded-xl border border-warn/25 bg-warn-soft p-4">
            <p className="flex items-center gap-1.5 text-sm font-medium text-warn">Direktor <ArrowRight className="size-3.5" /> Menejer</p>
            <p className="mt-1 text-xs leading-relaxed text-warn/90">Menejer bajaradi, siz nazorat qilasiz. Belgilangan sanadan keyin to‘liq menejerga o‘tadi.</p>
            <label className="mt-3 block"><span className="text-xs font-medium text-ink">To‘liq topshirish sanasi</span><input type="date" value={t.transferDate || ''} onChange={(e) => set({ transferDate: e.target.value })} className={`${input} mt-1.5`} /></label>
          </div>
        )}
        {t.owner === 'direktor' && <p className="text-xs text-muted">Bu vazifa hozircha menejer ro‘yxatida ko‘rinmaydi.</p>}
        <label className="block"><span className="text-sm font-medium">Qo‘llanma: qanday bajariladi?</span>
          <textarea rows={4} value={t.guide || ''} onChange={(e) => set({ guide: e.target.value })} placeholder={'1. ...\n2. ...'} className={`${input} mt-1.5 resize-y`} />
        </label>
        <label className="flex items-center justify-between gap-3 py-1"><span className="text-sm">Faol</span><input type="checkbox" checked={t.active} onChange={(e) => set({ active: e.target.checked })} className="size-4 accent-[var(--color-brand)]" /></label>
      </div>
      <div className="mt-6 flex gap-2">
        {task && <button onClick={() => onDelete(task.id)} className="whitespace-nowrap rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-late hover:bg-late-soft">O‘chirish</button>}
        <button disabled={!t.title.trim()} onClick={() => onSave({ ...t, title: t.title.trim() })} className="flex-1 whitespace-nowrap rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50">Saqlash</button>
      </div>
    </div>
  )
}

function StaffTab() {
  const [cfg, setCfg] = useCfg()
  const [f, setF] = useState({ name: '', role: '' })
  const add = () => { if (f.name.trim()) { setCfg({ staff: [...cfg.staff, { id: uid(), name: f.name.trim(), role: f.role.trim() }] }); setF({ name: '', role: '' }) } }
  return (
    <div className="max-w-2xl rounded-2xl border border-line bg-surface p-6">
      <h2 className="text-base font-semibold">Xodimlar · {cfg.staff.length}</h2>
      <p className="mt-1 text-sm text-muted">Menejer ish taqsimoti, muammolar va yig‘ilishlarda shu ro‘yxatdan foydalanadi.</p>
      <ul className="mt-4 divide-y divide-line">
        {cfg.staff.map((s) => (
          <li key={s.id} className="flex items-center gap-2 py-2">
            <input className={input} value={s.name} onChange={(e) => setCfg({ staff: cfg.staff.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)) })} />
            <input className={input} value={s.role} placeholder="Lavozimi" onChange={(e) => setCfg({ staff: cfg.staff.map((x) => (x.id === s.id ? { ...x, role: e.target.value } : x)) })} />
            <button aria-label="O‘chirish" onClick={() => setCfg({ staff: cfg.staff.filter((x) => x.id !== s.id) })} className="rounded-md p-2 text-subtle hover:text-late"><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2 rounded-xl bg-canvas p-4">
        <input className={`${input} flex-1`} placeholder="Ism familiya" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className={`${input} flex-1`} placeholder="Lavozimi (Administrator, O‘qituvchi…)" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button onClick={add} className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white"><Plus className="size-4" /> Qo‘shish</button>
      </div>
    </div>
  )
}

function LessonsTab() {
  const [cfg, setCfg] = useCfg()
  const blank = { time: '', group: '', teacher: '', room: '', days: [1, 3, 5] }
  const [f, setF] = useState(blank)
  const add = () => { if (f.group.trim() && f.time) { setCfg({ lessons: [...cfg.lessons, { id: uid(), ...f }] }); setF(blank) } }
  const sorted = [...cfg.lessons].sort((a, b) => a.time.localeCompare(b.time))
  const Days = ({ v, on }: { v: number[]; on: (d: number[]) => void }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5, 6, 0].map((d) => (
        <button key={d} onClick={() => on(v.includes(d) ? v.filter((x) => x !== d) : [...v, d])} className={`size-8 rounded-md text-xs font-medium ${v.includes(d) ? 'bg-brand text-white' : 'bg-canvas text-muted'}`}>{WD_SHORT[d]}</button>
      ))}
    </div>
  )
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <h2 className="text-base font-semibold">Dars jadvali · {cfg.lessons.length} guruh</h2>
      <p className="mt-1 text-sm text-muted">Menejer har kuni shu jadval bo‘yicha darslar va davomatni nazorat qiladi.</p>
      {sorted.length === 0 && <div className="mt-4"><Empty>Hali guruh qo‘shilmagan.</Empty></div>}
      <ul className="mt-4 divide-y divide-line">
        {sorted.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center gap-3 py-3">
            <span className="w-12 text-sm font-semibold tabular-nums">{l.time}</span>
            <div className="min-w-40 flex-1"><p className="text-sm font-medium">{l.group}</p><p className="text-xs text-muted">{[l.teacher, l.room].filter(Boolean).join(' · ')}</p></div>
            <Days v={l.days} on={(days) => setCfg({ lessons: cfg.lessons.map((x) => (x.id === l.id ? { ...x, days } : x)) })} />
            <button aria-label="O‘chirish" onClick={() => setCfg({ lessons: cfg.lessons.filter((x) => x.id !== l.id) })} className="rounded-md p-2 text-subtle hover:text-late"><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>
      <div className="mt-4 grid gap-2 rounded-xl bg-canvas p-4 sm:grid-cols-4">
        <input type="time" className={input} value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} />
        <input className={input} placeholder="Guruh (Frontend-12)" value={f.group} onChange={(e) => setF({ ...f, group: e.target.value })} />
        <input className={input} placeholder="O‘qituvchi" value={f.teacher} onChange={(e) => setF({ ...f, teacher: e.target.value })} />
        <input className={input} placeholder="Xona" value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} />
        <div className="flex flex-wrap items-center gap-3 sm:col-span-4">
          <Days v={f.days} on={(days) => setF({ ...f, days })} />
          <button onClick={add} className="ml-auto flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white"><Plus className="size-4" /> Guruh qo‘shish</button>
        </div>
      </div>
    </div>
  )
}
