import React, { useState } from 'react'
import { Check, CircleCheck, Copy, Minus, MessageSquare } from 'lucide-react'
import { useStore } from '../lib/store'
import { useDoc } from '../lib/api'
import { dailyView, reportText } from '../lib/compute'
import { dayLabel, som } from '../lib/time'
import type { Comment } from '../lib/types'
import { input } from '../components/ui'

export default function Hisobot() {
  const { cfg, day, today, now, debtors, role } = useStore()
  const views = dailyView(cfg, day.data, today, today, now, debtors.data)
  const done = views.filter((t) => t.status === 'done').length
  const open = views.filter((t) => t.status !== 'done')
  const rep = day.data.report
  const [comment, setComment] = useState(rep?.comment || '')
  const [reasons, setReasons] = useState<Record<string, string>>(rep?.reasons || {})
  const [copied, setCopied] = useState(false)
  const comments = useDoc<Comment[]>(`comments/${today}`, [])

  const pay = cfg.tasks.find((t) => t.form === 'payments')
  const p = (pay && day.data.tasks[pay.id]?.data) || {}
  const att = cfg.tasks.find((t) => t.form === 'attendance')
  const groups = Object.values((att && day.data.tasks[att.id]?.data?.groups) || {}) as any[]
  const pres = groups.reduce((s, g) => s + (g.present || 0), 0)
  const tot = groups.reduce((s, g) => s + (g.total || 0), 0)
  const soc = cfg.tasks.find((t) => t.form === 'social')
  const posts = ((soc && day.data.tasks[soc.id]?.data?.posts) || []).length
  const deb = debtors.data

  const submit = () => day.save((prev) => ({ ...prev, report: { submittedAt: now, comment, reasons } }))
  const copy = async () => {
    const txt = reportText(today, dayLabel(today), views, { ...day.data, report: { submittedAt: rep?.submittedAt || now, comment, reasons } })
    try { await navigator.clipboard.writeText(txt); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch {}
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <header>
        <p className="text-sm text-muted">{dayLabel(today)}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[28px]">Kunlik hisobot</h1>
        <p className="mt-1 text-sm text-muted">Vazifalardan avtomatik to‘ldirildi. Tekshiring, izoh qo‘shing va topshiring.</p>
      </header>

      {rep && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-ok/25 bg-ok-soft px-5 py-4">
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-ok" />
          <div>
            <p className="text-sm font-semibold text-ok">Hisobot {rep.submittedAt} da topshirildi</p>
            <p className="text-sm text-ok/80">Direktor izohlari pastda ko‘rinadi. Kerak bo‘lsa, o‘zgartirib qayta topshirishingiz mumkin.</p>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            {[
              { l: 'Tushum', v: som((p.cash || 0) + (p.card || 0) + (p.transfer || 0)) },
              { l: 'O‘rtacha davomat', v: tot ? `${Math.round((pres / tot) * 100)}%` : '—' },
              { l: 'Qarzdorlarga qo‘ng‘iroq', v: deb.length ? `${deb.filter((d) => d.called).length} / ${deb.length}` : '—' },
              { l: 'Postlar', v: `${posts} ta` },
            ].map((k) => (
              <div key={k.l} className="bg-surface px-5 py-4">
                <p className="text-xs text-muted">{k.l}</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{k.v}</p>
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-line bg-surface">
            <div className="flex items-baseline justify-between px-6 pb-2 pt-5">
              <h2 className="text-base font-semibold">Vazifalar bo‘yicha xulosa</h2>
              <span className="text-sm tabular-nums text-muted">{done}/{views.length} bajarildi</span>
            </div>
            <ul>
              {views.map((t) => (
                <li key={t.id} className="flex items-start gap-4 border-t border-line px-6 py-3.5">
                  {t.status === 'done' ? (
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-ok text-white"><Check className="size-3" strokeWidth={3} /></span>
                  ) : (
                    <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${t.status === 'late' ? 'border-late text-late' : 'border-line text-subtle'}`}><Minus className="size-3" strokeWidth={3} /></span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{t.title}</p>
                    <p className={`mt-0.5 text-xs ${t.status === 'late' ? 'text-late' : 'text-muted'}`}>{t.meta || 'Ma’lumot kiritilmagan'}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {open.length > 0 && (
            <section className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-base font-semibold">Bajarilmagan vazifalar sababi</h2>
              <p className="mt-1 text-sm text-muted">Direktor uchun qisqacha izoh qoldiring.</p>
              <div className="mt-4 space-y-4">
                {open.map((t) => (
                  <label key={t.id} className="block">
                    <span className="text-sm font-medium">{t.title}</span>
                    <input placeholder="Sabab yoki keyingi qadam…" value={reasons[t.id] || ''} onChange={(e) => setReasons({ ...reasons, [t.id]: e.target.value })} className={`${input} mt-1.5`} />
                  </label>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold"><MessageSquare className="size-4 text-brand" /> Direktor izohlari</h2>
            <CommentThread comments={comments.data} />
            {role === 'manager' && <CommentBox placeholder="Direktorga javob yozing…" onSend={(text) => comments.save((c) => [...c, { role: 'manager', text, at: now }])} />}
          </section>
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <p className="text-sm text-muted">Bugungi natija</p>
            <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{done}<span className="text-xl text-subtle">/{views.length}</span></p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand-soft"><div className="h-full rounded-full bg-brand" style={{ width: `${views.length ? (done / views.length) * 100 : 0}%` }} /></div>
            <p className="mt-2 text-xs text-muted">Ishga kelish: {day.data.checkIn || 'belgilanmagan'}</p>
            <label className="mt-6 block">
              <span className="text-sm font-medium">Umumiy izoh</span>
              <textarea rows={5} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Bugun nima bo‘ldi, muammolar, ertangi reja…" className={`${input} mt-1.5 resize-none leading-relaxed`} />
            </label>
            <button onClick={submit} className="mt-4 w-full whitespace-nowrap rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-strong">
              {rep ? 'Qayta topshirish' : 'Hisobotni topshirish'}
            </button>
            <button onClick={copy} className="mt-2 flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line px-4 py-2.5 text-sm font-medium hover:bg-canvas">
              {copied ? <><Check className="size-4 text-ok" /> Nusxalandi</> : <><Copy className="size-4" /> Telegram uchun nusxalash</>}
            </button>
            {!rep && <p className="mt-2 text-center text-xs text-muted">Muddat: bugun 19:00 gacha</p>}
          </div>
        </aside>
      </div>
    </div>
  )
}

export function CommentThread({ comments }: { comments: Comment[] }) {
  if (!comments.length) return <p className="mt-2 text-sm text-subtle">Hali izoh yo‘q.</p>
  return (
    <div className="mt-2 space-y-3">
      {comments.map((c, i) => (
        <div key={i} className={`rounded-lg px-3 py-2.5 ${c.role === 'director' ? 'bg-brand-soft/60' : 'bg-canvas'}`}>
          <p className="text-xs text-muted"><span className="font-medium text-ink">{c.role === 'director' ? 'Direktor' : 'Menejer'}</span> · {c.at}</p>
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{c.text}</p>
        </div>
      ))}
    </div>
  )
}

export function CommentBox({ placeholder, onSend }: { placeholder: string; onSend: (t: string) => void }) {
  const [t, setT] = useState('')
  return (
    <div className="mt-4 flex items-end gap-2">
      <textarea rows={2} value={t} onChange={(e) => setT(e.target.value)} placeholder={placeholder} className={`${input} min-w-0 flex-1 resize-none`} />
      <button disabled={!t.trim()} onClick={() => { onSend(t.trim()); setT('') }} className="whitespace-nowrap rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50">Yuborish</button>
    </div>
  )
}
