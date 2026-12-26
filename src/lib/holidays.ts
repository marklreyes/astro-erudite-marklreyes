export type Holiday = {
  /** Matches the drawing's file name in brand/source/holidays. */
  id: string
  name: string
  /** Accent color in dark mode. The light one is the default in the drawing. */
  darkAccent: string
  /** Plays a short entrance once per visit. Leave off for solemn days. */
  playful?: boolean
  /** First and last day to show it, for the holiday that falls in `year`. */
  dates: (year: number) => [first: Date, last: Date]
}

const JAN = 0
const FEB = 1
const MAY = 4
const JUN = 5
const JUL = 6
const SEP = 8
const OCT = 9
const NOV = 10
const DEC = 11

const MONDAY = 1
const THURSDAY = 4

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** For example, the third Monday in January: nthWeekday(2027, JAN, MONDAY, 3) */
const nthWeekday = (year: number, month: number, weekday: number, n: number) => {
  const first = new Date(year, month, 1)
  const offset = (weekday - first.getDay() + 7) % 7
  return addDays(first, offset + (n - 1) * 7)
}

const lastWeekday = (year: number, month: number, weekday: number) => {
  const last = new Date(year, month + 1, 0)
  return addDays(last, -((last.getDay() - weekday + 7) % 7))
}

/** Western Easter Sunday (the "Anonymous Gregorian" algorithm). */
const easterSunday = (year: number) => {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1)
}

/** The holiday itself plus the days leading up to it. */
const leadingUpTo = (day: Date, daysBefore = 0): [Date, Date] => [
  addDays(day, -daysBefore),
  day,
]

export const HOLIDAYS: Holiday[] = [
  {
    id: 'new-years',
    name: 'New Year’s Day',
    darkAccent: '#f6c453',
    playful: true,
    dates: (year) => leadingUpTo(new Date(year, JAN, 1), 1),
  },
  {
    id: 'mlk-day',
    name: 'Martin Luther King Jr. Day',
    darkAccent: '#7cc48d',
    dates: (year) => leadingUpTo(nthWeekday(year, JAN, MONDAY, 3)),
  },
  {
    id: 'valentines',
    name: 'Valentine’s Day',
    darkAccent: '#ff6b86',
    playful: true,
    dates: (year) => leadingUpTo(new Date(year, FEB, 14), 2),
  },
  {
    id: 'presidents-day',
    name: 'Presidents Day',
    darkAccent: '#7fa9f5',
    dates: (year) => leadingUpTo(nthWeekday(year, FEB, MONDAY, 3)),
  },
  {
    id: 'easter',
    name: 'Easter',
    darkAccent: '#c79bf2',
    playful: true,
    dates: (year) => leadingUpTo(easterSunday(year), 2),
  },
  {
    id: 'memorial-day',
    name: 'Memorial Day',
    darkAccent: '#ff6a5e',
    dates: (year) => leadingUpTo(lastWeekday(year, MAY, MONDAY), 2),
  },
  {
    id: 'juneteenth',
    name: 'Juneteenth',
    darkAccent: '#ff6673',
    dates: (year) => leadingUpTo(new Date(year, JUN, 19)),
  },
  {
    id: 'independence-day',
    name: 'Independence Day',
    darkAccent: '#7fa9f5',
    playful: true,
    dates: (year) => leadingUpTo(new Date(year, JUL, 4), 2),
  },
  {
    id: 'labor-day',
    name: 'Labor Day',
    darkAccent: '#ff9b52',
    dates: (year) => leadingUpTo(nthWeekday(year, SEP, MONDAY, 1), 2),
  },
  {
    id: 'indigenous-peoples-day',
    name: 'Indigenous Peoples’ Day',
    darkAccent: '#f6c453',
    dates: (year) => leadingUpTo(nthWeekday(year, OCT, MONDAY, 2)),
  },
  {
    id: 'halloween',
    name: 'Halloween',
    darkAccent: '#ff8a33',
    playful: true,
    dates: (year) => leadingUpTo(new Date(year, OCT, 31), 6),
  },
  {
    id: 'veterans-day',
    name: 'Veterans Day',
    darkAccent: '#7fa9f5',
    dates: (year) => leadingUpTo(new Date(year, NOV, 11)),
  },
  {
    id: 'thanksgiving',
    name: 'Thanksgiving',
    darkAccent: '#f08a4b',
    playful: true,
    dates: (year) => leadingUpTo(nthWeekday(year, NOV, THURSDAY, 4), 3),
  },
  {
    id: 'christmas',
    name: 'Christmas',
    darkAccent: '#ff5f5f',
    playful: true,
    dates: (year) => [new Date(year, DEC, 12), new Date(year, DEC, 26)],
  },
]

/** The holiday showing on `date`, in that date's local time zone. */
export const getHoliday = (date: Date): Holiday | undefined => {
  const today = addDays(date, 0)
  // Next year is checked too, because New Year's starts on December 31.
  return [today.getFullYear(), today.getFullYear() + 1]
    .flatMap((year) => HOLIDAYS.map((holiday) => ({ holiday, year })))
    .find(({ holiday, year }) => {
      const [first, last] = holiday.dates(year)
      return first <= today && today <= last
    })?.holiday
}
