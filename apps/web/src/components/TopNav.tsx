"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearToken, getToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function TopNav() {
  const [authed, setAuthed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setAuthed(!!getToken());
    const onStorage = () => setAuthed(!!getToken());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function onLogout() {
    clearToken();
    setAuthed(false);
    router.push("/auth/login");
  }

  return (
    <header className="border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold">Insta MVP</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/">Главная</Link>
          {authed ? (
            <>
              <Link className="font-medium" href="/me">Профиль</Link>
              <button onClick={onLogout} className="rounded bg-black px-3 py-1.5 text-white">Выйти</button>
            </>
          ) : (
            <>
              <Link href="/auth/login">Войти</Link>
              <Link className="rounded bg-black px-3 py-1.5 text-white" href="/auth/register">Регистрация</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
