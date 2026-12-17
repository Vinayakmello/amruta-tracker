import { CalendarIcon, ExternalLinkIcon, FileTextIcon, StethoscopeIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { PRESCRIPTIONS } from '@/data/prescriptions'
import { fmtDate } from '@/lib/metrics'

const BASE = `${import.meta.env.BASE_URL}reports/`
const sorted = [...PRESCRIPTIONS].sort((a, b) => b.date.localeCompare(a.date))
const eyebrow = 'text-muted-foreground text-[11px] font-bold tracking-[0.08em] uppercase'

export function Prescription() {
  return (
    <div className="no-scrollbar is-live h-full overflow-y-auto">
      <div className="flex flex-col gap-3.5 px-5 pt-2 pb-8">
        <div className="rise" style={{ '--i': 0 } as React.CSSProperties}>
          <div className="text-muted-foreground mb-1.5 text-xs font-bold tracking-[0.08em] uppercase">Medicines & advice</div>
          <h1 className="text-[26px] leading-[1.15] font-extrabold tracking-tight">Prescription</h1>
        </div>

        {sorted.map((p, i) => (
          <Card key={p.file} className="rise gap-0 py-0" style={{ '--i': i + 1 } as React.CSSProperties}>
            <CardContent className="flex flex-col gap-4 p-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-start gap-2.5">
                  <StethoscopeIcon className="text-muted-foreground mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <div>
                    <b className="text-base leading-tight font-extrabold">{p.doctor}</b>
                    <small className="text-muted-foreground mt-0.5 block text-xs font-semibold">{p.role} · {p.clinic}</small>
                  </div>
                </div>
                <div className="text-muted-foreground flex items-center gap-2.5 text-[13px] font-semibold">
                  <CalendarIcon className="size-4 shrink-0" aria-hidden="true" />{fmtDate(p.date)}
                </div>
              </div>

              <div>
                <h2 className={eyebrow + ' mb-2'}>Medicines</h2>
                <ul className="flex flex-col gap-2">
                  {p.medicines.map(m => (
                    <li key={m.name} className="bg-muted/40 grid grid-cols-[1fr_auto] items-start gap-3 rounded-xl border px-3.5 py-2.5">
                      <span>
                        <b className="text-[15px] leading-tight font-bold">{m.name}{m.dose && <span className="text-muted-foreground font-semibold"> · {m.dose}</span>}</b>
                        {m.generic && <small className="text-muted-foreground block text-xs font-medium">{m.generic}</small>}
                        {m.note && <small className="text-muted-foreground block text-xs font-medium">{m.note}</small>}
                      </span>
                      <span className="text-right">
                        <b className="block text-sm font-extrabold whitespace-nowrap tabular-nums">{m.schedule}</b>
                        <small className="text-muted-foreground text-xs font-semibold whitespace-nowrap">{m.duration}</small>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-muted-foreground mt-1.5 text-[11px] font-medium">Morning – afternoon – night</p>
              </div>

              {p.advice && (
                <div>
                  <h2 className={eyebrow + ' mb-1.5'}>Advice</h2>
                  <ul className="text-sm leading-snug">
                    {p.advice.map(a => <li key={a} className="flex gap-2 py-0.5"><span className="text-muted-foreground" aria-hidden="true">•</span>{a}</li>)}
                  </ul>
                </div>
              )}

              <div>
                <h2 className={eyebrow + ' mb-1'}>Follow-up</h2>
                <p className="text-sm leading-snug">{p.followUp}</p>
              </div>

              <a
                href={BASE + p.file} target="_blank" rel="noopener noreferrer"
                className="text-primary focus-visible:ring-ring/50 inline-flex min-h-11 w-fit items-center gap-2.5 rounded-md text-[15px] font-semibold transition-transform duration-150 ease-out outline-none focus-visible:ring-3 active:scale-[0.97]"
              >
                <FileTextIcon className="size-4 shrink-0" aria-hidden="true" />
                <span className="underline decoration-1 underline-offset-4">View prescription</span>
                <ExternalLinkIcon className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
              </a>
            </CardContent>
          </Card>
        ))}
        <p className="text-muted-foreground/70 px-0.5 text-xs leading-normal">Transcribed from the original prescriptions — confirm names and doses against them. Follow the prescriber’s instructions.</p>
      </div>
    </div>
  )
}
