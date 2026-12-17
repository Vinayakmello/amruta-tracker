import { useCallback, useState } from 'react'
import { MetricsTab } from '@/components/MetricsTab'
import { Prescription } from '@/components/Prescription'
import { RedFlags } from '@/components/RedFlags'
import { all, metrics } from '@/lib/metrics'
import { cn } from 'cn'

type Tab = 'overview' | 'flags' | 'rx'
const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'flags', label: 'Red flags' },
  { id: 'rx', label: 'Prescription' },
]
const flagCount = metrics.filter(m => m.state === 'alert').length

const fromHash = (): { tab: Tab; index: number } => {
  const h = location.hash.slice(1)
  if (h === 'flags' || h === 'rx') return { tab: h, index: 0 }
  const n = parseInt(h, 10)
  return { tab: 'overview', index: Number.isFinite(n) ? Math.max(0, Math.min(all.length - 1, n)) : 0 }
}

export function App() {
  const [init] = useState(fromHash)
  const [tab, setTab] = useState<Tab>(init.tab)
  const [index, setIndex] = useState(init.index)

  const [mountKey, setMountKey] = useState(0) // bump to remount the carousel at `index`

  const choose = useCallback((t: Tab) => {
    if (t === 'overview') {
      // Overview tab always lands on the Overview slide, even from a metric page
      setIndex(0)
      setMountKey(k => k + 1)
      history.replaceState(null, '', '#0')
    } else history.replaceState(null, '', '#' + t)
    setTab(t)
  }, [])

  const onActive = useCallback((i: number) => {
    setIndex(i)
    history.replaceState(null, '', '#' + i)
  }, [])

  const openMetric = useCallback((i: number) => {
    setIndex(i)
    setMountKey(k => k + 1)
    setTab('overview')
    history.replaceState(null, '', '#' + i)
  }, [])

  const label = tab === 'overview' ? (index === 0 ? 'Overview' : `${index} / ${all.length - 1}`) : tab === 'flags' ? `${flagCount} flagged` : 'Prescription'

  return (
    <div className="bg-background mx-auto grid h-dvh w-[min(560px,100vw)] grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)] overflow-hidden pt-[env(safe-area-inset-top)] sm:my-4 sm:h-[min(920px,calc(100dvh-32px))] sm:rounded-[28px] sm:border sm:shadow-lg">
      <header className="flex items-center justify-between px-5 pt-3 pb-2">
        <div className="flex items-center gap-2 text-sm font-bold tracking-tight">
          <span className="bg-primary size-2 rounded-full" />Amruta · Health
        </div>
        <div className="text-muted-foreground text-[13px] font-semibold tabular-nums" aria-live="polite">{label}</div>
      </header>

      <div role="tablist" aria-label="Sections" className="bg-muted mx-5 mb-2 grid grid-cols-3 gap-1 rounded-2xl p-1">
        {TABS.map(t => (
          <button
            key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="panel" onClick={() => choose(t.id)}
            className={cn(
              'focus-visible:ring-ring/50 flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-[13px] font-bold transition-[transform,background-color,color,box-shadow] duration-150 ease-out outline-none focus-visible:ring-3 active:scale-[0.97]',
              tab === t.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground',
            )}
          >
            {t.label}
            {t.id === 'flags' && <span className="bg-alert/15 text-alert min-w-5 rounded-full px-1.5 text-[11px] leading-5 font-extrabold tabular-nums">{flagCount}</span>}
          </button>
        ))}
      </div>

      <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-h-0 min-w-0">
        {tab === 'overview' && <MetricsTab key={mountKey} start={index} onActive={onActive} onFlags={() => choose('flags')} />}
        {tab === 'flags' && <RedFlags onOpenMetric={openMetric} />}
        {tab === 'rx' && <Prescription />}
      </div>
    </div>
  )
}

export default App
