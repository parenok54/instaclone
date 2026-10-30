"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { ImagePlus, Link as LinkIcon, UploadCloud, X } from "lucide-react";

export default function NewPostPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"file" | "url">("file");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/auth/login");
    }
  }, [router]);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.type.startsWith("image/")) {
      setFile(dropped);
      setPreviewUrl(URL.createObjectURL(dropped));
    }
  }

  function resetImage() {
    setFile(null);
    setPreviewUrl(null);
    setUrlInput("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!getToken()) {
      router.replace("/auth/login");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let finalMediaUrl = "";

      if (mode === "file") {
        if (!file) throw new Error("Пожалуйста, выберите изображение");
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await apiFetch<{ url: string }>("/upload", {
          method: "POST",
          body: formData,
        });
        finalMediaUrl = uploadRes.url;
      } else {
        if (!urlInput.trim()) throw new Error("Укажите ссылку на изображение");
        finalMediaUrl = urlInput.trim();
      }

      await apiFetch<{ post: any }>("/posts", {
        method: "POST",
        body: JSON.stringify({
          caption: caption.trim() || null,
          media: [{ url: finalMediaUrl, type: "IMAGE" }],
        }),
      });

      router.push("/feed");
    } catch (e: any) {
      setError(e.message || "Ошибка создания публикации");
      setLoading(false);
    }
  }

  const effectivePreview = mode === "file" ? previewUrl : urlInput;

  return (
    <main className="mx-auto max-w-xl px-4 py-8 text-white select-none">
      <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-[#121212] shadow-2xl">
        {/* Header */}
        <div className="border-b border-neutral-800 px-6 py-3.5 text-center">
          <h1 className="text-sm font-semibold text-white">Создание публикации</h1>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="m-4 rounded-xl bg-red-950/50 border border-red-800 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Mode Switcher */}
          <div className="flex border-b border-neutral-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("file");
                resetImage();
              }}
              className={`flex-1 py-3 transition-colors flex items-center justify-center gap-2 ${
                mode === "file"
                  ? "border-b-2 border-white text-white"
                  : "text-neutral-500 hover:text-white"
              }`}
            >
              <UploadCloud className="h-4 w-4" />
              Загрузить файл
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("url");
                resetImage();
              }}
              className={`flex-1 py-3 transition-colors flex items-center justify-center gap-2 ${
                mode === "url"
                  ? "border-b-2 border-white text-white"
                  : "text-neutral-500 hover:text-white"
              }`}
            >
              <LinkIcon className="h-4 w-4" />
              По ссылке
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Image Preview / Drag Area */}
            {effectivePreview ? (
              <div className="relative aspect-square max-h-[420px] w-full overflow-hidden rounded-xl bg-black flex items-center justify-center border border-neutral-800">
                <img
                  src={effectivePreview}
                  alt="Preview"
                  className="h-full w-full object-contain"
                />
                <button
                  type="button"
                  onClick={resetImage}
                  className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white hover:bg-black"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : mode === "file" ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="flex aspect-square max-h-[340px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-800 bg-neutral-900/60 p-6 text-center transition hover:bg-neutral-900"
              >
                <div className="rounded-full bg-neutral-800 p-4">
                  <ImagePlus className="h-10 w-10 text-neutral-300" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-white">
                  Перетащите фото сюда
                </h3>
                <p className="mt-1 text-xs text-neutral-500">
                  PNG, JPG, WEBP до 15 МБ
                </p>
                <button
                  type="button"
                  className="mt-4 rounded-xl bg-[#0095f6] px-4 py-2 text-xs font-semibold text-white shadow hover:bg-[#1877f2]"
                >
                  Выбрать на компьютере
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-neutral-400">
                  URL изображения:
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-xs text-white outline-none focus:border-neutral-600"
                />
              </div>
            )}

            {/* Caption */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-400">
                Подпись к публикации:
              </label>
              <textarea
                rows={3}
                placeholder="Добавьте подпись, хэштеги..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-3 text-xs text-white outline-none focus:border-neutral-600 resize-none"
              />
            </div>
          </div>

          {/* Footer Submit */}
          <div className="border-t border-neutral-800 px-6 py-3.5 flex justify-end gap-3 bg-[#0a0a0a]">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-neutral-400 hover:text-white"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading || !effectivePreview}
              className="rounded-xl bg-[#0095f6] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#1877f2] disabled:opacity-40"
            >
              {loading ? "Публикация..." : "Поделиться"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
