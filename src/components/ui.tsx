import React from 'react'
import { AlertCircle, Check, Clock } from 'lucide-react'
import type { Status } from '../lib/compute'

export const input = 'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none transition-colors focus:border-brand'

export function StatusDot({ status }: { status: Status }) {
  if (status === 'done')
    return <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-ok text-white"><Check className="size-3" strokeWidth={3} /></span>
  if (status === 'late') return <span className="mt-0.5 size-5 shrink-0 rounded-full border-2 border-late bg-late-soft" />
  if (status === 'progress')
    return <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-brand"><span className="size-2 rounded-full bg-brand" /></span>
  return <span className="mt-0.5 size-5 shrink-0 rounded-full border-2 border-line" />
}

export function DuePill({ due, status }: { due: string; status: Status }) {
  const tone = status === 'late' ? 'bg-late-soft text-late' : status === 'done' ? 'text-subtle' : 'bg-canvas text-muted'
  return (
    <span className={`mt-0.5 flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium tabular-nums ${tone}`}>
      {status === 'late' ? <AlertCircle className="size-3" /> : <Clock className="size-3" />}{due}
    </span>
  )
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h3 className="text-sm font-semibold">{children}</h3>
      {right && <span className="text-xs text-muted">{right}</span>}
    </div>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{children}</p>
}

export function MoneyInput({ value, onChange, placeholder }: { value: number; onChange: (n: number) => void; placeholder?: string }) {
  return (
    <div className="relative flex-1">
      <input inputMode="numeric" placeholder={placeholder ?? '0'} value={value ? value.toLocaleString('ru-RU') : ''}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '')) || 0)}
        className={`${input} pr-14 text-right tabular-nums`} />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-subtle">so‘m</span>
    </div>
  )
}
