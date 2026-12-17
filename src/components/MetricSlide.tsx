import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Gauge } from '@/components/Gauge'
import { HistoryChart } from '@/components/HistoryChart'
import { SourceLinks } from '@/components/SourceLinks'
import { sourcesFor } from '@/data/sources'
import { fmtDate, type Metric, type State } from '@/lib/metrics'
import { cn } from 'cn'

export const stateClass: Record<State, string> = {
  ok: 'bg-ok/12 text-ok',
  mild: 'bg-mild/15 text-mild',
  alert: 'bg-alert/12 text-alert',
  info: 'bg-info/12 text-info',
}

export function StatusBadge({ state, children }: { state: State; children: React.ReactNode }) {
  return (
    <Badge className={cn('h-7 gap-1.5 px-3 text-[13px] font-bold', stateClass[state])}>
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </Badge>
  )
}

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-muted-foreground text-xs font-bold tracking-[0.08em] uppercase">{children}</h3>
)

export function MetricSlide({ m, live }: { m: Metric; live: boolean }) {
  const n = m.hist?.length ?? 0
  const sources = sourcesFor(m.cat, m.name, m.hist ? m.hist.map(p => p[0]) : m.date ? [m.date] : [])
  return (
    <div className={cn('flex flex-col gap-3.5 px-5 pt-2 pb-8', live && 'is-live')}>
      <div className="rise" style={{ '--i': 0 } as React.CSSProperties}>
        <div className="text-muted-foreground mb-1.5 text-xs font-bold tracking-[0.08em] uppercase">{m.cat}</div>
        <h1 className="text-[26px] leading-[1.15] font-extrabold tracking-tight text-balance">{m.name}</h1>
      </div>

      <Card className="rise gap-0 rounded-[22px] py-5 shadow-sm" style={{ '--i': 1 } as React.CSSProperties}>
        <CardContent className="px-5">
          {m.kind === 'num' && (
            <div className="flex flex-wrap items-baseline gap-x-2.5">
              <span className="text-[clamp(56px,17vw,84px)] leading-none font-extrabold tracking-[-0.04em] tabular-nums">{m.valText}</span>
              {m.unit && <span className="text-muted-foreground text-lg font-bold">{m.unit}</span>}
            </div>
          )}
          {m.kind === 'txt' && (
            <span className="block text-[clamp(30px,9vw,40px)] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance">{m.result}</span>
          )}
          {m.kind === 'pair' && (
            <div className="grid grid-cols-2 gap-3">
              {m.pairs!.map(([k, v]) => (
                <div key={k} className="bg-muted/50 min-w-0 rounded-xl border px-3.5 py-3">
                  <small className="text-muted-foreground mb-1 block text-xs font-bold tracking-[0.06em] uppercase">{k}</small>
                  <b className="block text-[clamp(22px,7vw,32px)] leading-[1.1] font-extrabold tracking-tight [overflow-wrap:anywhere]">{v}</b>
                </div>
              ))}
            </div>
          )}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <StatusBadge state={m.state}>{m.pill}</StatusBadge>
            {m.date && <span className="text-muted-foreground text-[13px] font-semibold">{fmtDate(m.date)}</span>}
          </div>
          {m.kind === 'num' && !m.display && <Gauge m={m} />}
        </CardContent>
      </Card>

      <div
        className={cn('rise flex flex-col gap-1 rounded-2xl px-4 py-3.5', m.hasRange ? 'bg-ok/12' : 'bg-muted/50 border')}
        style={{ '--i': 2 } as React.CSSProperties}
      >
        <Eyebrow>{m.hasRange ? 'Ideal range' : 'Reference'}</Eyebrow>
        <b className={cn('leading-tight font-extrabold tracking-tight', m.hasRange ? 'text-xl' : 'text-muted-foreground text-[15px] font-bold')}>
          {m.hasRange && m.refText.includes(' · ') ? m.refText.split(' · ')[0] : m.refText}
        </b>
        {m.hasRange && m.refText.includes(' · ') && (
          <span className="text-muted-foreground text-sm leading-snug font-semibold">
            {m.refText.split(' · ').slice(1).map(line => <span key={line} className="block">{line}</span>)}
          </span>
        )}
      </div>

      {m.kind === 'num' && (
        <Card className="rise gap-0 py-4" style={{ '--i': 3 } as React.CSSProperties}>
          <CardHeader className="px-4 pb-1">
            <CardTitle><Eyebrow>History{n > 1 ? ` · ${n} readings` : ''}</Eyebrow></CardTitle>
          </CardHeader>
          <CardContent className="px-1">
            <HistoryChart m={m} />
            <div className="text-muted-foreground flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 text-xs font-semibold">
              <span className="whitespace-nowrap"><i className="bg-ok/40 mr-1.5 inline-block h-2 w-3 rounded-sm" />Ideal range</span>
              <span className="whitespace-nowrap">Latest: {fmtDate(m.date!)}</span>
            </div>
            {m.hist!.some(p => (p[2] ?? m.lo) !== m.lo || (p[3] ?? m.hi) !== m.hi) && (
              <p className="text-muted-foreground px-3 pt-2 text-[13px] leading-snug">
                Each dot is coloured against the range printed on its own report; the shaded band shows the latest report’s range.
              </p>
            )}
            {n === 1 && (
              <p className="text-muted-foreground px-3 pt-2 text-[13px] leading-snug">
                Only one reading in the supplied reports. The trend line appears once a second result is added.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {m.note && (
        <Card className="rise gap-0 py-4" style={{ '--i': 4 } as React.CSSProperties}>
          <CardHeader className="px-4 pb-2"><CardTitle><Eyebrow>What the report says</Eyebrow></CardTitle></CardHeader>
          <CardContent className="px-4"><p className="text-muted-foreground text-[15px] leading-normal">{m.note}</p></CardContent>
        </Card>
      )}

      <Card className="rise gap-0 py-4" style={{ '--i': 5 } as React.CSSProperties}>
        <CardHeader className="px-4 pb-1"><CardTitle><Eyebrow>{sources.length > 1 ? 'View original reports' : 'View original report'}</Eyebrow></CardTitle></CardHeader>
        <CardContent className="px-4"><SourceLinks links={sources} /></CardContent>
      </Card>
    </div>
  )
}
