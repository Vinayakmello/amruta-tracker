import { ChevronRightIcon } from 'lucide-react'
import { fmtDate, metrics, valueText } from '@/lib/metrics'

// Newest report first (dates are ISO-like, so string compare sorts correctly)
const flagged = metrics.filter(m => m.state === 'alert').sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '') || a.index - b.index)

export function RedFlags({ onOpenMetric }: { onOpenMetric: (i: number) => void }) {
  return (
    <div className="no-scrollbar is-live h-full overflow-y-auto">
      <div className="flex flex-col gap-3 px-5 pt-2 pb-8">
        <div className="rise" style={{ '--i': 0 } as React.CSSProperties}>
          <div className="text-muted-foreground mb-1.5 text-xs font-bold tracking-[0.08em] uppercase">To fix · discuss with clinician</div>
          <h1 className="text-[26px] leading-[1.15] font-extrabold tracking-tight">Red flags</h1>
        </div>
        {flagged.map((m, i) => (
          <button
            key={m.index} onClick={() => onOpenMetric(m.index)}
            className="rise bg-card flex flex-col gap-2.5 rounded-2xl border p-4 text-left transition-transform duration-150 ease-out active:scale-[0.97]"
            style={{ '--i': i + 1 } as React.CSSProperties}
          >
            <div className="grid w-full grid-cols-[8px_1fr_auto_16px] items-center gap-3">
              <i className="bg-alert size-2 rounded-full" />
              <span>
                <b className="text-[15px] leading-tight font-bold">{m.name}</b>
                <small className="text-muted-foreground mt-0.5 block text-xs font-semibold">{m.cat} · {m.pill}</small>
                {m.date && <small className="text-muted-foreground/80 mt-0.5 block text-xs font-medium whitespace-nowrap">Reported {fmtDate(m.date)}</small>}
              </span>
              <em className="text-alert text-sm font-extrabold whitespace-nowrap not-italic tabular-nums">{valueText(m)}</em>
              <ChevronRightIcon className="text-muted-foreground size-4" aria-hidden="true" />
            </div>
            {m.note && <p className="text-muted-foreground text-[13px] leading-snug">{m.note}</p>}
          </button>
        ))}
      </div>
    </div>
  )
}
