import Link from "next/link";
import type { Car } from "@/lib/api";
import { CarImage } from "@/components/car-image";
import { ArrowRight, Fuel, Gauge, MapPin, Settings2 } from "lucide-react";

export function CarCard({ car, badge }: { car: Car; badge?: string }) {
  const seller = car.certified ? "CERTIFIED" : (car.seller_type ?? "private").toUpperCase();
  const sellerColor = car.certified
    ? "bg-emerald-600"
    : car.seller_type === "dealer"
      ? "bg-amber-500"
      : "bg-slate-800";

  return (
    <Link
      href={`/cars/${car.id}`}
      className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <article>
        <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
          <CarImage
            src={car.image_url}
            alt={`${car.brand} ${car.model}`}
            fill
            className="transition duration-500 group-hover:scale-105"
          />
          {badge && (
            <span className="absolute right-3 top-3 rounded-full bg-violet-600 px-2.5 py-1 text-[10px] font-bold text-white">
              {badge}
            </span>
          )}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {car.is_recommended && (
              <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-bold text-white">
                ລົດແນະນຳ
              </span>
            )}
            {car.is_popular && (
              <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-bold text-white">
                ຍອດນິຍົມ
              </span>
            )}
            {car.is_ev && (
              <span className="rounded-full bg-sky-500 px-2.5 py-1 text-[10px] font-bold text-white">
                EV
              </span>
            )}
            {car.condition_grade && (
              <span className="rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-bold text-white">
                Grade {car.condition_grade}
              </span>
            )}
          </div>
          {car.location && (
            <div className="absolute bottom-3 left-3 flex max-w-[70%] items-center gap-1 truncate rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white">
              <MapPin className="h-3 w-3 shrink-0" />
              {car.location}
            </div>
          )}
          <span
            className={`absolute bottom-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-bold text-white ${sellerColor}`}
          >
            {seller}
          </span>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {car.brand} • {car.year}
          </p>
          <h3 className="mt-1 line-clamp-1 text-lg font-bold text-slate-900">{car.model}</h3>
          <div className="mt-3 rounded-xl bg-slate-50 p-3">
            <p className="text-2xl font-extrabold text-blue-600">
              ${car.price_usd.toLocaleString()}
            </p>
            <p className="text-xs font-semibold text-slate-600">
              {car.price_lak.toLocaleString()} LAK
            </p>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-slate-700">
            <div className="flex flex-col items-center gap-1 rounded-lg border border-slate-100 py-2">
              <Gauge className="h-4 w-4 text-slate-500" />
              {Math.round(car.mileage_km / 1000)}K km
            </div>
            <div className="flex flex-col items-center gap-1 rounded-lg border border-slate-100 py-2">
              <Settings2 className="h-4 w-4 text-slate-500" />
              {car.transmission ?? "-"}
            </div>
            <div className="flex flex-col items-center gap-1 rounded-lg border border-slate-100 py-2">
              <Fuel className="h-4 w-4 text-slate-500" />
              {car.fuel_type ?? "-"}
            </div>
          </div>
          <span className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition group-hover:bg-slate-800">
            ເບິ່ງລາຍລະອຽດ
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </div>
      </article>
    </Link>
  );
}
