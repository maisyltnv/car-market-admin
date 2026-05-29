"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Car, Calculator, LogOut, User } from "lucide-react";
import { clearSession, getSession, type UserSession } from "@/lib/auth";
import { SellCarModal } from "@/components/sell-car-modal";

export function SiteHeader({ onCarListed }: { onCarListed?: () => void }) {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [sellOpen, setSellOpen] = useState(false);

  useEffect(() => {
    setSession(getSession());
  }, []);

  function logout() {
    clearSession();
    setSession(null);
    router.push("/");
    router.refresh();
  }

  function openSell() {
    if (!getSession()) {
      router.push("/login");
      return;
    }
    setSellOpen(true);
  }

  const label = session?.name || session?.phone;

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
              <Car className="h-6 w-6" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-slate-900">ຕະຫຼາດລົດມືສອງ</div>
              <div className="text-[11px] font-semibold tracking-wide text-blue-600">
                KOLAO PRE-OWNED CHANNELS
              </div>
            </div>
          </Link>
          <nav className="ml-auto flex items-center gap-2">
          <Link
            href="/my-cars"
            className="hidden rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:inline-block"
          >
            ລົດຂອງຂ້ອຍ
          </Link>
          <Link
            href="/favorites"
            className="hidden rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:inline-block"
          >
            ທີ່ມັກ
          </Link>
          <Link
            href="/loan"
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:flex"
          >
            <Calculator className="h-4 w-4" />
            ສິນເຊື່ອ
          </Link>
            <Link
              href="/admin"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
            >
              Admin
            </Link>
            {session ? (
              <>
                <span className="hidden items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 sm:flex">
                  <User className="h-4 w-4" />
                  {label}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">ອອກ</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Login
              </Link>
            )}
            <button
              type="button"
              onClick={openSell}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-md shadow-blue-600/30 hover:bg-blue-700"
            >
              ລົງຂາຍລົດ
            </button>
          </nav>
        </div>
      </header>

      <SellCarModal
        open={sellOpen}
        onClose={() => setSellOpen(false)}
        onSuccess={onCarListed}
      />
    </>
  );
}
