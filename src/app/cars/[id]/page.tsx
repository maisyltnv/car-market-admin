"use client";

import Link from "next/link";
import { CarImage } from "@/components/car-image";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calculator,
  Car,
  Fuel,
  Gauge,
  MapPin,
  Palette,
  Phone,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { ContactSellerModal } from "@/components/contact-seller-modal";
import { FavoriteButton } from "@/components/favorite-button";
import { SiteHeader } from "@/components/site-header";
import { fetchCarById, type Car as CarType } from "@/lib/api";

export default function CarDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [car, setCar] = useState<CarType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchCarById(id)
      .then(setCar)
      .catch((e) => setError(e instanceof Error ? e.message : "Load failed"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-dvh bg-slate-50">
        <SiteHeader />
        <div className="mx-auto max-w-6xl animate-pulse px-4 py-8">
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <div className="aspect-[16/10] rounded-2xl bg-slate-200" />
            <div className="space-y-4">
              <div className="h-10 rounded bg-slate-200" />
              <div className="h-24 rounded bg-slate-200" />
              <div className="h-40 rounded bg-slate-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="min-h-dvh bg-slate-50">
        <SiteHeader />
        <main className="mx-auto max-w-lg px-4 py-16 text-center">
          <p className="text-lg font-bold text-slate-900">ບໍ່ພົບລົດ</p>
          <p className="mt-2 text-sm text-slate-600">{error ?? "Car not found"}</p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            ກັບໜ້າຫຼັກ
          </Link>
        </main>
      </div>
    );
  }

  const seller = car.certified
    ? "CERTIFIED"
    : (car.seller_type ?? "private").toUpperCase();

  const specs = [
    { icon: Gauge, label: "ໄລຍະທາງ", value: `${car.mileage_km.toLocaleString()} km` },
    { icon: Settings2, label: "ເກຍ", value: car.transmission ?? "—" },
    { icon: Fuel, label: "ເຊື້ອໄຟ", value: car.fuel_type ?? "—" },
    { icon: Car, label: "ຕົວຖັງ", value: car.body_type ?? "—" },
    { icon: Palette, label: "ສີ", value: car.color_lo || car.color_en || "—" },
    { icon: MapPin, label: "ສະຖານທີ່", value: car.location ?? "—" },
  ];

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 lg:pb-10">
        <nav className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-600">
          <Link href="/" className="hover:text-blue-600">
            ໜ້າຫຼັກ
          </Link>
          <span>/</span>
          <span className="text-slate-900">{car.model}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <CarImage
                src={car.images?.[0] ?? car.image_url}
                alt={`${car.brand} ${car.model}`}
                fill
                priority
              />
              <div className="absolute right-4 top-4">
                <FavoriteButton carId={car.id} />
              </div>
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                {car.is_recommended && <Badge color="bg-amber-500">ລົດແນະນຳ</Badge>}
                {car.is_popular && <Badge color="bg-blue-600">ຍອດນິຍົມ</Badge>}
                {car.is_ev && <Badge color="bg-sky-500">EV</Badge>}
                {car.condition_grade && (
                  <Badge color="bg-slate-900">Grade {car.condition_grade}</Badge>
                )}
              </div>
            </div>

            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">ລາຍລະອຽດ</h2>
              {car.description_lo ? (
                <p className="mt-3 text-base leading-relaxed text-slate-700">{car.description_lo}</p>
              ) : (
                <p className="mt-3 text-slate-500">ບໍ່ມີລາຍລະອຽດເພີ່ມເຕີມ</p>
              )}
              {car.description_en && (
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{car.description_en}</p>
              )}
            </section>
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-blue-700">
                  {car.brand} • {car.year}
                </span>
                {car.certified && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Certified
                  </span>
                )}
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {seller}
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 lg:text-3xl">
                {car.model}
              </h1>

              <div className="mt-5 rounded-xl bg-gradient-to-br from-blue-50 to-slate-50 p-5">
                <p className="text-3xl font-extrabold text-blue-600">
                  ${car.price_usd.toLocaleString()}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  {car.price_lak.toLocaleString()} LAK
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {specs.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 p-3"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900">{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3">
                <Link
                  href={`/loan?price=${car.price_usd}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-600/25 hover:bg-blue-700"
                >
                  <Calculator className="h-5 w-5" />
                  ຄຳນວນສິນເຊື່ອລົດຄັນນີ້
                </Link>
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white py-3.5 text-sm font-bold text-slate-900 hover:bg-slate-50"
                >
                  <Phone className="h-5 w-5" />
                  ຕິດຕໍ່ຜູ້ຂາຍ
                </button>
                {car.seller_phone && (
                  <a
                    href={`tel:${car.seller_phone}`}
                    className="block text-center text-sm font-semibold text-blue-600 hover:underline"
                  >
                    ໂທດຽວ: {car.seller_phone}
                  </a>
                )}
              </div>
            </div>

            <Link
              href="/"
              className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
            >
              <ArrowLeft className="h-4 w-4" />
              ກັບໄປຊອກຫາລົດ
            </Link>
          </div>
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-4 backdrop-blur lg:hidden">
        <div className="flex gap-3">
          <Link
            href={`/loan?price=${car.price_usd}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white"
          >
            <Calculator className="h-4 w-4" />
            ສິນເຊື່ອ
          </Link>
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white"
          >
            <Phone className="h-4 w-4" />
            ຕິດຕໍ່
          </button>
        </div>
      </div>

      <ContactSellerModal
        open={contactOpen}
        carId={car.id}
        carTitle={`${car.brand} ${car.model}`}
        sellerPhone={car.seller_phone}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}

function Badge({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span className={`rounded-full px-3 py-1 text-[11px] font-bold text-white ${color}`}>
      {children}
    </span>
  );
}
