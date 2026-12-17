import { ChevronRightIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SourceLinks } from '@/components/SourceLinks'
import { ALL_SOURCES } from '@/data/sources'
import { metrics, valueText as valueOf, type State } from '@/lib/metrics'
import { cn } from 'cn'

const count = (s: State) => metrics.filter(m => m.state === s).length

function FlagList({ state, onGo }: { state: State; onGo: (i: number) => void }) {
  return (
    <ul className="flex flex-col gap-2">
      {metrics.filter(m => m.state === state).map(m => (
        <li key={m.index}>
          <button
            onClick={() => onGo(m.index)}
            className="bg-muted/40 hover:bg-muted/70 grid w-full grid-cols-[8px_1fr_auto] items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-[transform,background-color] duration-150 ease-out active:scale-[0.97]"
          >
            <i className="size-2 rounded-full" style={{ background: `var(--${state})` }} />
            <span>
              <b className="text-sm leading-tight font-bold">{m.name}</b>
              <small className="text-muted-foreground mt-0.5 block text-xs font-semibold">{m.cat} · {m.pill}</small>
            </span>
            <em className="text-sm font-extrabold whitespace-nowrap not-italic tabular-nums" style={{ color: `var(--${state})` }}>{valueOf(m)}</em>
          </button>
        </li>
      ))}
    </ul>
  )
}

export function Overview({ onGo, onFlags, live }: { onGo: (i: number) => void; onFlags: () => void; live: boolean }) {
  const stats: [State, string][] = [['ok', 'In range'], ['mild', 'Slightly off'], ['alert', 'Flagged'], ['info', 'Recorded']]
  return (
    <div className={cn('flex flex-col gap-3.5 px-5 pt-2 pb-8', live && 'is-live')}>
      <div className="rise" style={{ '--i': 0 } as React.CSSProperties}>
        <div className="text-muted-foreground mb-1.5 text-xs font-bold tracking-[0.08em] uppercase">Latest results</div>
        <h1 className="text-[26px] leading-[1.15] font-extrabold tracking-tight">Overview</h1>
      </div>
      <div className="rise grid grid-cols-4 gap-2" style={{ '--i': 1 } as React.CSSProperties}>
        {stats.map(([s, label]) => (
          <Card key={s} className="gap-0 py-3">
            <CardContent className="px-2.5">
              <b className={cn('block text-3xl leading-none font-extrabold tracking-tight', s === 'ok' ? 'text-ok' : s === 'mild' ? 'text-mild' : s === 'info' ? 'text-info' : 'text-alert')}>{count(s)}</b>
              <span className="text-muted-foreground text-[11px] font-semibold">{label}</span>
            </CardContent>
          </Card>
        ))}
      </div>
      <button
        onClick={onFlags}
        className="rise bg-alert/10 border-alert/30 flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-transform duration-150 ease-out active:scale-[0.97]"
        style={{ '--i': 2 } as React.CSSProperties}
      >
        <span>
          <b className="text-alert block text-sm font-extrabold">{count('alert')} red flags to review</b>
          <small className="text-muted-foreground text-xs font-semibold">Newest reports first</small>
        </span>
        <ChevronRightIcon className="text-alert size-5 shrink-0" aria-hidden="true" />
      </button>
      <Card className="rise gap-0 py-4" style={{ '--i': 3 } as React.CSSProperties}>
        <CardHeader className="px-4 pb-3"><CardTitle className="text-muted-foreground text-xs font-bold tracking-[0.08em] uppercase">Slightly outside / worth watching</CardTitle></CardHeader>
        <CardContent className="px-4"><FlagList state="mild" onGo={onGo} /></CardContent>
      </Card>
      <Card className="rise gap-0 py-4" style={{ '--i': 4 } as React.CSSProperties}>
        <CardHeader className="px-4 pb-2"><CardTitle className="text-muted-foreground text-xs font-bold tracking-[0.08em] uppercase">All original reports</CardTitle></CardHeader>
        <CardContent className="px-4"><SourceLinks links={ALL_SOURCES} /></CardContent>
      </Card>
      <p className="text-muted-foreground/70 rise px-0.5 text-xs leading-normal" style={{ '--i': 5 } as React.CSSProperties}>
        Swipe left to move through every metric. This is a structured transcription of the supplied reports (Aug 2025 – Dec 2026), not a diagnosis. Confirm important results against the original reports and discuss them with the treating clinician.
      </p>
    </div>
  )
}
