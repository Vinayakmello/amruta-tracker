import { CATS, METRICS, type Point, type RawMetric, type State } from '@/data/metrics'

export type { State }
export const OVERVIEW = 'Overview'
export const CATEGORIES = [OVERVIEW, ...CATS]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const fmtDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return d ? `${d} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${y}`
}
export const fmtShort = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return d ? `${d} ${MONTHS[m - 1]}` : `${MONTHS[m - 1]} ${String(y).slice(2)}`
}
export const fmtNum = (v: number | string) =>
  typeof v === 'string' ? v : Number.isInteger(v) ? v.toLocaleString('en-US') : String(v)
const rangeNum = (v: number) => (Number.isInteger(v) ? v.toLocaleString('en-US') : String(v))

function classify(v: number, lo: number | null, hi: number | null): { state: State; dir: 'low' | 'high' | '' } {
  if (lo != null && v < lo) return { state: Math.abs((lo - v) / (lo || 1)) <= 0.25 ? 'mild' : 'alert', dir: 'low' }
  if (hi != null && v > hi) return { state: Math.abs((v - hi) / (hi || 1)) <= 0.25 ? 'mild' : 'alert', dir: 'high' }
  return { state: 'ok', dir: '' }
}
export const pointState = (p: Point, lo: number | null, hi: number | null) =>
  classify(Number(p[1]), p[2] ?? lo, p[3] ?? hi).state

function pillLabel(state: State, dir: string, label?: string) {
  if (label) return label
  if (state === 'ok') return 'In range'
  if (state === 'info') return 'Recorded'
  if (state === 'mild') return `Slightly ${dir || 'off'}`
  return dir === 'low' ? 'Low' : dir === 'high' ? 'High' : 'Flagged'
}

export interface Metric {
  index: number
  kind: 'num' | 'txt' | 'pair' | 'overview'
  cat: string
  name: string
  state: State
  pill: string
  date?: string
  note?: string
  refText: string
  hasRange: boolean
  // numeric
  unit?: string
  lo?: number | null
  hi?: number | null
  val?: number
  valText?: string
  display?: string
  hist?: Point[]
  st?: State
  // text / pair
  result?: string
  pairs?: [string, string][]
}

function build(m: RawMetric): Omit<Metric, 'index'> {
  if (m.kind === 'num') {
    const latest = m.hist[m.hist.length - 1]
    const val = Number(latest[1])
    const c = classify(val, m.lo, m.hi)
    const state = m.st ?? c.state
    const u = m.unit ? ` ${m.unit}` : ''
    const refText =
      m.ref ??
      (m.lo != null && m.hi != null ? `${rangeNum(m.lo)} – ${rangeNum(m.hi)}${u}`
        : m.hi != null ? `< ${rangeNum(m.hi)}${u}`
        : m.lo != null ? `> ${rangeNum(m.lo)}${u}`
        : 'No reference range listed in report')
    return {
      kind: 'num', cat: m.cat, name: m.name, unit: m.unit, lo: m.lo, hi: m.hi, hist: m.hist, st: m.st, display: m.display,
      val, valText: m.display ?? fmtNum(latest[1]), date: latest[0], state, pill: pillLabel(state, c.dir, m.label),
      note: m.note ?? (state === 'ok' ? 'Within range.' : ''), refText,
      hasRange: m.lo != null || m.hi != null || !!m.ref,
    }
  }
  const hasRange = !/no reference|listed in report/i.test(m.ref)
  return {
    kind: m.kind, cat: m.cat, name: m.name, state: m.st, pill: pillLabel(m.st, '', m.label), date: m.date, note: m.note,
    refText: m.ref, hasRange, ...(m.kind === 'txt' ? { result: m.result } : { pairs: m.pairs }),
  }
}

export const metrics: Metric[] = METRICS.map((m, i) => ({ index: i + 1, ...build(m) }))
export const all: Metric[] = [
  { index: 0, kind: 'overview', cat: OVERVIEW, name: OVERVIEW, state: 'info', pill: '', refText: '', hasRange: false },
  ...metrics,
]

export const valueText = (m: Metric) =>
  m.kind === 'num' ? `${m.valText}${m.unit ? ' ' + m.unit : ''}` : m.kind === 'pair' ? m.pairs!.map(p => p[1]).join(' · ') : m.result!
export const flagKey = (m: Metric) => `${m.cat}/${m.name}`
