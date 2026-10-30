"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch, getImageUrl } from "@/lib/api";
import { getCurrentUser, getToken } from "@/lib/auth";
import PostModal from "@/components/PostModal";
import {
  Camera,
  Grid,
  Heart,
  MessageCircle,
  Settings,
  UserCheck,
  UserPlus,
} from "lucide-react";

type ProfileData = {
  id: string;
  username: string;
  name?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
  isMe: boolean;
};

type PostGridItem = {
  id: string;
  caption?: string | null;
  createdAt: string;
  media: Array<{ id: string; url: string; type: string }>;
  likesCount: number;
  commentsCount: number;
};

export default function UserProfilePage() {
  const params = useParams();
  const username = params?.username as string;
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [posts, setPosts] = useState<PostGridItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [following, setFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingLoading, setFollowingLoading] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const currentUser = getCurrentUser();

  useEffect(() => {
    if (!username) return;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const profData = await apiFetch<{ profile: ProfileData }>(
          `/profiles/by-username/${encodeURIComponent(username)}`
        );
        setProfile(profData.profile);
        setFollowing(profData.profile.isFollowing);
        setFollowersCount(profData.profile.followersCount);

        const postsData = await apiFetch<{ items: PostGridItem[] }>(
          `/users/${profData.profile.id}/posts?limit=30`
        );
        setPosts(postsData.items);
      } catch (e: any) {
        setError(e.message || "Пользователь не найден");
      } finally {
        setLoading(false);
      }
    })();
  }, [username]);

  async function handleToggleFollow() {
    if (!profile || followingLoading) return;
    if (!getToken()) {
      router.push("/auth/login");
      return;
    }

    setFollowingLoading(true);
    const prevFollowing = following;
    const prevCount = followersCount;

    setFollowing(!prevFollowing);
    setFollowersCount(prevFollowing ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res = await apiFetch<{ following: boolean; followersCount: number }>(
        `/users/${profile.id}/follow`,
        { method: "POST" }
      );
      setFollowing(res.following);
      setFollowersCount(res.followersCount);
    } catch {
      setFollowing(prevFollowing);
      setFollowersCount(prevCount);
    } finally {
      setFollowingLoading(false);
    }
  }

  function handlePostDeleted(deletedId: string) {
    setPosts((prev) => prev.filter((p) => p.id !== deletedId));
    setProfile((prev) => (prev ? { ...prev, postsCount: Math.max(0, prev.postsCount - 1) } : null));
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl p-12 flex justify-center items-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-white" />
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="mx-auto max-w-xl p-8 text-center text-white">
        <h2 className="text-xl font-bold">К сожалению, эта страница недоступна</h2>
        <p className="mt-2 text-sm text-neutral-400">
          Возможно, вы воспользовались недействительной ссылкой или страница была удалена.
        </p>
        <Link
          href="/feed"
          className="mt-6 inline-block rounded-xl bg-[#0095f6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1877f2]"
        >
          Назад в ленту
        </Link>
      </main>
    );
  }

  const avatarSrc = profile.avatarUrl
    ? getImageUrl(profile.avatarUrl)
    : `https://api.dicebear.com/7.x/identicon/svg?seed=${profile.username}`;

  return (
    <main className="mx-auto max-w-[935px] px-4 py-8 text-white select-none">
      {/* Profile Header */}
      <header className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-20 pb-10 border-b border-neutral-800">
        {/* Avatar */}
        <div className="shrink-0">
          <div className="h-28 w-28 md:h-36 md:w-36 rounded-full p-[3px] bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888]">
            <img
              src={avatarSrc}
              alt={profile.username}
              className="h-full w-full rounded-full object-cover bg-black"
            />
          </div>
        </div>

        {/* Info Column */}
        <div className="flex-1 space-y-5 text-center md:text-left">
          {/* Top row: username & actions */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
            <h1 className="text-xl font-normal text-white">{profile.username}</h1>

            {profile.isMe ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/settings/profile"
                  className="rounded-lg bg-neutral-800 px-4 py-1.5 text-sm font-semibold text-white hover:bg-neutral-700 transition"
                >
                  Редактировать профиль
                </Link>
                <Link
                  href="/settings/profile"
                  className="rounded-lg p-1.5 text-neutral-300 hover:text-white hover:bg-neutral-800"
                >
                  <Settings className="h-5 w-5" />
                </Link>
              </div>
            ) : (
              <button
                onClick={handleToggleFollow}
                disabled={followingLoading}
                className={`flex items-center gap-1.5 rounded-lg px-6 py-1.5 text-sm font-semibold transition ${
                  following
                    ? "bg-neutral-800 text-white hover:bg-neutral-700"
                    : "bg-[#0095f6] text-white hover:bg-[#1877f2]"
                }`}
              >
                {following ? (
                  <>
                    <UserCheck className="h-4 w-4" />
                    Вы подписаны
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    Подписаться
                  </>
                )}
              </button>
            )}
          </div>

          {/* Stats row */}
          <div className="flex justify-center md:justify-start gap-8 text-sm">
            <div>
              <span className="font-semibold text-white">{profile.postsCount}</span>{" "}
              <span className="text-neutral-300">публикаций</span>
            </div>
            <div>
              <span className="font-semibold text-white">{followersCount}</span>{" "}
              <span className="text-neutral-300">подписчиков</span>
            </div>
            <div>
              <span className="font-semibold text-white">{profile.followingCount}</span>{" "}
              <span className="text-neutral-300">подписок</span>
            </div>
          </div>

          {/* Bio block */}
          <div className="text-sm">
            {profile.name && <div className="font-semibold text-white">{profile.name}</div>}
            {profile.bio && (
              <div className="mt-1 whitespace-pre-wrap text-neutral-300">{profile.bio}</div>
            )}
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex justify-center">
        <div className="flex items-center gap-2 border-t border-white px-4 py-3 text-xs font-semibold tracking-widest uppercase text-white">
          <Grid className="h-3.5 w-3.5" />
          Публикации
        </div>
      </div>

      {/* Posts Grid 3x3 */}
      {posts.length === 0 ? (
        <div className="py-20 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-neutral-700 text-neutral-400">
            <Camera className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-xl font-bold text-white">Пока нет публикаций</h3>
          {profile.isMe && (
            <Link
              href="/posts/new"
              className="mt-3 inline-block text-sm font-semibold text-[#0095f6] hover:underline"
            >
              Поделитесь своим первым фото
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1 md:gap-4 mt-2">
          {posts.map((p) => {
            const mediaUrl = p.media && p.media[0] ? getImageUrl(p.media[0].url) : "";
            return (
              <div
                key={p.id}
                onClick={() => setSelectedPostId(p.id)}
                className="group relative aspect-square cursor-pointer overflow-hidden bg-neutral-900"
              >
                {mediaUrl ? (
                  <img
                    src={mediaUrl}
                    alt={p.caption || "post"}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-neutral-600 text-xs">
                    Без медиа
                  </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 flex items-center justify-center gap-6 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                  <div className="flex items-center gap-1.5 font-bold text-white">
                    <Heart className="h-5 w-5 fill-white" />
                    <span>{p.likesCount}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-bold text-white">
                    <MessageCircle className="h-5 w-5 fill-white" />
                    <span>{p.commentsCount}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Post Modal */}
      {selectedPostId && (
        <PostModal
          postId={selectedPostId}
          onClose={() => setSelectedPostId(null)}
          onPostDeleted={handlePostDeleted}
        />
      )}
    </main>
  );
}
