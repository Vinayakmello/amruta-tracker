import { useCallback, useEffect, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import { Dock } from '@/components/Dock'
import { MetricSlide } from '@/components/MetricSlide'
import { Overview } from '@/components/Overview'
import { all } from '@/lib/metrics'

export function MetricsTab({ start, onActive, onFlags }: { start: number; onActive: (i: number) => void; onFlags: () => void }) {
  const [api, setApi] = useState<CarouselApi>()
  const [initial] = useState(start)
  const [active, setActive] = useState(start)
  const [seen, setSeen] = useState<Set<number>>(() => new Set([start]))

  useEffect(() => {
    if (!api) return
    const onSelect = () => {
      const i = api.selectedScrollSnap()
      setActive(i)
      onActive(i)
      setSeen(s => (s.has(i) ? s : new Set(s).add(i)))
    }
    onSelect()
    api.on('select', onSelect)
    return () => { api.off('select', onSelect) }
  }, [api, onActive])

  const go = useCallback((i: number) => {
    if (!api) return
    const far = Math.abs(i - api.selectedScrollSnap()) > 2
    api.scrollTo(i, far || matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [api])

  return (
    <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto]">
      <main className="relative min-h-0">
        <Carousel
          setApi={setApi}
          opts={{ startIndex: initial, duration: 22, containScroll: false }}
          className="h-full [&_[data-slot=carousel-content]]:h-full"
        >
          <CarouselContent className="ml-0 h-full">
            {all.map(m => (
              <CarouselItem key={m.index} className="no-scrollbar h-full overflow-y-auto pl-0" aria-label={m.name}>
                {Math.abs(m.index - active) <= 1 && (m.kind === 'overview' ? <Overview onGo={go} onFlags={onFlags} live={seen.has(0)} /> : <MetricSlide m={m} live={seen.has(m.index)} />)}
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        <Button variant="outline" size="icon-sm" aria-label="Previous metric" disabled={active === 0} onClick={() => api?.scrollPrev()}
          className="edge-btn absolute top-1/2 left-2.5 hidden -translate-y-1/2 rounded-full">
          <ChevronLeftIcon />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Next metric" disabled={active === all.length - 1} onClick={() => api?.scrollNext()}
          className="edge-btn absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded-full">
          <ChevronRightIcon />
        </Button>
      </main>
      <Dock active={active} onGo={go} />
    </div>
  )
}
