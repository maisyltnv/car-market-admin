"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CarCard } from "@/components/car-card";
import { SiteHeader } from "@/components/site-header";
import { fetchMyCars, type Car } from "@/lib/api";
import { AuthError, isLoggedIn } from "@/lib/auth";
import { Plus } from "lucide-react";

export default function MyCarsPage() {
  const router = useRouter();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function load() {
    if (!isLoggedIn()) {
      router.replace("/login");
      return;
    }
    setLoading(true);
    fetchMyCars()
      .then(setCars)
      .catch((e) => {
        if (e instanceof AuthError) {
          router.replace("/login");
          return;
        }
        setError(e instanceof Error ? e.message : "Load failed");
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const statusLabel: Record<string, string> = {
    published: "ເຜີຍແຜ່ແລ້ວ",
    pending: "ລໍອະນຸມັດ",
    sold: "ຂາຍແລ້ວ",
  };

  return (
    <div className="min-h-dvh bg-slate-50">
      <SiteHeader onCarListed={load} />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">ລົດທີ່ຂ້ອຍລົງຂາຍ</h1>
            <p className="mt-1 text-sm text-slate-600">
              ລົດທຸກຄັນທີ່ທ່ານເພີ່ມ — ຮູບ ແລະ ສະຖານະ
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"
          >
            <Plus className="h-4 w-4" />
            ລົງຂາຍລົດໃໝ່
          </Link>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : cars.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-lg font-bold text-slate-800">ຍັງບໍ່ມີລົດ</p>
            <p className="mt-2 text-sm text-slate-600">ກົດ ລົງຂາຍລົດ ທີ່ header ເພື່ອເພີ່ມລົດຄັນທຳອິດ</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                badge={statusLabel[car.status ?? ""] ?? car.status}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
