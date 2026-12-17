import type { Metric } from '@/lib/metrics'
import { fmtNum } from '@/lib/metrics'

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export function Gauge({ m }: { m: Metric }) {
  const { lo, hi, val } = m
  if (val == null || (lo == null && hi == null)) return null
  const span = lo != null && hi != null ? hi - lo : Math.abs((lo ?? hi) as number) || 1
  let min = lo != null ? lo - span * 0.7 : 0
  let max = hi != null ? hi + span * 0.7 : (lo as number) + span * 1.1
  if (lo == null) min = Math.min(0, val - span * 0.2)
  if (val < min) min = val - span * 0.15
  if (val > max) max = val + span * 0.15
  if (min < 0 && Math.min(lo ?? 0, val) >= 0) min = 0
  const pos = (v: number) => clamp(((v - min) / (max - min)) * 100, 0, 100)
  const zl = lo != null ? pos(lo) : 0
  const zr = hi != null ? pos(hi) : 100

  return (
    <div className="mt-6" aria-hidden="true">
      <div className="bg-muted relative h-2.5 rounded-full">
        <div className="bg-ok/35 absolute inset-y-0 rounded-full" style={{ left: `${zl}%`, width: `${zr - zl}%` }} />
        <div
          className="marker-pop absolute top-1/2 size-5 rounded-full border-[3px] border-card"
          style={{ left: `${pos(val)}%`, background: `var(--${m.state})`, boxShadow: `0 0 0 1px var(--${m.state}), 0 2px 6px rgb(0 0 0 / .25)` }}
        />
      </div>
      <div className="text-muted-foreground relative mt-2 h-4 text-xs font-semibold tabular-nums">
        {lo != null && <span className="absolute -translate-x-1/2" style={{ left: `${clamp(zl, 6, 94)}%` }}>{fmtNum(lo)}</span>}
        {hi != null && <span className="absolute -translate-x-1/2" style={{ left: `${clamp(zr, 6, 94)}%` }}>{fmtNum(hi)}</span>}
      </div>
    </div>
  )
}
