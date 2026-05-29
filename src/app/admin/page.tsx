"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  fetchAdminCars,
  fetchAdminDashboard,
  fetchAdminInquiries,
  fetchAdminShops,
  patchAdminCar,
  patchAdminShop,
  type AdminDashboard,
  type Car,
  type Inquiry,
  type Shop,
} from "@/lib/api";
import { getSession, isLoggedIn } from "@/lib/auth";
import { useRouter } from "next/navigation";

type Tab = "dashboard" | "cars" | "shops" | "inquiries";

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [stats, setStats] = useState<AdminDashboard | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login?next=/admin");
      return;
    }
    const s = getSession();
    if (s?.role !== "admin") {
      setError("ບັນຊີນີ້ບໍ່ແມ່ນ Admin — ໃຊ້ເບີ admin ທີ່ອະນຸມັດເທົ່ານັ້ນ");
      setLoading(false);
      return;
    }
    loadAll();
  }, [router, tab]);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const dash = await fetchAdminDashboard();
      setStats(dash);
      if (tab === "cars" || tab === "dashboard") setCars(await fetchAdminCars("pending"));
      if (tab === "shops" || tab === "dashboard") setShops(await fetchAdminShops("pending"));
      if (tab === "inquiries" || tab === "dashboard") setInquiries(await fetchAdminInquiries());
    } catch (e) {
      setError(e instanceof Error ? e.message : "ໂຫຼດບໍ່ໄດ້");
    } finally {
      setLoading(false);
    }
  }

  async function approveCar(id: string) {
    await patchAdminCar(id, "published");
    await loadAll();
  }

  async function rejectCar(id: string) {
    await patchAdminCar(id, "rejected");
    await loadAll();
  }

  async function approveShop(id: string) {
    await patchAdminShop(id, { status: "approved", verified: true });
    await loadAll();
  }

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <div className="text-sm font-semibold">Admin — ຕະຫຼາດລົດມືສອງ</div>
            <div className="text-xs text-slate-500">ອະນຸມັດຮ້ານ · ລົດ · ຄຳຖາມຜູ້ຊື້</div>
          </div>
          <Link href="/" className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-50">
            ກັບເວັບ
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap gap-2">
          {(["dashboard", "cars", "shops", "inquiries"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-xl px-4 py-2 text-sm font-bold capitalize ${
                tab === t ? "bg-blue-600 text-white" : "bg-white border text-slate-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
        )}

        {loading && !stats ? (
          <p className="mt-8 text-slate-500">ກຳລັງໂຫຼດ...</p>
        ) : (
          <>
            {(tab === "dashboard" || tab === "cars") && stats && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card title="ຮ້ານລໍຖ້າອະນຸມັດ" value={String(stats.pending_shops)} />
                <Card title="ລົດລໍຖ້າອະນຸມັດ" value={String(stats.pending_cars)} />
                <Card title="ຄຳຖາມໃໝ່" value={String(stats.new_inquiries)} />
                <Card title="ລົດເຜີຍແຜ່" value={String(stats.published_cars)} />
              </div>
            )}

            {(tab === "dashboard" || tab === "cars") && (
              <section className="mt-8 rounded-2xl border bg-white p-5">
                <h2 className="font-bold">ລົດລໍຖ້າອະນຸມັດ</h2>
                {cars.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">ບໍ່ມີລາຍການ pending</p>
                ) : (
                  <ul className="mt-4 divide-y">
                    {cars.map((c) => (
                      <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div>
                          <div className="font-semibold">
                            {c.brand} {c.model} ({c.year})
                          </div>
                          <div className="text-sm text-slate-500">${c.price_usd.toLocaleString()}</div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => approveCar(c.id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            ອະນຸມັດ
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectCar(c.id)}
                            className="rounded-lg border px-3 py-1.5 text-xs font-bold"
                          >
                            ປະຕິເສດ
                          </button>
                          <Link href={`/cars/${c.id}`} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold">
                            ເບິ່ງ
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {(tab === "dashboard" || tab === "shops") && (
              <section className="mt-8 rounded-2xl border bg-white p-5">
                <h2 className="font-bold">ຮ້ານລໍຖ້າອະນຸມັດ</h2>
                {shops.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">ບໍ່ມີຮ້ານ pending</p>
                ) : (
                  <ul className="mt-4 divide-y">
                    {shops.map((s) => (
                      <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div>
                          <div className="font-semibold">{s.name}</div>
                          <div className="text-sm text-slate-500">{s.phone ?? s.province}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => approveShop(s.id)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          ອະນຸມັດຮ້ານ
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {(tab === "dashboard" || tab === "inquiries") && (
              <section className="mt-8 rounded-2xl border bg-white p-5">
                <h2 className="font-bold">ຄຳຖາມຈາກຜູ້ຊື້</h2>
                {inquiries.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">ຍັງບໍ່ມີຄຳຖາມ</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {inquiries.map((i) => (
                      <li key={i.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                        <div className="font-semibold">
                          {i.name} · {i.phone}
                        </div>
                        <div className="text-slate-600">
                          {i.brand} {i.model} — {i.message || "—"}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">{i.status}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
    </div>
  );
}
