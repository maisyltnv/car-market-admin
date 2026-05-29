"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { createCar, uploadImage } from "@/lib/api";
import { AuthError, isLoggedIn } from "@/lib/auth";
import { useRouter } from "next/navigation";

const BRANDS = ["Toyota", "Hyundai", "Kia", "Ford", "BYD", "Honda", "Mazda", "Mitsubishi", "Nissan"];
const YEARS = Array.from({ length: 25 }, (_, i) => 2026 - i);
const LAK_PER_USD = 21800;

/** ສີຕົວອັກສອນໃນ input ໃຫ້ແຈ້ງ (ກັນ placeholder ຈาง + dark mode) */
const INPUT =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base font-medium text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25";

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

function isValidImageUrl(url: string): boolean {
  const u = url.trim();
  if (!u) return true;
  try {
    const parsed = new URL(u);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function SellCarModal({ open, onClose, onSuccess }: Props) {
  const router = useRouter();
  const [brand, setBrand] = useState("Toyota");
  const [model, setModel] = useState("");
  const [year, setYear] = useState(2022);
  const [priceUsd, setPriceUsd] = useState("");
  const [mileage, setMileage] = useState("");
  const [transmission, setTransmission] = useState("Auto");
  const [fuel, setFuel] = useState("Petrol");
  const [bodyType, setBodyType] = useState("SUV");
  const [colorLo, setColorLo] = useState("ຂາວ");
  const [colorEn, setColorEn] = useState("White");
  const [location, setLocation] = useState("ວຽງຈັນ");
  const [descLo, setDescLo] = useState("");
  const [descEn, setDescEn] = useState("");
  const [imageUrl, setImageUrl] = useState(
    "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800",
  );
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [createdCarId, setCreatedCarId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setError(null);
      setSuccess(false);
    }
  }, [open]);

  if (!open) return null;

  const priceNum = parseFloat(priceUsd) || 0;
  const lakApprox = Math.round(priceNum * LAK_PER_USD);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoggedIn()) {
      setError("ກະລຸນາ login ກ່ອນລົງຂາຍລົດ");
      return;
    }
    if (!isValidImageUrl(imageUrl)) {
      setError("ລິ້ງຮູບຕ້ອງເລີ່ມດ້ວຍ http:// ຫຼື https://");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      let finalImage = imageUrl.trim();
      const created = await createCar({
        brand,
        model: model.trim(),
        year,
        price_usd: priceNum,
        mileage_km: parseInt(mileage, 10) || 0,
        transmission,
        fuel_type: fuel,
        body_type: bodyType,
        location,
        color_lo: colorLo,
        color_en: colorEn,
        description_lo: descLo,
        description_en: descEn,
        image_url: finalImage,
        image_urls: finalImage ? [finalImage] : undefined,
        seller_type: "private",
      });
      setCreatedCarId(created.id);
      setSuccess(true);
      onSuccess?.();
    } catch (err: unknown) {
      if (err instanceof AuthError) {
        setError(err.message);
        if (err.code === "session_expired") {
          setTimeout(() => router.push("/login"), 1500);
        }
      } else {
        setError(err instanceof Error ? err.message : "ສົ່ງບໍ່ສຳເລັດ");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-8 sm:pt-12">
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white text-slate-900 shadow-2xl [color-scheme:light]"
        role="dialog"
        aria-labelledby="sell-car-title"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 rounded-t-2xl">
          <div>
            <h2 id="sell-car-title" className="text-xl font-bold text-slate-900">
              ລົງຂາຍລົດຂອງທ່ານ
            </h2>
            <p className="text-sm font-medium text-slate-600">List your car for sale</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-5 w-5 text-slate-800" strokeWidth={2.5} />
          </button>
        </div>

        {success ? (
          <div className="space-y-4 p-8 text-center">
            <p className="text-lg font-bold text-emerald-600">ລົງຂາຍສຳເລັດ!</p>
            <p className="text-sm font-medium text-slate-700">
              ລົດຂອງທ່ານເຜີຍແຜ່ໃນໜ້າຫຼັກແລ້ວ — ກວດຮູບໄດ້ທີ່ລິ້ງຂ້າງລຸ່ມ
            </p>
            <div className="flex flex-col gap-2">
              {createdCarId && (
                <a
                  href={`/cars/${createdCarId}`}
                  className="rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700"
                >
                  ເບິ່ງລົດຂອງຂ້ອຍ
                </a>
              )}
              <a
                href="/my-cars"
                className="rounded-xl border border-slate-300 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50"
              >
                ລົດທັງໝົດທີ່ຂ້ອຍລົງ
              </a>
              <button
                type="button"
                onClick={onClose}
                className="text-sm font-medium text-slate-600 underline"
              >
                ປິດ
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="max-h-[70vh] space-y-4 overflow-y-auto px-5 py-4">
            <Field label="ຍີ່ຫໍ້ລົດ *" required>
              <select
                className={INPUT}
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              >
                {BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="ລຸ້ນລົດ *" required>
              <input
                className={INPUT}
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. Hilux Vigo / Accent EL"
                required
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="ປີຜະລິດ *" required>
                <select
                  className={INPUT}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="ລາຄາຂາຍ (USD) *" required>
                <input
                  type="number"
                  min={1}
                  className={INPUT}
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(e.target.value)}
                  placeholder="15000"
                  required
                />
              </Field>
            </div>
            {priceNum > 0 && (
              <p className="-mt-2 text-sm font-semibold text-slate-700">
                ≈ {lakApprox.toLocaleString()} LAK (ອັດຕາແລກປ່ຽນປະມານ)
              </p>
            )}

            <Field label="ໄລຍະທາງ (KM)">
              <input
                type="number"
                className={INPUT}
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                placeholder="35000"
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="ເກຍ">
                <select
                  className={INPUT}
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                >
                  <option>Auto</option>
                  <option>Manual</option>
                </select>
              </Field>
              <Field label="ເຊື້ອໄຟ">
                <select
                  className={INPUT}
                  value={fuel}
                  onChange={(e) => setFuel(e.target.value)}
                >
                  <option>Petrol</option>
                  <option>Diesel</option>
                  <option>Electric</option>
                  <option>Hybrid</option>
                </select>
              </Field>
            </div>

            <Field label="ປະເພດຕົວຖັງ">
              <select
                className={INPUT}
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value)}
              >
                {["SUV", "Sedan", "Pickup", "Hatchback", "Van"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="ສີ (ລາວ)">
                <input
                  className={INPUT}
                  value={colorLo}
                  onChange={(e) => setColorLo(e.target.value)}
                />
              </Field>
              <Field label="ສີ (English)">
                <input
                  className={INPUT}
                  value={colorEn}
                  onChange={(e) => setColorEn(e.target.value)}
                />
              </Field>
            </div>

            <Field label="ສະຖານທີ່">
              <input
                className={INPUT}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </Field>

            <Field label="ລາຍລະອຽດ (ລາວ)">
              <textarea
                className={INPUT}
                rows={2}
                value={descLo}
                onChange={(e) => setDescLo(e.target.value)}
              />
            </Field>

            <Field label="ລາຍລະອຽດ (English)">
              <textarea
                className={INPUT}
                rows={2}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
              />
            </Field>

            <Field label="ອັບໂຫຼດຮູບຈາກເຄື່ອງ">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="block w-full text-sm text-slate-800"
                disabled={uploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  setError(null);
                  try {
                    const url = await uploadImage(file);
                    setImageUrl(url);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "ອັບໂຫຼດບໍ່ສຳເລັດ");
                  } finally {
                    setUploading(false);
                  }
                }}
              />
              {uploading && (
                <p className="mt-1 text-xs font-medium text-blue-600">ກຳລັງອັບໂຫຼດ...</p>
              )}
            </Field>

            <Field label="ຫຼື ລິ້ງຮູບ (URL)">
              <input
                className={INPUT}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/car.jpg"
              />
            </Field>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="sticky bottom-0 w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "ກຳລັງສົ່ງ..." : "ສົ່ງລົງຂາຍ"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-slate-800">
        {label}
        {required ? <span className="text-red-600"> *</span> : null}
      </span>
      {children}
    </label>
  );
}
