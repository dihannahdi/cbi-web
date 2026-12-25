"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CircleSlash, Phone, XCircle } from "lucide-react";
import TrackedWhatsAppButton from "@/components/common/TrackedWhatsAppButton";
import { buildWhatsAppUrl } from "@/constants/contact";
import {
  CLASS_LABEL,
  DISCHARGE_LABEL,
  PARAMS,
  WHEN_LABEL,
  limitsFor,
  parseNumber,
  volumeClass,
  type Discharge,
  type Limit,
  type ParamKey,
} from "@/utils/ipalStandards";

const ACTIVITIES = [
  { key: "sppg", label: "Dapur SPPG (MBG)" },
  { key: "fasyankes", label: "Rumah sakit, klinik, atau puskesmas" },
  { key: "restoran", label: "Restoran, kafe, atau katering" },
  { key: "hotel", label: "Hotel atau resort" },
  { key: "gedung", label: "Gedung perkantoran atau mal" },
  { key: "komunal", label: "Perumahan, apartemen, atau IPAL komunal" },
  { key: "sekolah", label: "Sekolah, pesantren, atau asrama" },
  { key: "industri", label: "Industri (air limbah proses produksi)" },
  { key: "lain", label: "Lainnya" },
] as const;
type Activity = (typeof ACTIVITIES)[number]["key"];

// What usually sits behind a failing parameter. Kept qualitative on purpose:
// the tool reads a lab sheet, it does not diagnose a plant.
const HINTS: Record<ParamKey, string> = {
  ph: "pH di luar 6-9 bisa berasal dari bahan pembersih atau proses yang asam atau basa, dan dapat menghambat bakteri pengolah.",
  bod: "Beban organik melebihi kemampuan unit biologis, aerasi atau waktu tinggal kurang, atau bakteri pengolah tertekan bahan kimia pembersih.",
  cod: "Selain beban organik berlebih, COD tinggi bisa berasal dari bahan yang sulit diurai secara biologis. Bandingkan dengan BOD untuk membacanya.",
  tss: "Pengendapan di clarifier kurang atau lumpur terbawa keluar. Cek waktu tinggal, pembuangan lumpur, dan apakah lumpur sulit mengendap.",
  nh3n: "Nitrifikasi belum berjalan. Bakteri nitrifikasi peka terhadap oksigen terlarut yang rendah dan umur lumpur yang terlalu pendek.",
  minyak: "Grease trap jenuh atau kurang dirawat. Pasal 8 Permen LH 11/2025 mewajibkan unit pemisah minyak dan lemak untuk air limbah yang mengandung minyak.",
  fc: "Desinfeksi belum berjalan atau waktu kontaknya kurang. Bakteri pengolah saja tidak cukup untuk menurunkan parameter mikrobiologi.",
  mbas: "Deterjen dari kegiatan pencucian berlebih. Busa dan bahan aktif permukaan juga dapat menghambat bakteri pengolah.",
  klorin: "Sisa klorin berlebih. Bila klorin atau desinfektan masuk sebelum unit biologis, bakteri pengolah dapat mati.",
};

type Status = "ok" | "fail" | "skip";
interface Row {
  key: ParamKey;
  label: string;
  unit: string;
  value: number;
  limit?: Limit;
  status: Status;
  note?: string;
}

const fmt = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 2 });
const limitText = (l: Limit) => (l.range ? `${l.range[0]}-${l.range[1]}` : fmt(l.max ?? 0));

export default function IpalLabChecker() {
  const [activity, setActivity] = useState<Activity>("sppg");
  const [discharge, setDischarge] = useState<Discharge>("media_air");
  const [debit, setDebit] = useState("");
  const [laundry, setLaundry] = useState(false);
  const [khlorinasi, setKhlorinasi] = useState(false);
  const [values, setValues] = useState<Record<ParamKey, string>>({ ph: "", bod: "", cod: "", tss: "", nh3n: "", minyak: "", fc: "", mbas: "", klorin: "" });

  const fasyankes = activity === "fasyankes";
  const debitNum = parseNumber(debit);
  const cls = debitNum === null ? null : volumeClass(debitNum);

  const rows = useMemo<Row[]>(() => {
    if (!cls) return [];
    const table = limitsFor(discharge, cls);
    const out: Row[] = [];
    for (const p of PARAMS) {
      const value = parseNumber(values[p.key]);
      if (value === null) continue;
      const limit = table[p.key];
      const applies =
        limit &&
        (!limit.when ||
          (limit.when === "laundry" && laundry) ||
          (limit.when === "fasyankes" && fasyankes) ||
          (limit.when === "khlorinasi" && khlorinasi));
      if (!limit || !applies) {
        const note = limit?.when ? `Batas ini ${WHEN_LABEL[limit.when]}.` : "Tidak dibandingkan untuk tujuan pembuangan dan kelas debit ini. Cek lampiran resmi atau dokumen lingkungan Anda.";
        out.push({ ...p, value, status: "skip", note });
        continue;
      }
      const ok = limit.range ? value >= limit.range[0] && value <= limit.range[1] : value <= (limit.max ?? Infinity);
      out.push({ ...p, value, limit, status: ok ? "ok" : "fail" });
    }
    return out;
  }, [cls, discharge, values, laundry, fasyankes, khlorinasi]);

  const failed = rows.filter((r) => r.status === "fail");
  const passed = rows.filter((r) => r.status === "ok");
  const activityLabel = ACTIVITIES.find((a) => a.key === activity)?.label ?? "";

  const waMessage = [
    "Halo tim teknis Centra Biotech, saya cek hasil lab IPAL di website.",
    `Kegiatan: ${activityLabel}. ${DISCHARGE_LABEL[discharge]}${debitNum !== null ? `, debit ${fmt(debitNum)} m3/hari` : ""}.`,
    failed.length ? `Tidak memenuhi: ${failed.map((r) => `${r.label} ${fmt(r.value)} ${r.unit} (batas ${limitText(r.limit!)})`).join("; ")}.` : "",
    passed.length ? `Memenuhi: ${passed.map((r) => `${r.label} ${fmt(r.value)}`).join("; ")}.` : "",
    "Mohon bantu analisis dan usulan formula mikroba.",
  ]
    .filter(Boolean)
    .join("\n");

  const input = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-[#222] focus:border-green-600 focus:outline-none";
  const labelCls = "mb-1 block text-sm font-medium text-[#222]";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 lg:p-8">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="ipal-activity" className={labelCls}>Jenis kegiatan</label>
          <select id="ipal-activity" className={input} value={activity} onChange={(e) => setActivity(e.target.value as Activity)}>
            {ACTIVITIES.map((a) => (
              <option key={a.key} value={a.key}>{a.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ipal-discharge" className={labelCls}>Air olahan ke mana?</label>
          <select id="ipal-discharge" className={input} value={discharge} onChange={(e) => setDischarge(e.target.value as Discharge)}>
            {(Object.keys(DISCHARGE_LABEL) as Discharge[]).map((d) => (
              <option key={d} value={d}>{DISCHARGE_LABEL[d]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ipal-debit" className={labelCls}>Debit air limbah (m3/hari)</label>
          <input id="ipal-debit" inputMode="decimal" className={input} placeholder="contoh: 12" value={debit} onChange={(e) => setDebit(e.target.value)} />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 text-sm text-[#555] sm:flex-row sm:gap-6">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={laundry} onChange={(e) => setLaundry(e.target.checked)} className="h-4 w-4 accent-green-600" />
          Ada kegiatan pencucian atau laundry
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={khlorinasi} onChange={(e) => setKhlorinasi(e.target.checked)} className="h-4 w-4 accent-green-600" />
          Desinfeksi memakai klorin
        </label>
      </div>

      {activity === "sppg" && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-[#555]">
          Air limbah SPPG diatur Kepmen LH 2760/2025. Alat ini membandingkan dengan Permen LH 11/2025 sebagai acuan umum air limbah domestik; pastikan angka yang mengikat dapur Anda ke lampiran Kepmen tersebut dan DLH setempat.
        </p>
      )}
      {activity === "industri" && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-[#555]">
          Air limbah proses produksi mengikuti baku mutu sektor industrinya, bukan Permen LH 11/2025. Hasil di bawah hanya berlaku untuk air limbah domestik (kakus, dapur, dan kamar mandi karyawan).
        </p>
      )}
      {fasyankes && discharge === "pemanfaatan" && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-[#555]">
          Baku mutu pemanfaatan untuk penyiraman atau pencucian pada Lampiran I.B.1 bukan untuk fasilitas pelayanan kesehatan. Cek ketentuan yang berlaku untuk fasilitas Anda.
        </p>
      )}

      <h3 className="mt-6 text-base font-bold text-[#222]">Hasil uji lab outlet</h3>
      <p className="mb-3 text-sm text-[#555]">Isi parameter yang ada di laporan lab. Kosongkan yang tidak diuji.</p>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {PARAMS.map((p) => (
          <div key={p.key}>
            <label htmlFor={`ipal-${p.key}`} className={labelCls}>
              {p.label} {p.unit && <span className="font-normal text-[#888]">({p.unit})</span>}
            </label>
            <input
              id={`ipal-${p.key}`}
              inputMode="decimal"
              className={input}
              value={values[p.key]}
              onChange={(e) => setValues((v) => ({ ...v, [p.key]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      <div className="mt-8" aria-live="polite">
        {!cls ? (
          <p className="text-sm text-[#555]">Isi debit harian untuk menentukan kelas baku mutu.</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-[#555]">
            Kelas debit: {CLASS_LABEL[cls]}. Isi minimal satu parameter hasil lab.
          </p>
        ) : (
          <>
            <p className="text-sm text-[#555]">
              Kelas debit: {CLASS_LABEL[cls]}. {DISCHARGE_LABEL[discharge]}.
            </p>
            <p className={`mt-2 text-lg font-bold ${failed.length ? "text-red-700" : "text-green-700"}`}>
              {failed.length
                ? `${failed.length} dari ${failed.length + passed.length} parameter melebihi baku mutu`
                : `Semua ${passed.length} parameter yang dibandingkan memenuhi baku mutu`}
            </p>
            <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200">
              {rows.map((r) => (
                <li key={r.key} className="flex gap-3 p-3 text-sm">
                  {r.status === "ok" && <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-label="Memenuhi" />}
                  {r.status === "fail" && <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-label="Melebihi" />}
                  {r.status === "skip" && <CircleSlash className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" aria-label="Tidak dibandingkan" />}
                  <div>
                    <p className="font-medium text-[#222]">
                      {r.label}: {fmt(r.value)} {r.unit}
                      {r.limit && (
                        <span className="font-normal text-[#555]">
                          {" "}
                          (batas {limitText(r.limit)}{r.unit ? ` ${r.unit}` : ""}
                          {r.status === "fail" && r.limit.max ? `, ${fmt(r.value / r.limit.max)} kali batas` : ""})
                        </span>
                      )}
                    </p>
                    {r.status === "fail" && <p className="mt-1 text-[#555]">{HINTS[r.key]}</p>}
                    {r.note && <p className="mt-1 text-[#888]">{r.note}</p>}
                  </div>
                </li>
              ))}
            </ul>
            {fasyankes && (
              <p className="mt-3 text-sm text-[#555]">
                Untuk fasilitas pelayanan kesehatan, Salmonela, Shigela, Vibrio cholera, dan Streptococus juga harus negatif. Parameter itu tidak dihitung alat ini.
              </p>
            )}

            <div className="mt-6 rounded-xl border border-green-100 bg-green-50 p-5">
              <p className="font-bold text-[#222]">
                {failed.length ? "Kirim hasil ini ke tim teknis" : "Ingin hasilnya tetap stabil?"}
              </p>
              <p className="mt-1 text-sm text-[#555]">
                Pesan WhatsApp sudah berisi angka di atas, jadi tim teknis Centra Biotech Indonesia bisa langsung membaca masalahnya dan menyusun usulan formula mikroba untuk IPAL Anda.
              </p>
              <TrackedWhatsAppButton
                href={buildWhatsAppUrl(waMessage)}
                source="ipal_lab_checker"
                context={{ activity, discharge, failed: failed.map((r) => r.key) }}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-700"
              >
                <Phone className="h-4 w-4" />
                Kirim Hasil ke Tim Teknis via WhatsApp
              </TrackedWhatsAppButton>
            </div>
          </>
        )}
      </div>

      <p className="mt-6 text-xs text-[#888]">
        Alat bantu membaca hasil lab terhadap{" "}
        <Link href="/id/blog/baku-mutu-air-limbah-domestik-permen-lh-11-2025" className="underline">
          Permen LH 11/2025
        </Link>
        , bukan keputusan DLH. Angka yang mengikat usaha Anda tercantum di Persetujuan Lingkungan atau SPPL.
      </p>
    </div>
  );
}
