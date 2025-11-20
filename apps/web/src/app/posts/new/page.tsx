"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";

export default function NewPostPage() {
  const router = useRouter();
  const [caption, setCaption] = useState("");
  const [media, setMedia] = useState<string[]>([""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onChangeMedia(i: number, value: string) {
    setMedia((prev) => prev.map((v, idx) => (idx === i ? value : v)));
  }
  function addMedia() {
    setMedia((prev) => [...prev, ""]);
  }
  function removeMedia(i: number) {
    setMedia((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!getToken()) {
      router.replace("/auth/login");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const mediaPayload = media
        .map((u) => u.trim())
        .filter(Boolean)
        .map((u) => ({ url: u }));
      if (mediaPayload.length === 0) throw new Error("Добавьте хотя бы одно медиа");
      await apiFetch<{ post: any }>("/posts", {
        method: "POST",
        body: JSON.stringify({ caption: caption.trim() || null, media: mediaPayload }),
      });
      router.push("/feed");
    } catch (e: any) {
      setError(e.message || "Ошибка создания поста");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="text-2xl font-bold">Новый пост</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {error && <div className="rounded bg-red-100 p-3 text-red-700">{error}</div>}
        <div>
          <label className="block text-sm font-medium">Подпись (необязательно)</label>
          <textarea
            className="mt-1 w-full rounded border px-3 py-2"
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="text-sm font-medium">Ссылки на изображения/видео</div>
          {media.map((m, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="url"
                placeholder="https://..."
                className="mt-1 w-full rounded border px-3 py-2"
                value={m}
                onChange={(e) => onChangeMedia(i, e.target.value)}
                required
              />
              {media.length > 1 && (
                <button type="button" onClick={() => removeMedia(i)} className="rounded border px-3">
                  −
                </button>
              )}
            </div>
          ))}
          <button type="button" onClick={addMedia} className="rounded border px-3 py-1">
            + Добавить медиа
          </button>
        </div>
        <div>
          <button disabled={loading} className="rounded bg-black px-4 py-2 text-white">
            {loading ? "Создание..." : "Создать пост"}
          </button>
        </div>
      </form>
      <p className="mt-6 text-sm text-gray-500">
        Совет: для теста можно использовать изображения с https://picsum.photos/seed/pic/800/600
      </p>
    </main>
  );
}
