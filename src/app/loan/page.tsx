"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { financeCalc, financePresets } from "@/lib/api";

function LoanContent() {
  const searchParams = useSearchParams();
  const [price, setPrice] = useState(15000);
  const [down, setDown] = useState(3000);
  const [rate, setRate] = useState(12);
  const [months, setMonths] = useState(60);
  const [fee, setFee] = useState(150);
  const [result, setResult] = useState<Record<string, number> | null>(null);
  const [presets, setPresets] = useState<
    Array<{ id: string; name: string; annual_rate_percent: number; default_months: number; processing_fee_usd: number }>
  >([]);

  useEffect(() => {
    financePresets().then(setPresets).catch(() => {});
  }, []);

  useEffect(() => {
    const p = searchParams.get("price");
    if (p) {
      const n = Number(p);
      if (n > 0) setPrice(n);
    }
  }, [searchParams]);

  useEffect(() => {
    financeCalc({
      price_usd: price,
      down_payment_usd: down,
      annual_rate_percent: rate,
      months,
      processing_fee_usd: fee,
    })
      .then((d) => setResult(d as Record<string, number>))
      .catch(() => setResult(null));
  }, [price, down, rate, months, fee]);

  return (
    <div className="min-h-dvh bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← ກັບໜ້າລົດ
        </Link>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">ຄຳນວນສິນເຊື່ອ</h1>
        <p className="mt-1 text-slate-600">ປະເມີນຄ່າຜ່ອນຕໍ່ເດືອນ (USD + LAK)</p>

        {presets.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setRate(p.annual_rate_percent);
                  setMonths(p.default_months);
                  setFee(p.processing_fee_usd);
                }}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:border-blue-500 hover:text-blue-600"
              >
                {p.name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Field label={`ລາຄາລົດ: $${price.toLocaleString()}`}>
            <input type="range" min={3000} max={100000} step={500} value={price} onChange={(e) => setPrice(+e.target.value)} className="w-full accent-blue-600" />
          </Field>
          <Field label={`ເງິນດາວ: $${down.toLocaleString()}`}>
            <input type="range" min={0} max={price} step={500} value={down} onChange={(e) => setDown(+e.target.value)} className="w-full accent-blue-600" />
          </Field>
          <Field label={`ດອກເບ້ຍ: ${rate}% / ປີ`}>
            <input type="range" min={4} max={24} step={0.5} value={rate} onChange={(e) => setRate(+e.target.value)} className="w-full accent-blue-600" />
          </Field>
          <Field label={`ໄລຍະ: ${months} ເດືອນ`}>
            <input type="range" min={12} max={84} step={6} value={months} onChange={(e) => setMonths(+e.target.value)} className="w-full accent-blue-600" />
          </Field>
        </div>

        {result && (
          <div className="mt-6 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 p-8 text-white shadow-xl shadow-blue-600/30">
            <p className="text-sm text-blue-100">ຄ່າຜ່ອນຕໍ່ເດືອນ</p>
            <p className="mt-1 text-4xl font-extrabold">
              ${result.monthly_payment_usd?.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
            <p className="text-blue-100">
              {result.monthly_payment_lak?.toLocaleString()} LAK / ເດືອນ
            </p>
            <div className="mt-6 grid gap-2 border-t border-white/20 pt-4 text-sm">
              <Row k="ເງິນຕົ້ນ" v={`$${result.principal_usd?.toLocaleString()}`} />
              <Row k="ດອກເບ້ຍລວມ" v={`$${result.total_interest_usd?.toLocaleString()}`} />
              <Row k="ຈ່າຍລວມ" v={`$${result.total_payable_usd?.toLocaleString()}`} bold />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function LoanPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-slate-50">
          <SiteHeader />
          <main className="mx-auto max-w-3xl px-4 py-10">
            <p className="text-slate-600">ກຳລັງໂຫລດ...</p>
          </main>
        </div>
      }
    >
      <LoanContent />
    </Suspense>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-sm font-semibold text-slate-700">{label}</div>
      {children}
    </div>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-bold text-lg" : ""}`}>
      <span className="text-blue-100">{k}</span>
      <span>{v}</span>
    </div>
  );
}
