"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRegister } from "@/lib/api";
import { saveSession } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-semibold tracking-tight">ສ້າງບັນຊີ</h1>
        <p className="mt-1 text-sm text-slate-600">ຊື່ + ເບີໂທ (ບໍ່ຊ້ຳ) + ລະຫັດຜ່ານ</p>

        <form
          className="mt-6 space-y-4 rounded-2xl border bg-white p-5 shadow-sm"
          onSubmit={async (e) => {
            e.preventDefault();
            setError(null);
            setLoading(true);
            try {
              const result = await apiRegister({ name, phone, password });
              saveSession({
                access_token: result.tokens.access_token,
                refresh_token: result.tokens.refresh_token,
                name: result.user.name ?? name,
                phone: result.user.phone ?? phone,
                role: result.user.role,
              });
              router.push("/");
              router.refresh();
            } catch (err: unknown) {
              setError(err instanceof Error ? err.message : "Register failed");
            } finally {
              setLoading(false);
            }
          }}
        >
          <Field label="ຊື່">
            <input
              className="w-full rounded-xl border px-3 py-2 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ຊື່ຂອງທ່ານ"
              required
            />
          </Field>
          <Field label="ເບີໂທ">
            <input
              className="w-full rounded-xl border px-3 py-2 text-sm"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="20xxxxxxxx"
              required
            />
          </Field>
          <Field label="ລະຫັດ (ຢ່າງໜ້ອຍ 8 ຕົວ)">
            <input
              className="w-full rounded-xl border px-3 py-2 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="********"
              minLength={8}
              required
            />
          </Field>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "ກຳລັງສ້າງ..." : "ລົງທະບຽນ"}
          </button>
          <Link className="block text-center text-sm text-slate-600 underline" href="/login">
            ມີບັນຊີແລ້ວ — ເຂົ້າສູ່ລະບົບ
          </Link>
        </form>
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-semibold text-slate-600">{label}</div>
      {children}
    </label>
  );
}
