"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, getImageUrl } from "@/lib/api";
import { getCurrentUser, getToken } from "@/lib/auth";
import { ArrowLeft, Check, Upload } from "lucide-react";
import Link from "next/link";

export default function ProfileSettingsPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState<string>("");
  const [bio, setBio] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    if (!getToken()) {
      router.replace("/auth/login");
      return;
    }
    const current = getCurrentUser();
    if (current?.username) setUsername(current.username);

    (async () => {
      try {
        const res = await apiFetch<{
          profile: { name: string | null; bio: string | null; avatarUrl: string | null };
        }>("/profiles/me");
        setName(res.profile?.name ?? "");
        setBio(res.profile?.bio ?? "");
        setAvatarUrl(res.profile?.avatarUrl ?? "");
      } catch (e: any) {
        setError(e.message || "Не удалось загрузить данные профиля");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await apiFetch<{ url: string }>("/upload", {
        method: "POST",
        body: formData,
      });

      setAvatarUrl(uploadRes.url);
    } catch (e: any) {
      setError(e.message || "Ошибка загрузки фото");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await apiFetch("/profiles/me", {
        method: "PATCH",
        body: JSON.stringify({ name, bio, avatarUrl }),
      });
      setSuccess("Профиль успешно сохранен!");
      setTimeout(() => {
        router.push(username ? `/profile/${username}` : "/me");
      }, 700);
    } catch (e: any) {
      setError(e.message || "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-lg p-12 flex justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-white" />
      </main>
    );
  }

  const effectiveAvatar = avatarUrl
    ? getImageUrl(avatarUrl)
    : `https://api.dicebear.com/7.x/identicon/svg?seed=${username || "user"}`;

  return (
    <main className="mx-auto max-w-xl px-4 py-8 text-white select-none">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href={username ? `/profile/${username}` : "/me"}
          className="flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Назад в профиль
        </Link>
        <h1 className="text-base font-semibold text-white">Редактировать профиль</h1>
        <div className="w-16" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-[#121212] p-6 shadow-2xl">
        {/* Avatar Card */}
        <div className="flex items-center gap-4 rounded-xl bg-neutral-900 p-4 mb-6">
          <img
            src={effectiveAvatar}
            alt="avatar"
            className="h-16 w-16 rounded-full object-cover border border-neutral-800"
          />
          <div>
            <div className="text-sm font-semibold text-white">{username || "Пользователь"}</div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="mt-1 text-xs font-semibold text-[#0095f6] hover:underline flex items-center gap-1.5"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploadingAvatar ? "Загрузка..." : "Изменить фото профиля"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {error && <div className="rounded-xl bg-red-950/50 border border-red-800 p-3 text-xs text-red-300">{error}</div>}
          {success && (
            <div className="rounded-xl bg-green-950/50 border border-green-800 p-3 text-xs text-green-300 flex items-center gap-2">
              <Check className="h-4 w-4" />
              {success}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              Имя
            </label>
            <input
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-2.5 text-xs text-white outline-none focus:border-neutral-600"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ваше имя"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              О себе (Био)
            </label>
            <textarea
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-2.5 text-xs text-white outline-none focus:border-neutral-600 resize-none"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Расскажите о себе..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              Ссылка на аватар (URL)
            </label>
            <input
              className="w-full rounded-xl border border-neutral-800 bg-neutral-900 p-2.5 text-xs text-white outline-none focus:border-neutral-600"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#0095f6] py-2.5 text-xs font-semibold text-white transition hover:bg-[#1877f2] disabled:opacity-50"
            >
              {saving ? "Сохранение..." : "Сохранить изменения"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
