"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { setToken } from "@/lib/auth";
import { API_URL } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Ошибка регистрации");
      if (data?.accessToken) setToken(data.accessToken);
      router.push("/feed");
    } catch (err: any) {
      setError(err.message || "Ошибка регистрации");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[85vh] max-w-sm flex-col justify-center px-4 py-8 select-none text-white">
      {/* Register Card */}
      <div className="rounded-xl border border-neutral-800 bg-[#121212] p-8 text-center shadow-2xl">
        <h1 className="font-serif italic font-extrabold text-3xl tracking-tight text-white mb-3">
          Instagram
        </h1>

        <p className="text-xs font-semibold text-neutral-400 mb-6 leading-relaxed">
          Зарегистрируйтесь, чтобы смотреть фото и видео ваших друзей.
        </p>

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
              type="text"
              placeholder="Имя пользователя (username)"
              className="w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-neutral-600"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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
              {loading ? "Регистрация..." : "Зарегистрироваться"}
            </button>
          </div>
        </form>
      </div>

      {/* Switch to Login */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-[#121212] p-4 text-center text-xs text-neutral-400">
        Есть аккаунт?{" "}
        <Link href="/auth/login" className="font-semibold text-[#0095f6] hover:underline">
          Войти
        </Link>
      </div>
    </main>
  );
}
