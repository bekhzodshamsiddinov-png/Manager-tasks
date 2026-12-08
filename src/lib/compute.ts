import type { Config, DayDoc, Debtor, TaskDef, TaskEntry } from './types'
import { diffLabel, som, toMin, weekday } from './time'

export type Status = 'done' | 'pending' | 'late' | 'progress'
export type DailyView = TaskDef & { status: Status; meta?: string; entry: TaskEntry }

export const isMine = (t: TaskDef) => t.active && t.owner !== 'direktor'

export function periodOf(due: string) {
  const m = toMin(due)
  return m < 600 ? 'ertalab' : m < 1020 ? 'kun' : 'kechqurun'
}
export const PERIODS = [
  { key: 'ertalab', label: 'Ertalab', range: '10:00 gacha' },
  { key: 'kun', label: 'Kun davomida', range: '10:00 – 17:00' },
  { key: 'kechqurun', label: 'Kun yakuni', range: '17:00 dan keyin' },
] as const

export function lessonsFor(cfg: Config, date: string) {
  const wd = weekday(date)
  return cfg.lessons.filter((l) => l.days.includes(wd)).sort((a, b) => a.time.localeCompare(b.time))
}

/** Vazifa bo‘yicha qisqa xulosa (ro‘yxat, hisobot va Telegram matni uchun) */
export function summarize(t: TaskDef, e: TaskEntry | undefined, day: DayDoc, cfg: Config, date: string, debtors: Debtor[]): string | undefined {
  const d = e?.data || {}
  switch (t.form) {
    case 'checkin': {
      if (!day.checkIn) return undefined
      const late = toMin(day.checkIn) - toMin(t.due)
      return late > 0 ? `${day.checkIn} da keldi · ${diffLabel(late)} kech` : `${day.checkIn} da keldi · o‘z vaqtida`
    }
    case 'problems': {
      const rows: any[] = d.rows || []
      if (!rows.length) return e?.done ? 'Muammo aniqlanmadi' : undefined
      return `${rows.length} ta muammo · ${rows.filter((r) => r.resolved).length} tasi hal qilindi`
    }
    case 'assign': {
      const n = Object.values(d.assign || {}).filter((v: any) => String(v).trim()).length
      return n ? `${n} xodimga vazifa berildi` : undefined
    }
    case 'staffReport': {
      const n = Object.values(d.assign || {}).filter((v: any) => String(v).trim()).length
      const r = day.tasks[t.id]?.data?.result || {}
      const done = Object.values(r).filter((v) => v === 'done').length
      const not = Object.values(r).filter((v) => v === 'not').length
      return done + not ? `${done} bajardi · ${not} bajarmadi` : undefined
    }
    case 'lessons': {
      const list = lessonsFor(cfg, date)
      const st = d.status || {}
      const marked = list.filter((l) => st[l.id]).length
      if (!list.length) return 'Bugun dars jadvali yo‘q'
      const late = list.filter((l) => st[l.id] === 'late').length
      const canc = list.filter((l) => st[l.id] === 'cancelled').length
      return `${list.length} darsdan ${marked} tasi belgilandi${late ? ` · ${late} kechikish` : ''}${canc ? ` · ${canc} bekor` : ''}`
    }
    case 'payments': {
      const total = (d.cash || 0) + (d.card || 0) + (d.transfer || 0)
      return total ? `Jami ${som(total)} (naqd ${som(d.cash || 0)}, karta ${som(d.card || 0)}, o‘tkazma ${som(d.transfer || 0)})` : undefined
    }
    case 'attendance': {
      const a = Object.values(d.groups || {}) as any[]
      const pres = a.reduce((s, g) => s + (g.present || 0), 0)
      const tot = a.reduce((s, g) => s + (g.total || 0), 0)
      return tot ? `O‘rtacha davomat ${Math.round((pres / tot) * 100)}% · ${pres}/${tot}` : undefined
    }
    case 'debtors': {
      if (!debtors.length) return e?.done ? 'Qarzdor yo‘q' : undefined
      const total = debtors.reduce((s, x) => s + x.amount, 0)
      return `${debtors.length} qarzdordan ${debtors.filter((x) => x.called).length} tasiga qo‘ng‘iroq · ${som(total)}`
    }
    case 'social': {
      const p: any[] = d.posts || []
      return p.length ? `${p.length} ta post joylandi` : undefined
    }
    default:
      return e?.note || undefined
  }
}

export function dailyView(cfg: Config, day: DayDoc, date: string, today: string, now: string, debtors: Debtor[]): DailyView[] {
  return cfg.tasks
    .filter((t) => t.freq === 'kunlik' && isMine(t))
    .sort((a, b) => a.due.localeCompare(b.due))
    .map((t) => {
      const entry = day.tasks[t.id] || {}
      const done = t.form === 'checkin' ? !!day.checkIn : !!entry.done
      const overdue = date < today || (date === today && toMin(now) > toMin(t.due))
      const meta = summarize(t, entry, day, cfg, date, debtors)
      let status: Status = done ? 'done' : overdue ? 'late' : meta || entry.note ? 'progress' : 'pending'
      let m = meta
      if (status === 'late' && date === today && !meta) m = `${diffLabel(toMin(now) - toMin(t.due))} kechikmoqda`
      return { ...t, status, meta: m, entry }
    })
}

export function dayScore(cfg: Config, day: DayDoc | undefined) {
  const tasks = cfg.tasks.filter((t) => t.freq === 'kunlik' && isMine(t))
  if (!day) return { done: 0, total: tasks.length }
  const done = tasks.filter((t) => (t.form === 'checkin' ? !!day.checkIn : !!day.tasks?.[t.id]?.done)).length
  return { done, total: tasks.length }
}

export function reportText(date: string, label: string, views: DailyView[], day: DayDoc) {
  const done = views.filter((v) => v.status === 'done').length
  const lines = [
    `📋 Kunlik hisobot — ${label}`,
    `Bajarildi: ${done}/${views.length}`,
    '',
    ...views.map((v) => `${v.status === 'done' ? '✅' : '❌'} ${v.title}${v.meta ? `\n    ${v.meta}` : ''}${day.report?.reasons?.[v.id] ? `\n    Sabab: ${day.report.reasons[v.id]}` : ''}`),
  ]
  if (day.report?.comment) lines.push('', `Izoh: ${day.report.comment}`)
  return lines.join('\n')
}
