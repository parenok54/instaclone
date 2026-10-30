"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/auth";
import { Compass, Heart, MessageCircle } from "lucide-react";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (getToken()) {
      router.replace("/feed");
    }
  }, [router]);

  return (
    <main className="flex min-h-[85vh] items-center justify-center px-4 py-8 select-none text-white">
      <div className="flex max-w-4xl w-full items-center justify-center gap-12">
        {/* Phone Preview */}
        <div className="hidden lg:flex relative w-[310px] h-[580px] rounded-[45px] border-[8px] border-neutral-800 bg-black shadow-2xl overflow-hidden flex-col">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-4 bg-neutral-800 rounded-b-xl z-20" />

          <div className="flex-1 overflow-hidden flex flex-col pt-5">
            <div className="px-4 py-2 border-b border-neutral-900 flex items-center justify-between">
              <span className="font-serif italic font-bold text-lg text-white">Instagram</span>
              <Heart className="h-4 w-4 text-white" />
            </div>

            <div className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-[#f09433] to-[#bc1888] p-[1.5px]">
                  <img
                    src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=100&auto=format&fit=crop&q=80"
                    alt="avatar"
                    className="h-full w-full rounded-full object-cover bg-black"
                  />
                </div>
                <span className="text-xs font-semibold text-white">k391army</span>
              </div>
              <div className="aspect-square rounded-lg overflow-hidden bg-neutral-900">
                <img
                  src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=500&auto=format&fit=crop&q=80"
                  alt="post"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex gap-3 mt-2 text-white">
                <Heart className="h-4 w-4 fill-[#ff3040] text-[#ff3040]" />
                <MessageCircle className="h-4 w-4" />
              </div>
              <p className="text-[11px] mt-1 text-neutral-300">
                <strong>k391army</strong> it was so awesome to work with the guys...
              </p>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="w-full max-w-sm space-y-3">
          <div className="rounded-xl border border-neutral-800 bg-[#121212] p-8 text-center shadow-2xl">
            <h1 className="font-serif italic font-extrabold text-4xl tracking-tight text-white mb-6">
              Instagram
            </h1>

            <p className="text-xs font-medium text-neutral-400 mb-6 leading-relaxed">
              Делитесь моментами, смотрите публикации друзей и вдохновляйтесь каждый день.
            </p>

            <div className="space-y-2.5">
              <Link
                href="/auth/login"
                className="block w-full rounded-lg bg-[#0095f6] py-2.5 text-xs font-semibold text-white transition hover:bg-[#1877f2]"
              >
                Войти
              </Link>
              <Link
                href="/auth/register"
                className="block w-full rounded-lg border border-neutral-800 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
              >
                Зарегистрироваться
              </Link>
            </div>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#121212] px-3 text-neutral-500">или</span>
              </div>
            </div>

            <Link
              href="/feed"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0095f6] hover:underline"
            >
              <Compass className="h-4 w-4" />
              Смотреть ленту без входа
            </Link>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-[#121212] p-3 text-center text-[11px] text-neutral-500">
            © 2026 INSTAGRAM FROM META
          </div>
        </div>
      </div>
    </main>
  );
}
