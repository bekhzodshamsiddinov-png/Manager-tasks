export type Freq = 'kunlik' | 'haftalik' | 'oylik'
export type Owner = 'menejer' | 'direktor' | 'transfer'
export type FormKind =
  | 'checkin' | 'problems' | 'assign' | 'staffReport' | 'lessons' | 'payments'
  | 'attendance' | 'debtors' | 'social' | 'meeting' | 'finance' | 'generic'

export type TaskDef = {
  id: string
  title: string
  hint: string
  freq: Freq
  due: string // kunlik: "HH:MM"; haftalik: "1".."6" (Du..Sha); oylik: "1".."31"
  form: FormKind
  owner: Owner
  transferDate?: string
  guide?: string
  active: boolean
}

export type Staff = { id: string; name: string; role: string }
export type Lesson = { id: string; time: string; group: string; teacher: string; room: string; days: number[] }

export type Config = { tasks: TaskDef[]; staff: Staff[]; lessons: Lesson[] }

export type TaskEntry = { done?: boolean; doneAt?: string; note?: string; progress?: number; data?: any }
export type DayDoc = {
  checkIn?: string
  tasks: Record<string, TaskEntry>
  report?: { submittedAt: string; comment: string; reasons: Record<string, string> }
}
export type PeriodDoc = { tasks: Record<string, TaskEntry> }
export type Comment = { role: 'manager' | 'director'; text: string; at: string }
export type Debtor = { id: string; name: string; group: string; amount: number; called: boolean; promise: string }
export type Adhoc = { id: string; title: string; due: string; done: boolean; doneAt?: string; note?: string; createdAt: string }
