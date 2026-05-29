"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { submitInquiry } from "@/lib/api";
import { getSession, getValidAccessToken } from "@/lib/auth";

const INPUT =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base font-medium text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25";

type Props = {
  open: boolean;
  carId: string;
  carTitle: string;
  sellerPhone?: string;
  onClose: () => void;
};

export function ContactSellerModal({ open, carId, carTitle, sellerPhone, onClose }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    const s = getSession();
    if (s?.name) setName(s.name);
    if (s?.phone) setPhone(s.phone);
    setError(null);
    setDone(false);
  }, [open]);

  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = await getValidAccessToken().catch(() => null);
      await submitInquiry(
        carId,
        { name: name.trim(), phone: phone.trim(), message: message.trim() },
        token,
      );
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ສົ່ງບໍ່ສຳເລັດ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">ຕິດຕໍ່ຜູ້ຂາຍ</h2>
            <p className="mt-1 text-sm text-slate-600">{carTitle}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {sellerPhone && (
          <p className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800">
            ເບີຜູ້ຂາຍ:{" "}
            <a href={`tel:${sellerPhone}`} className="underline">
              {sellerPhone}
            </a>
          </p>
        )}

        {done ? (
          <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-center text-sm font-semibold text-emerald-800">
            ສົ່ງຄຳຖາມສຳເລັດ — ທີມງານຈະຕິດຕໍ່ກັບຄືນໃນໄວໆນີ້
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-sm font-semibold text-slate-800">ຊື່</span>
              <input className={`${INPUT} mt-1`} value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-800">ເບີໂທ</span>
              <input className={`${INPUT} mt-1`} value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-800">ຂໍ້ຄວາມ</span>
              <textarea
                className={`${INPUT} mt-1 min-h-[100px]`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="ສົນໃຈລົດຄັນນີ້, ຢາກນັດເບິ່ງລົດ..."
              />
            </label>
            {error && <p className="text-sm font-medium text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? "ກຳລັງສົ່ງ..." : "ສົ່ງຄຳຖາມ"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
