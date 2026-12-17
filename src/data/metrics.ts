/* Source: "Medical Reports — Complete Metric-by-Metric Review" (12 source PDFs, Aug 2025–Nov 2026).
   Transcription of supplied records. Not a diagnosis. Ranges are the ones printed in the report;
   where the report lists none, we say so instead of inventing one. */

export type State = 'ok' | 'mild' | 'alert' | 'info'
export type Point = [date: string, value: number | string, lo?: number, hi?: number]

export interface NumOpts { ref?: string; st?: State; label?: string; display?: string }
export interface RawNum extends NumOpts {
  kind: 'num'; cat: string; name: string; unit: string
  lo: number | null; hi: number | null; hist: Point[]; note?: string
}
export interface RawTxt { kind: 'txt'; cat: string; name: string; result: string; ref: string; st: State; note: string; date: string; label?: string }
export interface RawPair { kind: 'pair'; cat: string; name: string; pairs: [string, string][]; ref: string; st: State; note: string; date: string; label?: string }
export type RawMetric = RawNum | RawTxt | RawPair

/* Date convention: every metric date is the SAMPLE COLLECTION date printed on its report
   (not the later reporting date), so all sources are compared on the same basis. */
export const D = { a25: '2025-08', o4: '2026-10-04', o25: '2026-10-25', o28: '2026-10-28', o29: '2026-10-29',
  n2: '2026-11-02', n3: '2026-11-03', n4: '2026-11-04', n10: '2026-11-10', d4: '2026-12-04' }

export const CATS = ['Thyroid', 'Diabetes', 'Blood', 'Iron', 'Vitamins', 'Lipids', 'Liver', 'Kidney', 'Urine', 'Immunology', 'Hormones', 'Imaging', 'Eye']

export const METRICS: RawMetric[] = []

/** numeric: history is [date, value] or [[date, value, lowThatDay?, highThatDay?], ...] oldest → newest */
const n = (cat: string, name: string, unit: string, lo: number | null, hi: number | null,
  hist: Point | Point[], note?: string, o: NumOpts = {}) =>
  METRICS.push({ kind: 'num', cat, name, unit, lo, hi, hist: Array.isArray(hist[0]) ? (hist as Point[]) : [hist as Point], note, ...o })
const t = (cat: string, name: string, result: string, ref: string, st: State, note: string, date: string, o: { label?: string } = {}) =>
  METRICS.push({ kind: 'txt', cat, name, result, ref, st, note, date, ...o })
const p = (cat: string, name: string, pairs: [string, string][], ref: string, st: State, note: string, date: string, o: { label?: string } = {}) =>
  METRICS.push({ kind: 'pair', cat, name, pairs, ref, st, note, date, ...o })

/* ───────── Thyroid ───────── */
n('Thyroid', 'TSH', 'µIU/mL', 0.35, 4.94, [[D.o4, 1.9115], [D.d4, 9.39]],
  'Above range on 4 Dec (9.39), up from 1.9115 on 4 Oct. Anti-TPO was positive (sample 28 Oct). Pregnancy-specific ranges differ. Discuss with the treating clinician.');
n('Thyroid', 'Total T3', 'ng/mL', 0.35, 1.93, [D.o4, 0.96]);
n('Thyroid', 'Total T4', 'µg/dL', 4.87, 11.72, [D.o4, 8.27]);
n('Thyroid', 'Free T4', 'ng/dL', 0.7, 1.48, [[D.o28, 1.25, 0.77, 1.99], [D.d4, 0.95]], 'Within range on both reports (the lab’s range differs slightly between them).');
n('Thyroid', 'Anti-TPO', 'EU/mL', null, 60, [D.o28, 370],
  'Positive thyroid autoantibody; may be seen in autoimmune thyroiditis. Read with thyroid function: TSH was above range on 4 Dec (9.39), while Free T4 was in range on both reports.',
  { ref: 'Negative ≤ 60 · Positive > 60 EU/mL', st: 'alert', label: 'Positive' });

/* ───────── Diabetes ───────── */
n('Diabetes', 'HbA1c', '%', null, 5.7, [[D.o4, 6.8], [D.d4, 6.4]],
  'Latest (4 Dec) is 6.4%, inside the lab’s prediabetes band; the 4 Oct result of 6.8% was above the diabetes cut-off. Interpret with the 2025 GAD-65 positive result and the clinician’s review.',
  { ref: 'Normal < 5.7 · Prediabetes 5.7–6.4 · Diabetes ≥ 6.5 %' });
n('Diabetes', 'Estimated avg glucose', 'mg/dL', null, 117, [[D.o4, 148], [D.d4, 137]],
  'Above lab reference; calculated from HbA1c, reflects approximate average glucose over the preceding 8–12 weeks.', { st: 'mild', label: 'Slightly high' });
n('Diabetes', 'Random glucose', 'mg/dL', 70, 140, [D.o4, 110], 'Within range; a single random result does not negate HbA1c.');
n('Diabetes', 'GAD-65 antibody', 'IU/mL', null, 10, [D.a25, 436],
  'Strongly positive autoimmune marker; endocrinology review warranted. Alone it is not a diagnosis.',
  { ref: 'Negative < 10 · Positive ≥ 10 IU/mL', st: 'alert', label: 'Positive' });
n('Diabetes', 'IA-2 antibody', 'IU/mL', null, 10, [D.a25, 2.38], 'Negative.', { ref: 'Negative < 10 · Positive ≥ 10 IU/mL' });
n('Diabetes', 'Islet cell antibody (ICA)', 'U/mL', null, 28, [D.a25, 25.3], 'Within the negative cut-off, but near the upper limit.', { st: 'mild', label: 'Near cut-off' });
n('Diabetes', 'Fasting C-peptide', 'ng/mL', 1.1, 4.4, [D.a25, 1.19], 'At the lower end of range; reflects endogenous insulin secretion, read with glucose and clinical status.', { st: 'mild', label: 'Low end' });
n('Diabetes', 'Fasting insulin', 'µU/mL', 3.0, 25.0, [D.a25, 3.44], 'At the lower end of range; pair with fasting glucose and context.', { st: 'mild', label: 'Low end' });

/* ───────── Blood (CBC) ───────── */
n('Blood', 'Haemoglobin', 'g/dL', 11.5, 14.5, [[D.o4, 12.9, 12, 15], [D.n2, 13.6]]);
n('Blood', 'RBC count', 'million/cumm', 3.8, 4.8, [[D.o4, 4.71], [D.n2, 4.63]]);
n('Blood', 'PCV / Haematocrit', '%', 36, 46, [[D.o4, 38.9], [D.n2, 36.9]], 'Low end of range.');
n('Blood', 'MCV', 'fL', 82, 100, [[D.o4, 82.5, 83, 101], [D.n2, 79.6]], 'Slightly low; small red cells (microcytosis). Review alongside iron studies and prior CBC.');
n('Blood', 'MCH', 'pg', 27, 32, [[D.o4, 27.4], [D.n2, 29.5]]);
n('Blood', 'MCHC', '%', 32, 35, [[D.o4, 33.2, 31.5, 34.5], [D.n2, '37.0']], 'Above range; can reflect analytic/sample factors or red-cell characteristics. Clinician/lab may verify.');
n('Blood', 'RDW-CV', '%', 11.4, 14.0, [[D.o4, 12.9, 11.6, 14], [D.n2, '13.0']]);
n('Blood', 'Total WBC', 'cells/cumm', 4000, 11000, [[D.o4, 8360, 4000, 10000], [D.n2, 9960]], 'Within range; high-normal on the latest report.');
n('Blood', 'Neutrophils', '%', 45, 70, [[D.o4, 69.9, 40, 80], [D.n2, 60]]);
n('Blood', 'Lymphocytes', '%', 20, 40, [[D.o4, 24.2], [D.n2, 32]]);
n('Blood', 'Monocytes', '%', 2, 10, [[D.o4, 4.7], [D.n2, 6]]);
n('Blood', 'Eosinophils', '%', 1, 5, [[D.o4, '1.0', 1, 6], [D.n2, 2]]);
n('Blood', 'Basophils', '%', 0, 2, [[D.o4, 0.2], [D.n2, 0]]);
n('Blood', 'Platelets', '×10³/µL', 150, 450, [[D.o4, 293], [D.n2, 293]], 'Same count on both reports (2.93 lakh/cumm on the Nov report).');
n('Blood', 'Platelet haematocrit', '%', 0.2, 0.5, [D.o4, 0.325]);
n('Blood', 'MPV', 'fL', 7, 13, [D.o4, 11.1]);
n('Blood', 'ESR', 'mm/h', 0, 20, [[D.o4, 13], [D.n2, 4.72]]);
n('Blood', 'CRP', 'mg/L', 0, 6, [D.n2, 20], 'Above this lab’s range (0–6.0 mg/L). CRP is a general inflammation marker and is not specific to any one condition; discuss with the treating clinician.');
n('Blood', 'ANC', '/mm³', 2000, 7000, [D.o4, 5844]);
n('Blood', 'ALC', '/mm³', 1000, 3000, [D.o4, 2023]);
n('Blood', 'AMC', '/mm³', 200, 1000, [D.o4, 393]);
n('Blood', 'AEC', '/mm³', 20, 500, [D.o4, 84]);
n('Blood', 'ABC', '/mm³', 0, 100, [D.o4, 17]);
n('Blood', 'NLR', '', 1, 3, [D.o4, 2.9], 'Within range, near the upper end.');
t('Blood', 'Mentzer index', '17.5', '< 14 suggests thal trait · ≥ 14 iron-deficiency pattern (per lab)', 'mild',
  'Index leans toward an iron-deficiency pattern, but is not diagnostic. Iron studies on 25 Oct were largely in range.', D.o4, { label: 'Iron-def. pattern' });
t('Blood', 'Sehgal index', '1445.1', '< 972 thal trait · ≥ 972 iron-deficiency pattern (per lab)', 'mild',
  'Index leans toward an iron-deficiency pattern; not diagnostic alone.', D.o4, { label: 'Iron-def. pattern' });

/* ───────── Iron ───────── */
n('Iron', 'Serum iron', 'µg/dL', 37, 170, [D.o25, 101]);
n('Iron', 'TIBC', 'µg/dL', 265, 497, [D.o25, 247], 'Below range; TIBC can vary with transferrin status/inflammation. Interpret with ferritin and saturation.');
n('Iron', 'UIBC', 'µg/dL', 110, 370, [D.o25, 146]);
n('Iron', 'Transferrin saturation', '%', 16, 55, [D.o25, 40.9]);
n('Iron', 'Ferritin', 'ng/mL', 4.63, 204, [D.o25, 56.38], 'Within range; reflects iron stores, but ferritin can rise with inflammation.');

/* ───────── Vitamins ───────── */
n('Vitamins', 'Vitamin B12', 'pg/mL', 211, 946, [[D.o4, 390, 187, 883], [D.n2, 557]], 'Within the laboratory’s reference range on both reports.');
n('Vitamins', '25-OH Vitamin D', 'ng/mL', 30, 100, [D.o4, 41.2], 'Sufficient by lab classification.', { ref: 'Sufficient 30–100 ng/mL' });
n('Vitamins', '1,25-dihydroxy Vitamin D', 'pmol/L', 47.76, 190.32, [D.n2, 210],
  'Slightly above range. This is the active metabolite, not the usual measure of vitamin D stores; discuss with a clinician alongside calcium, phosphate, PTH and kidney context.');

/* ───────── Lipids ───────── */
n('Lipids', 'Total cholesterol', 'mg/dL', null, 200, [D.o4, 149], 'Desirable.');
n('Lipids', 'Triglycerides', 'mg/dL', null, 150, [D.o4, 92]);
n('Lipids', 'HDL cholesterol', 'mg/dL', 50, null, [D.o4, 41], 'Below lab target; HDL is a risk marker, not a treatment target by itself.');
n('Lipids', 'Non-HDL cholesterol', 'mg/dL', null, 130, [D.o4, 108]);
n('Lipids', 'LDL cholesterol', 'mg/dL', null, 100, [D.o4, 89]);
n('Lipids', 'VLDL cholesterol', 'mg/dL', null, 30, [D.o4, 18]);
n('Lipids', 'Cholesterol / HDL ratio', '', 3.3, 4.4, [D.o4, 3.6]);
n('Lipids', 'LDL / HDL ratio', '', 0.5, 3, [D.o4, 2.2]);
n('Lipids', 'HDL / LDL ratio', '', 0.4, null, [D.o4, 0.5]);

/* ───────── Liver ───────── */
n('Liver', 'AST (SGOT)', 'U/L', 5, 30, [[D.o4, 17, 14, 36], [D.o28, 15]]);
n('Liver', 'ALT (SGPT)', 'U/L', 5, 35, [[D.o4, 15, 0, 50], [D.o28, 17]]);
n('Liver', 'AST / ALT ratio', '', 0.7, 1.4, [D.o4, 1.1]);
n('Liver', 'ALP', 'U/L', 38, 126, [D.o4, 56]);
n('Liver', 'GGT', 'U/L', 12, 43, [D.o4, 17]);
n('Liver', 'Total bilirubin', 'mg/dL', 0.2, 1.3, [D.o4, 0.97]);
n('Liver', 'Direct bilirubin', 'mg/dL', 0, 0.3, [D.o4, '0.20']);
n('Liver', 'Indirect bilirubin', 'mg/dL', 0.1, 1.1, [D.o4, 0.77]);
n('Liver', 'Total protein', 'g/dL', 6, 8.3, [D.o4, 6.9]);
n('Liver', 'Albumin', 'g/dL', 3.5, 5, [D.o4, '4.0']);
n('Liver', 'Globulin', 'g/dL', 2.3, 3.5, [D.o4, 2.9]);
n('Liver', 'A/G ratio', '', 0.8, 2, [D.o4, 1.4]);

/* ───────── Kidney & electrolytes ───────── */
n('Kidney', 'Creatinine', 'mg/dL', 0.4, 1.4, [[D.o4, 0.53, 0.52, 1.04], [D.n2, 0.6]], 'Within range on both reports.');
n('Kidney', 'Urea', 'mg/dL', 15, 36, [D.o4, 27]);
n('Kidney', 'BUN', 'mg/dL', 6, 20, [D.o4, 12.6]);
n('Kidney', 'BUN / Creatinine ratio', '', 10, 20, [D.o4, 23.77], 'Above range; ratio alone is nonspecific, and BUN and creatinine are each within range.');
n('Kidney', 'Uric acid', 'mg/dL', 2.5, 6.2, [D.o4, '4.0']);
n('Kidney', 'Calcium', 'mg/dL', 8.4, 10.2, [D.o4, 8.8]);
n('Kidney', 'Phosphorus', 'mg/dL', 2.5, 4.5, [D.o4, 3.7]);
n('Kidney', 'eGFR', 'mL/min/1.73m²', 90, null, [D.o4, 129], 'Normal/high estimated filtration category; interpret with age and clinical context.', { ref: '≥ 90 (normal category) mL/min/1.73m²' });
n('Kidney', 'Sodium', 'mmol/L', 137, 145, [D.o4, 136], 'Slightly below this lab’s range.');
n('Kidney', 'Potassium', 'mmol/L', 3.5, 5.5, [D.o4, 4.6]);
n('Kidney', 'Chloride', 'mmol/L', 98, 107, [D.o4, 101]);

/* ───────── Urine (all 4 Oct 2026 unless noted) ───────── */
t('Urine', 'Colour', 'Pale yellow', 'Pale yellow', 'ok', 'Expected appearance.', D.o4);
t('Urine', 'Appearance', 'Clear', 'Clear', 'ok', 'Expected appearance.', D.o4);
n('Urine', 'pH', '', 5, 8, [D.o4, 6]);
n('Urine', 'Specific gravity', '', 1.001, 1.035, [D.o4, 1.012], 'Within range; urine concentration is within expected limits.');
t('Urine', 'Protein', 'Nil', 'Nil', 'ok', 'No protein detected.', D.o4);
t('Urine', 'Glucose (urine)', 'Nil', 'Nil', 'ok', 'No glucose detected in urine.', D.o4);
t('Urine', 'Ketones', 'Nil', 'Nil', 'ok', 'No ketones detected.', D.o4);
t('Urine', 'Bilirubin (urine)', 'Nil', 'Nil', 'ok', 'No bilirubin detected.', D.o4);
t('Urine', 'Blood (urine)', 'Negative', 'Negative', 'ok', 'No blood detected by dipstick.', D.o4);
t('Urine', 'Urobilinogen', 'Normal', 'Normal', 'ok', 'Within expected range.', D.o4);
t('Urine', 'Leukocyte esterase', 'Trace present', 'Negative', 'mild', 'Trace positive; may indicate white cells/inflammation, but is not diagnostic of UTI.', D.o4, { label: 'Trace' });
t('Urine', 'Nitrites', 'Negative', 'Negative', 'ok', 'Negative; does not fully exclude UTI.', D.o4);
n('Urine', 'Pus cells', '/hpf', 0, 5, [D.o4, 7.5], 'Mildly above range (reported 5–10 /hpf); correlate with urinary symptoms and culture.', { display: '5–10', st: 'mild', label: 'Slightly high' });
n('Urine', 'Epithelial cells', '/hpf', 0, 2, [D.o4, 5], 'Above range (reported 3–7 /hpf); may reflect sample contamination.', { display: '3–7', st: 'mild', label: 'Above range' });
n('Urine', 'Urine RBCs', '/hpf', 0, 2, [D.o4, 1], 'Within range (reported 0–2 /hpf).', { display: '0–2' });
t('Urine', 'Granular casts', 'Nil /hpf', 'Nil', 'ok', 'None seen.', D.o4);
t('Urine', 'Hyaline casts', 'Nil /hpf', 'Occasional can be normal', 'ok', 'No casts seen; occasional can be normal.', D.o4);
t('Urine', 'Uric acid crystals', 'Nil', 'Nil', 'ok', 'None seen.', D.o4);
t('Urine', 'Phosphate crystals', 'Nil', 'Nil', 'ok', 'None seen.', D.o4);
t('Urine', 'Calcium oxalate crystals', 'Nil', 'Nil', 'ok', 'None seen.', D.o4);
t('Urine', 'Amorphous urates', 'Nil', 'Nil', 'ok', 'None seen.', D.o4);
t('Urine', 'Amorphous phosphates', 'Nil', 'Negative', 'ok', 'None seen.', D.o4);
t('Urine', 'Yeast', 'Nil', 'Nil', 'ok', 'None seen.', D.o4);
t('Urine', 'Bacteria', 'Present', 'Nil', 'mild', 'Seen microscopically; can be contamination or bacteriuria. Culture and symptoms determine significance.', D.o4, { label: 'Present' });
t('Urine', 'Parasites', 'Nil', 'Nil', 'ok', 'None seen.', D.o4);
t('Urine', 'Mucus', 'Absent', 'Absent', 'ok', 'Expected.', D.o4);
t('Urine', 'Urine culture', 'No growth', 'No growth expected', 'ok', 'No organism grew in this sample; clinical context and antibiotic exposure matter.', D.o28);

/* ───────── Immunology ───────── */
n('Immunology', 'CD3 count (T-cells)', 'cells/µL', 690, 2540, [D.n2, 970], 'Within adult reference range.');
n('Immunology', 'CD3 lymphocytes', '%', 60.5, 76.9, [D.n2, 77.86], 'Slightly above adult percentage range.');
n('Immunology', 'CD19 count (B-cells)', 'cells/µL', 94, 378, [D.n2, 195], 'Within adult reference range.');
n('Immunology', 'CD19 lymphocytes', '%', 5.5, 15, [D.n2, 15.62], 'Slightly above adult percentage range.');
n('Immunology', 'CD56 count (NK-cells)', 'cells/µL', 120, 490, [D.n2, 38], 'Below adult reference range.');
n('Immunology', 'CD56 lymphocytes', '%', 6.5, 15, [D.n2, 3.07], 'Below adult percentage range.');
t('Immunology', 'Lupus anticoagulant', 'Positive', 'Negative expected', 'alert', 'Report classifies lupus anticoagulant as positive. It advises repeat testing at least 12 weeks later to assess persistence. A single positive does not establish APS.', D.o29);
n('Immunology', 'dRVVT screen test', 'sec', 29.9, 38.7, [D.o29, '54.50'], 'Prolonged screen; interpretation depends on screen/confirm ratio and coagulation context.');
t('Immunology', 'dRVVT screen control', '37.0 sec', 'No individual reference stated', 'info', 'Control value.', D.o29);
t('Immunology', 'dRVVT screen ratio', '1.47', 'No standalone cutoff stated', 'mild', 'Screen ratio elevated in the report.', D.o29, { label: 'Elevated' });
n('Immunology', 'dRVVT confirm test', 'sec', 26.9, 36, [D.o29, '32.10']);
t('Immunology', 'dRVVT confirm control', '31.0 sec', 'No individual reference stated', 'info', 'Control value.', D.o29);
t('Immunology', 'dRVVT confirm ratio', '1.04', 'No individual reference stated', 'info', 'Confirm ratio reported.', D.o29);
n('Immunology', 'Normalized dRVVT ratio', '', null, 1.2, [D.o29, 1.42], 'Elevated; the report classifies lupus anticoagulant as positive.', { ref: '≤ 1.20', st: 'alert' });
n('Immunology', 'β2-glycoprotein IgM', 'RU/mL', null, 5, [D.o29, 0.8], 'Negative.', { ref: 'Negative < 5 · Borderline 5–8 · Positive > 8 RU/mL' });
n('Immunology', 'β2-glycoprotein IgG', 'RU/mL', null, 5, [D.o29, 1.6], 'Negative.', { ref: 'Negative < 5 · Borderline 5–8 · Positive > 8 RU/mL' });
t('Immunology', 'Anti-cardiolipin IgG', '< 2.00 GPL/mL', 'Negative < 12 · Positive ≥ 12', 'ok', 'Negative.', D.o29);
t('Immunology', 'Anti-cardiolipin IgM', '< 2.00 MPL/mL', 'Negative < 12 · Elevated ≥ 12', 'ok', 'Negative.', D.o29);
n('Immunology', 'β2-microglobulin', 'ng/mL', 670, 2143, [D.o28, 1589], 'Within this lab’s range.');

/* ───────── Hormones ───────── */
n('Hormones', 'AMH', 'ng/mL', 0.89, 9.85, [D.n2, 3.43], 'Within this lab’s range. AMH is an ovarian-reserve marker; it does not directly predict natural conception or egg quality.');

/* ───────── Imaging ───────── */
const IMG = D.n2;
t('Imaging', 'Uterus', '7.2 × 3.3 × 4.2 cm', 'No reference range listed', 'ok', 'Retroverted position; myometrial echoes normal.', IMG);
t('Imaging', 'Endometrium', '6.9 mm', 'Cycle-dependent', 'info', 'Thickness must be interpreted by menstrual-cycle phase.', IMG);
t('Imaging', 'Cervix', 'Normal', 'No reference range listed', 'ok', 'No abnormality reported.', IMG);
t('Imaging', 'Right ovary', '9.0 cc', 'No reference range listed', 'mild', 'Multiple immature peripheral follicles with central echogenic stroma. Ovarian morphology noted; requires clinical/biochemical correlation.', IMG, { label: 'Noted' });
t('Imaging', 'Left ovary', '10 cc', 'No reference range listed', 'mild', 'Multiple immature peripheral follicles with central echogenic stroma. Ovarian morphology noted; does not alone diagnose PCOS.', IMG, { label: 'Noted' });
t('Imaging', 'Free fluid', 'None', 'No reference range listed', 'ok', 'No free fluid in peritoneal cavity.', IMG);
t('Imaging', 'Liver', '12.2 cm', 'No reference range listed', 'ok', 'Normal site/size/shape/echogenicity; no focal lesion or duct dilatation reported.', IMG);
t('Imaging', 'Gallbladder', 'Partially distended', 'No reference range listed', 'info', 'Descriptive finding; no additional abnormality specified.', IMG);
t('Imaging', 'Pancreas', 'Normal', 'No reference range listed', 'ok', 'Normal where visualised; no pancreatic duct dilatation.', IMG);
t('Imaging', 'Spleen', '10.7 cm', 'No reference range listed', 'ok', 'Normal appearance reported.', IMG);
t('Imaging', 'Right kidney', '9.8 cm', 'No reference range listed', 'ok', 'Normal appearance; no stone/hydronephrosis/hydroureter reported.', IMG);
t('Imaging', 'Left kidney', '10.0 cm', 'No reference range listed', 'ok', 'Normal appearance; no stone/hydronephrosis/hydroureter reported.', IMG);
t('Imaging', 'Urinary bladder', 'Moderately distended', 'No reference range listed', 'ok', 'Clear contents; wall thickness normal; VUJ reported normal.', IMG);
t('Imaging', 'Thyroid — right lobe', '5.6 × 1.6 × 2.9 cm · 13.1 cc', 'No reference range listed', 'ok', 'Measurement recorded; radiology says lobes/isthmus are normal in size and echoes.', D.o28);
t('Imaging', 'Thyroid — left lobe', '4.7 × 1.3 × 1.8 cm · 5.7 cc', 'No reference range listed', 'ok', 'Measurement recorded; described as normal.', D.o28);
t('Imaging', 'Thyroid — isthmus', '4 mm', 'No reference range listed', 'ok', 'Reported measurement.', D.o28);
t('Imaging', 'Neck lymph nodes', 'No significantly enlarged nodes', 'No reference range listed', 'ok', 'Reassuring ultrasound description.', D.o28);
t('Imaging', 'Thyroid nodule (right lower pole)', '~2.3 × 1.7 cm', 'TI-RADS 2', 'mild',
  'Mixed solid/cystic, hyperechoic, smooth, wider-than-tall, no calcifications or vascularity. TI-RADS 2 = not suspicious; follow the clinician’s surveillance advice.', D.o28, { label: 'TI-RADS 2' });

/* ───────── Eye (Narayana Nethralaya, 10 Nov 2026) ───────── */
const E = D.n10, NR = 'No reference range listed in report';
p('Eye', 'Visual field — VFI', [['Right eye', '98%'], ['Left eye', '98%']], NR, 'ok', 'Visual field index reported as 98% in both eyes.', E);
p('Eye', 'Visual field — GHT', [['Right eye', 'Borderline'], ['Left eye', 'Borderline']], NR, 'mild',
  'Machine classification is borderline; it is not a glaucoma diagnosis by itself. Clinical note records fields as WNL — the ophthalmologist should correlate.', E, { label: 'Borderline' });
p('Eye', 'Visual field — MD', [['Right eye', '−2.17 dB'], ['Left eye', '−1.59 dB']], 'Right P < 10% · Left P value not printed', 'info',
  'Mild overall depression relative to the age-matched reference; interpret with the full field and exam.', E);
p('Eye', 'Visual field — PSD', [['Right eye', '3.14 dB'], ['Left eye', '2.57 dB']], 'Right P < 5% · Left P < 10%', 'info',
  'Indicates some local variation in the field; requires clinician correlation.', E);
p('Eye', 'Fovea sensitivity', [['Right eye', '37 dB'], ['Left eye', '37 dB']], NR, 'ok', 'Central foveal sensitivity recorded as 37 dB.', E);
p('Eye', 'Fixation losses', [['Right eye', '1/18'], ['Left eye', '0/18']], NR, 'ok', 'Few or no fixation losses; consider with the other reliability indices.', E);
p('Eye', 'False-positive errors', [['Right eye', '9%'], ['Left eye', '3%']], NR, 'ok', 'Response error measure; not markedly high.', E);
p('Eye', 'False-negative errors', [['Right eye', '13%'], ['Left eye', '13%']], NR, 'info', 'Interpret with attention/fatigue and the field pattern.', E);
p('Eye', 'Visual field test time', [['Right eye', '09:40'], ['Left eye', '08:55']], 'Central 30-2 Threshold · SITA Standard', 'info', 'Test duration (min:sec).', E);
p('Eye', 'Distance vision (unaided)', [['Right eye', '6/36'], ['Left eye', '6/36']], NR, 'mild', 'Recorded without glasses.', E, { label: 'Needs correction' });
p('Eye', 'Distance vision (corrected)', [['Right eye', '6/6'], ['Left eye', '6/6']], NR, 'ok', 'Corrected distance vision is 6/6 in both eyes.', E);
p('Eye', 'Near vision (corrected)', [['Right eye', 'N6'], ['Left eye', 'N6']], NR, 'ok', 'Near vision recorded as N6 in both eyes.', E);
p('Eye', 'Intraocular pressure', [['Right eye', '17 mmHg'], ['Left eye', '17 mmHg']], NR, 'ok', 'Both readings recorded as 17 mmHg (NCT, 09:10).', E);
t('Eye', 'Lids / conjunctiva', 'Normal, both eyes', NR, 'ok', 'No abnormality recorded.', E);
t('Eye', 'Cornea', 'Clear, both eyes', NR, 'ok', 'No corneal opacity recorded.', E);
t('Eye', 'Anterior chamber', 'Deep and quiet, both eyes', NR, 'ok', 'No inflammation noted.', E);
t('Eye', 'Pupils', 'Round, regular, reacting', NR, 'ok', 'As recorded by the examining clinic (dilated).', E);
t('Eye', 'Lens', 'Clear, both eyes', NR, 'ok', 'No lens opacity recorded.', E);
t('Eye', 'Fundus / optic disc', 'CDR 0.3 · HNRR · FR+ · no DR', NR, 'ok', 'Periphery within normal limits; no diabetic retinopathy documented, both eyes.', E);
t('Eye', 'Ocular movements', 'Full, both eyes', NR, 'ok', 'Full movements recorded.', E);
t('Eye', 'Visual fields (clinical note)', 'WNL', NR, 'ok', 'Clinical examination records visual fields as within normal limits.', E);
t('Eye', 'OCT macula', 'Normal, both eyes', NR, 'ok', 'Macular OCT recorded as normal.', E);
t('Eye', 'Colour vision', 'Normal', NR, 'ok', 'Recorded as normal.', E);
t('Eye', 'Clinic diagnosis note', 'Type 1 DM · Hashimoto’s thyroiditis', NR, 'info', 'Diagnoses/history as recorded by the clinic, not independently inferred from this eye report.', E);
t('Eye', 'Medication note', 'HCQ 300 mg OD', NR, 'info', 'Started 5 days before the visit. Transcribed from the clinic note; verify the exact prescription with the treating doctor.', E);
t('Eye', 'Follow-up plan', 'Review yearly · next review SOS', NR, 'info', 'As documented in the clinic note.', E);

