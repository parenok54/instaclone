"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch, getImageUrl } from "@/lib/api";
import { Search as SearchIcon, Users } from "lucide-react";

type SearchUser = {
  id: string;
  username: string;
  name?: string | null;
  avatarUrl?: string | null;
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchUser[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch<{ results: SearchUser[] }>(
          `/profiles/search?q=${encodeURIComponent(query.trim())}`
        );
        setResults(data.results || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <main className="mx-auto max-w-xl px-4 py-8 text-white select-none">
      <h1 className="text-xl font-bold text-white mb-6">Поиск</h1>

      {/* Search Input */}
      <div className="relative">
        <SearchIcon className="absolute left-4 top-3.5 h-4 w-4 text-neutral-500" />
        <input
          type="text"
          placeholder="Поиск..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-neutral-800 bg-[#121212] py-2.5 pl-11 pr-4 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-neutral-700"
          autoFocus
        />
        {loading && (
          <div className="absolute right-4 top-3.5">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-700 border-t-white" />
          </div>
        )}
      </div>

      {/* Results List */}
      <div className="mt-6 space-y-1">
        {results.map((u) => {
          const avatar = u.avatarUrl
            ? getImageUrl(u.avatarUrl)
            : `https://api.dicebear.com/7.x/identicon/svg?seed=${u.username}`;

          return (
            <Link
              key={u.id}
              href={`/profile/${u.username}`}
              className="flex items-center justify-between rounded-xl p-3 transition hover:bg-neutral-900"
            >
              <div className="flex items-center gap-3">
                <img
                  src={avatar}
                  alt={u.username}
                  className="h-11 w-11 rounded-full object-cover bg-neutral-900"
                />
                <div className="leading-tight">
                  <span className="text-sm font-semibold text-white block">
                    {u.username}
                  </span>
                  {u.name && (
                    <span className="text-xs text-neutral-400 block mt-0.5">
                      {u.name}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-xs font-semibold text-[#0095f6]">
                Смотреть
              </span>
            </Link>
          );
        })}

        {query.trim() && !loading && results.length === 0 && (
          <div className="p-8 text-center text-xs text-neutral-500">
            Ничего не найдено по запросу «{query}».
          </div>
        )}

        {!query.trim() && (
          <div className="py-16 text-center text-neutral-600">
            <Users className="mx-auto h-12 w-12 text-neutral-700 mb-2" />
            <p className="text-xs">Начните поиск авторов и друзей</p>
          </div>
        )}
      </div>
    </main>
  );
}
