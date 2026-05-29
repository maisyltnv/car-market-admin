"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CarCard } from "@/components/car-card";
import { SiteHeader } from "@/components/site-header";
import { fetchFavorites, type Car } from "@/lib/api";
import { isLoggedIn } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function FavoritesPage() {
  const router = useRouter();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login?next=/favorites");
      return;
    }
    fetchFavorites()
      .then((list) => setCars(list))
      .catch((e) => setError(e instanceof Error ? e.message : "ໂຫຼດບໍ່ໄດ້"))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className="min-h-dvh bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-2xl font-extrabold text-slate-900">ລາຍການທີ່ມັກ</h1>
        {error && <p className="mt-4 text-red-600">{error}</p>}
        {loading ? (
          <p className="mt-6 text-slate-600">ກຳລັງໂຫຼດ…</p>
        ) : cars.length === 0 && !error ? (
          <p className="mt-6 text-slate-600">
            ຍັງບໍ່ມີລາຍການ —{" "}
            <Link href="/" className="font-semibold text-blue-600 hover:underline">
              ຊອກຫາລົດ
            </Link>
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((c) => (
              <CarCard key={c.id} car={c} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
