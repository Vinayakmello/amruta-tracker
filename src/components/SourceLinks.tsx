import { ExternalLinkIcon, FileTextIcon } from 'lucide-react'
import { fmtDate } from '@/lib/metrics'
import type { SourceLink } from '@/data/sources'

/** Plain hyperlinks to the original report files. Opens in a new tab (PDF viewer / image). */
export function SourceLinks({ links }: { links: SourceLink[] }) {
  if (!links.length) return null
  return (
    <ul className="flex flex-col gap-2.5">
      {links.map(l => (
        <li key={l.href}>
          <a
            href={l.href} target="_blank" rel="noopener noreferrer"
            className="text-primary focus-visible:ring-ring/50 group inline-flex min-h-11 items-center gap-2.5 rounded-md text-[15px] font-semibold transition-transform duration-150 ease-out outline-none focus-visible:ring-3 active:scale-[0.97]"
          >
            <FileTextIcon className="size-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="underline decoration-1 underline-offset-4">{l.label}</span>
              <small className="text-muted-foreground mt-0.5 block text-xs font-medium">{fmtDate(l.date)}</small>
            </span>
            <ExternalLinkIcon className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  )
}
