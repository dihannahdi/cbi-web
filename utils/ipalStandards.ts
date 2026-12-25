/**
 * Domestic wastewater limits from Permen LH/BPLH 11/2025, Lampiran I, as
 * used by the IPAL lab-result checker (/id/cek-hasil-lab-ipal).
 *
 * Transcribed from the official PDF (peraturan.go.id, 36 pages) on
 * 2026-10-09; the same values are the fact sheet of the IPAL article system
 * (scripts/ipal-content/facts.mjs). Only parameters listed here are compared;
 * anything else is reported as "not compared", never as "no limit".
 */

export const PERMEN11_URL = "https://peraturan.go.id/files/permenklhbph-no-11-tahun-2025.pdf";
export const IPAL_CHECKER_PATH = "/id/cek-hasil-lab-ipal";

export type ParamKey = "ph" | "bod" | "cod" | "tss" | "nh3n" | "minyak" | "fc" | "mbas" | "klorin";
export type Discharge = "media_air" | "drainase" | "pemanfaatan";
export type VolumeClass = "gt50" | "3to50" | "le3";

export const PARAMS: Array<{ key: ParamKey; label: string; unit: string }> = [
  { key: "ph", label: "pH", unit: "" },
  { key: "bod", label: "BOD", unit: "mg/l" },
  { key: "cod", label: "COD", unit: "mg/l" },
  { key: "tss", label: "TSS", unit: "mg/l" },
  { key: "nh3n", label: "Amoniak (NH3-N)", unit: "mg/l" },
  { key: "minyak", label: "Minyak dan lemak", unit: "mg/l" },
  { key: "fc", label: "Fecal coliform", unit: "MPN/100ml" },
  { key: "mbas", label: "Deterjen total (MBAS)", unit: "mg/l" },
  { key: "klorin", label: "Sisa klorin", unit: "mg/l" },
];

/** A limit is a maximum, or a [min, max] range for pH. `when` limits where it applies. */
export interface Limit {
  max?: number;
  range?: [number, number];
  when?: "laundry" | "fasyankes" | "khlorinasi";
}
export type LimitTable = Partial<Record<ParamKey, Limit>>;

const PH: Limit = { range: [6, 9] };

/** Lampiran I.A.2: nonkakus or combined kakus + nonkakus, discharged to a water body. */
const MEDIA_AIR: Record<VolumeClass, LimitTable> = {
  gt50: {
    ph: PH, bod: { max: 30 }, cod: { max: 100 }, tss: { max: 30 }, nh3n: { max: 10 }, minyak: { max: 5 }, fc: { max: 1000 },
    mbas: { max: 5, when: "laundry" }, klorin: { max: 1, when: "fasyankes" },
  },
  "3to50": {
    ph: PH, bod: { max: 50 }, cod: { max: 100 }, tss: { max: 50 }, nh3n: { max: 20 }, minyak: { max: 10 }, fc: { max: 1000 },
    mbas: { max: 10, when: "laundry" }, klorin: { max: 1, when: "fasyankes" },
  },
  // COD, TSS and NH3-N are not listed for x <= 3 m3/hari.
  le3: { ph: PH, bod: { max: 75 }, minyak: { max: 10 }, fc: { max: 1000 } },
};

/** Lampiran I.A.3 (drainage or irrigation) and I.B.1 (reuse for watering/washing, not health facilities). */
const DRAINASE: LimitTable = { ph: PH, bod: { max: 12 }, cod: { max: 80 }, tss: { max: 30 }, fc: { max: 200 }, klorin: { max: 1, when: "khlorinasi" } };
const PEMANFAATAN: LimitTable = { ph: PH, bod: { max: 12 }, cod: { max: 80 }, tss: { max: 30 }, fc: { max: 200 }, klorin: { max: 1, when: "khlorinasi" } };

export const DISCHARGE_LABEL: Record<Discharge, string> = {
  media_air: "Dibuang ke badan air (sungai, laut, dll.)",
  drainase: "Dibuang ke drainase atau saluran irigasi",
  pemanfaatan: "Dimanfaatkan untuk penyiraman atau pencucian",
};

export const CLASS_LABEL: Record<VolumeClass, string> = {
  gt50: "lebih dari 50 m3/hari",
  "3to50": "lebih dari 3 sampai 50 m3/hari",
  le3: "3 m3/hari atau kurang",
};

export function volumeClass(debitM3PerDay: number): VolumeClass {
  if (debitM3PerDay > 50) return "gt50";
  if (debitM3PerDay > 3) return "3to50";
  return "le3";
}

export function limitsFor(discharge: Discharge, cls: VolumeClass): LimitTable {
  if (discharge === "drainase") return DRAINASE;
  if (discharge === "pemanfaatan") return PEMANFAATAN;
  return MEDIA_AIR[cls];
}

/** Rows for the reference table on the checker page. */
export const REFERENCE_COLUMNS: Array<{ title: string; note: string; table: LimitTable }> = [
  { title: "Badan air, > 50 m3/hari", note: "Lampiran I.A.2", table: MEDIA_AIR.gt50 },
  { title: "Badan air, 3 < x ≤ 50 m3/hari", note: "Lampiran I.A.2", table: MEDIA_AIR["3to50"] },
  { title: "Badan air, ≤ 3 m3/hari", note: "Lampiran I.A.2", table: MEDIA_AIR.le3 },
  { title: "Drainase atau irigasi", note: "Lampiran I.A.3", table: DRAINASE },
  { title: "Penyiraman atau pencucian", note: "Lampiran I.B.1", table: PEMANFAATAN },
];

export const WHEN_LABEL: Record<NonNullable<Limit["when"]>, string> = {
  laundry: "khusus kegiatan pencucian atau laundry",
  fasyankes: "khusus fasilitas pelayanan kesehatan",
  khlorinasi: "bila memakai khlorinasi",
};

export function formatLimit(l: Limit | undefined): string {
  if (!l) return "-";
  const v = l.range ? `${l.range[0]}-${l.range[1]}` : (l.max ?? 0).toLocaleString("id-ID");
  return l.when ? `${v}*` : v;
}

/** Parse Indonesian-style numbers: "1.000" -> 1000, "7,5" -> 7.5, "7.5" -> 7.5. */
export function parseNumber(raw: string): number | null {
  let t = raw.trim().replace(/\s+/g, "");
  if (!t) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, "");
  t = t.replace(",", ".");
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
