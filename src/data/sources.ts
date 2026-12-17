import { D } from '@/data/metrics'

/** Dates below are sample-collection dates (same convention as the metrics). */
/** Original report files live in public/reports/ and are opened as-is (PDF viewer or image). */
const BASE = `${import.meta.env.BASE_URL}reports/`

export interface SourceLink {
  label: string
  date: string
  href: string
}

interface Src { file: string; lab: string; what: string; date: string }

const SRC = {
  orangeOct4: { file: 'orange-2026-10-04-full-body.pdf', lab: 'Orange Health', what: 'Full body checkup', date: D.o4 },
  orangeOct25: { file: 'orange-2026-10-25-iron.pdf', lab: 'Orange Health', what: 'Iron profile & ferritin', date: D.o25 },
  orangeDec4: { file: 'orange-2026-12-04-hba1c-thyroid.pdf', lab: 'Orange Health', what: 'HbA1c & thyroid', date: D.d4 },
  aartiLab30: { file: 'aarti-2026-10-30-lab-report.pdf', lab: 'Aarti', what: 'Lab report', date: D.o28 },
  aartiLupus: { file: 'aarti-2026-10-29-lupus-drvvt.pdf', lab: 'Aarti', what: 'Lupus anticoagulant (dRVVT)', date: D.o29 },
  aartiApl: { file: 'aarti-2026-10-29-antiphospholipid.pdf', lab: 'Aarti', what: 'Antiphospholipid antibodies', date: D.o29 },
  aartiB2m: { file: 'aarti-2026-10-29-b2-microglobulin.pdf', lab: 'Aarti', what: 'β2-microglobulin', date: D.o28 },
  aartiUrine: { file: 'aarti-2026-10-30-urine-culture.pdf', lab: 'Aarti', what: 'Urine culture', date: D.o28 },
  aartiThyroidUsg: { file: 'aarti-2026-10-28-thyroid-usg.pdf', lab: 'Aarti', what: 'Thyroid ultrasound', date: D.o28 },
  cansCbc: { file: 'cans-2026-11-02-cbc-esr-crp.pdf', lab: 'CANS', what: 'CBC, ESR & CRP', date: D.n2 },
  cansFlow: { file: 'cans-2026-11-04-flow-cytometry.pdf', lab: 'CANS', what: 'Flow cytometry (CD3/CD19/CD56)', date: D.n2 },
  cansAmh: { file: 'cans-2026-11-02-amh.pdf', lab: 'CANS', what: 'AMH', date: D.n2 },
  cansB12: { file: 'cans-2026-11-02-vitamin-b12.jpg', lab: 'CANS', what: 'Vitamin B12', date: D.n2 },
  cansVitD: { file: 'cans-2026-11-02-vitamin-d-1-25.jpg', lab: 'CANS', what: '1,25-dihydroxy vitamin D', date: D.n2 },
  nisarg: { file: 'nisarg-2026-11-02-usg-abdomen-pelvis.pdf', lab: 'Nisarg', what: 'Abdomen & pelvis ultrasound', date: D.n2 },
  tenet: { file: 'tenet-2025-08-24-diabetes-antibodies.pdf', lab: 'Tenet', what: 'Diabetes antibodies & C-peptide', date: D.a25 },
  apple: { file: 'apple-2026-04-03-eye-checkup.jpg', lab: 'Apple Clinic', what: 'Earlier eye check-up', date: '2026-04-03' },
} satisfies Record<string, Src>
type Id = keyof typeof SRC

const eyePages: SourceLink[] = [1, 2, 3, 4].map(n => ({
  label: `Narayana Nethralaya · Eye report · page ${n}`,
  date: D.n10,
  href: `${BASE}narayana-2026-11-10-eye-${n}.jpg`,
}))

const link = (id: Id, page?: number): SourceLink => {
  const s = SRC[id]
  return {
    label: `${s.lab} · ${s.what}`,
    date: s.date,
    // #page works in desktop browsers' built-in PDF viewers; harmless where unsupported
    href: `${BASE}${s.file}${page && s.file.endsWith('.pdf') ? `#page=${page}` : ''}`,
  }
}

/** First page of each section inside the 19-page Orange Health full body checkup (4 Oct 2026). */
const ORANGE_OCT4_PAGE: Record<string, number> = {
  Blood: 2, Vitamins: 5, Lipids: 6, Liver: 8, Diabetes: 10, Kidney: 12, Urine: 13, Thyroid: 17,
}

function resolve(cat: string, name: string, date: string): SourceLink[] {
  switch (date) {
    case D.a25: return [link('tenet')]
    case D.o4: return [link('orangeOct4', ORANGE_OCT4_PAGE[cat])]
    case D.o25: return [link('orangeOct25')]
    case D.o28:
      if (cat === 'Imaging') return [link('aartiThyroidUsg')]
      if (/culture/i.test(name)) return [link('aartiUrine')]
      if (/microglobulin/i.test(name)) return [link('aartiB2m')]
      return [link('aartiLab30', 2)] // AST, ALT, Free T4, Anti-TPO
    case D.o29:
      if (/dRVVT|Lupus/i.test(name)) return [link('aartiLab30', 1), link('aartiLupus')]
      // Anti-cardiolipin IgM is the only APLA item on page 3 of the combined report
      return [link('aartiApl'), link('aartiLab30', /cardiolipin IgM/i.test(name) ? 3 : 2)]
    case D.n2:
      if (cat === 'Vitamins') return [link(/1,25/.test(name) ? 'cansVitD' : 'cansB12')]
      if (cat === 'Hormones') return [link('cansAmh')]
      if (cat === 'Imaging') return [link('nisarg')]
      if (cat === 'Immunology') return [link('cansFlow')]
      return [link('cansCbc')]
    case D.n4: return [link('cansFlow')]
    case D.d4: return [link('orangeDec4', cat === 'Thyroid' ? 3 : 2)]
    case D.n10:
      // The April Apple Clinic note only covers vision, pupils, lens, anterior segment and fundus
      return /^(Distance vision|Fundus|Pupils|Lens|Anterior chamber)/.test(name) ? [...eyePages, link('apple')] : eyePages
    default: return []
  }
}

/** Original report(s) behind a metric — one per reading date, de-duplicated, oldest first. */
export function sourcesFor(cat: string, name: string, dates: string[]): SourceLink[] {
  const seen = new Set<string>()
  const out: SourceLink[] = []
  for (const d of dates) {
    for (const l of resolve(cat, name, d)) {
      if (!seen.has(l.href)) { seen.add(l.href); out.push(l) }
    }
  }
  return out
}

/** Every source file, newest first — shown on the Overview screen. */
export const ALL_SOURCES: SourceLink[] = [
  ...(Object.keys(SRC) as Id[]).map(id => link(id)).filter(l => !l.href.includes('apple-')),
  ...eyePages,
  link('apple'),
].sort((a, b) => b.date.localeCompare(a.date))
