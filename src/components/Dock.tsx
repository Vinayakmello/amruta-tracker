import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { all, CATEGORIES, OVERVIEW, type Metric } from '@/lib/metrics'
import { cn } from 'cn'

const CAT_ICON: Record<string, string> = {
  Overview: '🏠', Thyroid: '🦋', Diabetes: '🩸', Blood: '🔴', Iron: '🧲', Vitamins: '💊',
  Lipids: '🧈', Liver: '🟤', Kidney: '🫘', Hormones: '🧬', Urine: '🧪', Immunology: '🛡️',
  Imaging: '🩻', Eye: '👁️',
}

const RANK = { alert: 0, mild: 1, info: 2, ok: 3 } as const
function deviation(m: Metric) {
  if (m.val == null) return 0
  const last = m.hist?.[m.hist.length - 1]
  const lo = last?.[2] ?? m.lo, hi = last?.[3] ?? m.hi
  if (lo != null && m.val < lo) return (lo - m.val) / (Math.abs(lo) || 1)
  if (hi != null && m.val > hi) return (m.val - hi) / (Math.abs(hi) || 1)
  return 0
}
// Most severe first: red (largest deviation) → amber → neutral → green
const bySeverity = (a: Metric, b: Metric) =>
  RANK[a.state] - RANK[b.state] || deviation(b) - deviation(a) || a.index - b.index

/** Keep the selected tab centred in its row. Animates when moving within the same list,
 *  snaps instantly when the list itself changed (new category) or on first paint. */
function useCenter(active: string | number, listKey: string = '') {
  const ref = useRef<HTMLDivElement>(null)
  const last = useRef<string | null>(null)
  useEffect(() => {
    const row = ref.current
    const el = row?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!row || !el) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const sameList = last.current === listKey
    last.current = listKey
    // offsetLeft is relative to the nearest positioned ancestor, not the row — measure against the row itself
    const elLeft = el.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft
    const max = row.scrollWidth - row.clientWidth
    const left = Math.max(0, Math.min(max, elLeft - (row.clientWidth - el.offsetWidth) / 2))
    row.scrollTo({ left, behavior: reduce || !sameList ? 'auto' : 'smooth' })
  }, [active, listKey])
  return ref
}

export function Dock({ active, onGo }: { active: number; onGo: (i: number) => void }) {
  const cat = all[active].cat
  const catsRef = useCenter(cat)
  const tabsRef = useCenter(active, cat)
  // Most severe first (red flags lead); swiping still follows page order
  const inCat = all.filter(m => m.cat === cat).sort(bySeverity)

  return (
    <nav aria-label="Metric navigation" className="bg-card z-10 border-t pt-2 pb-[calc(10px+env(safe-area-inset-bottom))]">
      <div ref={catsRef} role="tablist" aria-label="Categories" className="no-scrollbar mb-2 flex gap-2 overflow-x-auto px-4">
        {CATEGORIES.map(c => (
          <Button
            key={c} role="tab" aria-selected={c === cat} size="sm" variant={c === cat ? 'default' : 'ghost'}
            className="min-h-9 shrink-0 gap-1.5 rounded-full px-3 text-[13px] font-bold transition-transform duration-150 ease-out active:scale-[0.97]"
            onClick={() => onGo(all.findIndex(m => m.cat === c))}
          >
            <span aria-hidden>{CAT_ICON[c] ?? '📋'}</span>
            {c}
          </Button>
        ))}
      </div>
      {cat !== OVERVIEW && <div ref={tabsRef} role="tablist" aria-label="Metrics in category" className="no-scrollbar flex gap-2 overflow-x-auto px-4">
        {inCat.map(m => (
          <Button
            key={m.index} role="tab" aria-selected={m.index === active} variant={m.index === active ? 'default' : 'outline'}
            className={cn('min-h-11 shrink-0 gap-2 rounded-xl px-3.5 text-[13px] font-bold transition-transform duration-150 ease-out active:scale-[0.97]')}
            onClick={() => onGo(m.index)}
          >
            {<i className="size-[7px] rounded-full" style={{ background: `var(--${m.state})` }} />}
            {m.name}
          </Button>
        ))}
      </div>}
    </nav>
  )
}
