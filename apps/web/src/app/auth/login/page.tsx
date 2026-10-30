"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { setToken } from "@/lib/auth";
import { API_URL } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Неверный email или пароль");
      if (data?.accessToken) setToken(data.accessToken);
      router.push("/feed");
    } catch (err: any) {
      setError(err.message || "Ошибка авторизации");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[85vh] max-w-sm flex-col justify-center px-4 py-8 select-none text-white">
      {/* Login Card */}
      <div className="rounded-xl border border-neutral-800 bg-[#121212] p-8 text-center shadow-2xl">
        <h1 className="font-serif italic font-extrabold text-3xl tracking-tight text-white mb-8">
          Instagram
        </h1>

        <form onSubmit={onSubmit} className="space-y-2.5">
          {error && (
            <div className="rounded-xl bg-red-950/50 border border-red-800 p-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <div>
            <input
              type="email"
              placeholder="Электронный адрес"
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-neutral-600"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <input
              type="password"
              placeholder="Пароль"
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-neutral-600"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#0095f6] py-2 text-xs font-semibold text-white transition hover:bg-[#1877f2] disabled:opacity-50"
            >
              {loading ? "Вход..." : "Войти"}
            </button>
          </div>
        </form>
      </div>

      {/* Switch to Register */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-[#121212] p-4 text-center text-xs text-neutral-400">
        У вас ещё нет аккаунта?{" "}
        <Link href="/auth/register" className="font-semibold text-[#0095f6] hover:underline">
          Зарегистрироваться
        </Link>
      </div>
    </main>
  );
}
