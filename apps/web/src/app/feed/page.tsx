"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

type Media = { id: string; url: string; type: string; width?: number | null; height?: number | null; duration?: number | null };
type Post = { id: string; authorId: string; caption?: string | null; createdAt: string; media: Media[] };

type FeedResponse = { items: Post[]; nextCursor: string | null };

export default function FeedPage() {
  const router = useRouter();
  const [items, setItems] = useState<Post[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/auth/login");
      return;
    }
    (async () => {
      try {
        const data = await apiFetch<FeedResponse>(`/posts/feed?limit=10`);
        setItems(data.items);
        setCursor(data.nextCursor);
      } catch (e: any) {
        setError(e.message || "Ошибка загрузки ленты");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  async function loadMore() {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const data = await apiFetch<FeedResponse>(`/posts/feed?limit=10&cursor=${encodeURIComponent(cursor)}`);
      setItems((prev) => [...prev, ...data.items]);
      setCursor(data.nextCursor);
    } catch (e: any) {
      setError(e.message || "Ошибка загрузки");
    } finally {
      setLoadingMore(false);
    }
  }

  if (loading) return <main className="p-6">Загрузка...</main>;
  if (error) return <main className="p-6 text-red-600">{error}</main>;

  return (
    <main className="mx-auto max-w-2xl p-4">
      <h1 className="text-2xl font-bold">Лента</h1>
      <div className="mt-4 space-y-6">
        {items.map((p) => (
          <article key={p.id} className="rounded border p-4">
            {p.caption && <p className="mb-2 whitespace-pre-wrap">{p.caption}</p>}
            <div className="grid gap-2" style={{ gridTemplateColumns: "1fr" }}>
              {p.media?.map((m) => (
                <div key={m.id} className="overflow-hidden rounded bg-gray-50">
                  {/* Используем img, чтобы не настраивать next/image домены */}
                  <img src={m.url} alt={m.type || "media"} className="w-full h-auto object-cover" />
                </div>
              ))}
            </div>
            <div className="mt-2 text-sm text-gray-500">{new Date(p.createdAt).toLocaleString()}</div>
          </article>
        ))}
      </div>
      <div className="mt-6">
        {cursor ? (
          <button onClick={loadMore} disabled={loadingMore} className="rounded border px-4 py-2">
            {loadingMore ? "Загрузка..." : "Показать ещё"}
          </button>
        ) : (
          <div className="text-center text-gray-500">Больше постов нет</div>
        )}
      </div>
    </main>
  );
}
