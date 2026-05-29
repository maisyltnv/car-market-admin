"use client";

import { useEffect, useState } from "react";
import { CarCard } from "@/components/car-card";
import { SiteHeader } from "@/components/site-header";
import { fetchCars, type Car } from "@/lib/api";
import { RotateCcw, SlidersHorizontal } from "lucide-react";

export default function Home() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxPrice, setMaxPrice] = useState(50000);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCars({
        max_price_usd: maxPrice,
        include_demo: true,
      });
      setCars(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Load failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-dvh bg-gradient-to-b from-slate-50 to-slate-100">
      <SiteHeader onCarListed={() => load()} />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                ກອງຂໍ້ມູນລົດ
              </div>
              <button
                type="button"
                onClick={() => {
                  setMaxPrice(50000);
                  load();
                }}
                className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
            <label className="text-xs font-semibold text-slate-500">
              ລາຄາສູງສຸດ (USD): ${maxPrice.toLocaleString()}
            </label>
            <input
              type="range"
              min={5000}
              max={80000}
              step={1000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              onMouseUp={load}
              onTouchEnd={load}
              className="mt-2 w-full accent-blue-600"
            />
            <button
              type="button"
              onClick={load}
              className="mt-4 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
            >
              ຄົ້ນຫາ
            </button>
          </aside>

          <section>
            <div className="mb-6">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                ລົດມືສອງຄຸນນະພາບສູງ
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Certified • Dealer • Private — ຂໍ້ມູນຈາກ API ຈິງ
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <p className="font-semibold">{error}</p>
                <p className="mt-2 text-xs text-red-600">
                  1) ເປີດ terminal:{" "}
                  <code className="rounded bg-red-100 px-1">
                    cd car-market-api/api && go run -buildvcs=false ./cmd/api
                  </code>
                  <br />
                  2) ທົດ:{" "}
                  <a className="underline" href="/api/cars" target="_blank" rel="noreferrer">
                    localhost:3000/api/cars
                  </a>{" "}
                  ຕ້ອງເຫັນ JSON
                  <br />
                  3) Restart web: <code className="rounded bg-red-100 px-1">npm run dev</code> ຫຼັງສ້າງ .env.local
                </p>
              </div>
            )}

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="h-96 animate-pulse rounded-2xl bg-slate-200"
                  />
                ))}
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {cars.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="mt-16 border-t border-slate-800 bg-slate-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <p className="text-lg font-bold text-white">
            ຕະຫຼາດຊື້-ຂາຍລົດມືສອງ ມາດຕະຖານສາກົນ
          </p>
          <p className="mt-1 text-sm text-slate-400">KOLAO HIGH-TRUST USED VEHICLES PORTAL</p>
          <p className="mt-6 text-xs text-slate-500">
            © 2026 USED CAR MARKETPLACE · ວຽງຈັນ, ສປປ ລາວ
          </p>
        </div>
      </footer>
    </div>
  );
}
