"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addFavorite, removeFavorite } from "@/lib/api";
import { isLoggedIn } from "@/lib/auth";

export function FavoriteButton({
  carId,
  initialActive = false,
  className = "",
}: {
  carId: string;
  initialActive?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [active, setActive] = useState(initialActive);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!isLoggedIn()) {
      router.push("/login");
      return;
    }
    setLoading(true);
    try {
      if (active) {
        await removeFavorite(carId);
        setActive(false);
      } else {
        await addFavorite(carId);
        setActive(true);
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      aria-label={active ? "ລຶບອອກຈາກລາຍການທີ່ມັກ" : "ບັນທຶກລາຍການທີ່ມັກ"}
      className={`inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-2.5 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 ${className}`}
    >
      <Heart
        className={`h-5 w-5 ${active ? "fill-red-500 text-red-500" : "text-slate-600"}`}
      />
    </button>
  );
}
