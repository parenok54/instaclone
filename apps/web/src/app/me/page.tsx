"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";

export default function MePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/auth/login");
      return;
    }
    (async () => {
      try {
        const data = await apiFetch<{ user: any }>("/auth/me");
        setUser(data.user);
      } catch (e: any) {
        setError(e.message || "Auth error");
        router.replace("/auth/login");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  function onLogout() {
    clearToken();
    router.push("/auth/login");
  }

  if (loading) return <main className="p-6">Загрузка...</main>;
  if (error) return <main className="p-6 text-red-600">{error}</main>;

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Мой профиль</h1>
      <div className="mt-4 space-y-1">
        <div><span className="font-medium">ID:</span> {user?.userId ?? user?.id}</div>
        <div><span className="font-medium">Email:</span> {user?.email}</div>
        <div><span className="font-medium">Username:</span> {user?.username}</div>
      </div>
      <button onClick={onLogout} className="mt-6 rounded bg-black px-4 py-2 text-white">Выйти</button>
    </main>
  );
}
