const TZ = 'Asia/Tashkent'
export const WEEKDAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']
export const WD_SHORT = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh']
export const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']

/** Hozirgi Toshkent vaqti: { date: 'YYYY-MM-DD', time: 'HH:MM' } */
export function nowTash() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
    }).formatToParts(new Date()).map((x) => [x.type, x.value])
  )
  const hour = p.hour === '24' ? '00' : p.hour
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${hour}:${p.minute}` }
}

export function parseDate(d: string) {
  const [y, m, day] = d.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, day))
}
export function fmtDate(d: Date) {
  return d.toISOString().slice(0, 10)
}
export function addDays(d: string, n: number) {
  const x = parseDate(d)
  x.setUTCDate(x.getUTCDate() + n)
  return fmtDate(x)
}
export function weekday(d: string) {
  return parseDate(d).getUTCDay()
}
export function dayLabel(d: string) {
  const x = parseDate(d)
  return `${WEEKDAYS[x.getUTCDay()]}, ${x.getUTCDate()}-${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`
}
export function shortDate(d: string) {
  const x = parseDate(d)
  return `${x.getUTCDate()}-${MONTHS[x.getUTCMonth()]}`
}
/** Haftaning dushanbasi */
export function weekStart(d: string) {
  const wd = weekday(d)
  return addDays(d, wd === 0 ? -6 : 1 - wd)
}
export function weekKey(d: string) {
  return `w-${weekStart(d)}`
}
export function monthKey(d: string) {
  return `m-${d.slice(0, 7)}`
}
export function toMin(t: string) {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + (m || 0)
}
export function diffLabel(mins: number) {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h} soat ${m} daqiqa` : `${m} daqiqa`
}
export function daysInMonth(d: string) {
  const x = parseDate(d)
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate()
}
export function som(n: number) {
  return Math.round(n || 0).toLocaleString('ru-RU').replace(/[ ,]/g, ' ') + ' so‘m'
}
export function uid() {
  return Math.random().toString(36).slice(2, 10)
}
