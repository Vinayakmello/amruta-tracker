import { CartesianGrid, LabelList, Line, LineChart, ReferenceArea, XAxis, YAxis } from 'recharts'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import { fmtNum, fmtShort, pointState, type Metric } from '@/lib/metrics'

export function HistoryChart({ m }: { m: Metric }) {
  const hist = m.hist!
  const lo = m.lo ?? null
  const hi = m.hi ?? null
  const rows = hist.map((p, i) => ({
    label: fmtShort(p[0]),
    v: Number(p[1]),
    text: m.display && i === hist.length - 1 ? m.display : fmtNum(p[1]),
    state: m.st && i === hist.length - 1 ? m.st : pointState(p, lo, hi),
  }))
  const vals = [...rows.map(r => r.v), ...(lo != null ? [lo] : []), ...(hi != null ? [hi] : [])]
  let min = Math.min(...vals)
  let max = Math.max(...vals)
  const pad = (max - min) * 0.3 || Math.abs(max) * 0.2 || 1
  min -= pad
  max += pad
  if (min < 0 && Math.min(...vals) >= 0) min = 0
  const config = { v: { label: m.name, color: 'var(--primary)' } } satisfies ChartConfig

  return (
    <ChartContainer config={config} className="aspect-auto h-[200px] w-full">
      <LineChart data={rows} margin={{ top: 28, right: 28, bottom: 4, left: 28 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} padding={{ left: 8, right: 8 }} />
        <YAxis hide domain={[min, max]} />
        <ReferenceArea
          y1={lo ?? min} y2={hi ?? max}
          fill="var(--ok)" fillOpacity={0.14} stroke="var(--ok)" strokeOpacity={0.5} strokeDasharray="3 4"
          ifOverflow="extendDomain"
        />
        <Line
          dataKey="v" type="linear" stroke="var(--color-v)" strokeWidth={3} isAnimationActive animationDuration={600}
          dot={(props: { cx?: number; cy?: number; index?: number }) => {
            const { cx, cy, index } = props
            return <circle key={index} cx={cx} cy={cy} r={7} fill={`var(--${rows[index ?? 0].state})`} stroke="var(--card)" strokeWidth={3} />
          }}
        >
          <LabelList dataKey="text" position="top" offset={14} className="fill-foreground text-sm font-extrabold" />
        </Line>
      </LineChart>
    </ChartContainer>
  )
}
