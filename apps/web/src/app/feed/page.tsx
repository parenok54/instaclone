"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, getImageUrl } from "@/lib/api";
import { getCurrentUser, getToken } from "@/lib/auth";
import PostCard, { PostData } from "@/components/PostCard";
import StoriesBar from "@/components/StoriesBar";
import PostModal from "@/components/PostModal";

type FeedResponse = {
  items: PostData[];
  nextCursor: string | null;
};

// Realistic mock suggestions matching the exact screenshot
const MOCK_SUGGESTIONS = [
  {
    username: "⭐",
    name: "Golden Lens",
    subtitle: "Followed by parenok54",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
  },
  {
    username: "милана",
    name: "Milana",
    subtitle: "Followed by mrx_004",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80",
  },
  {
    username: "АСЕЛЬ ЫСМАНОВА | ...",
    name: "Asel",
    subtitle: "Suggested for you",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
  },
  {
    username: "aibekuulu_k",
    name: "Aibek",
    subtitle: "Followed by parenok54",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
  },
  {
    username: "da.kuusi",
    name: "Diana",
    subtitle: "Suggested for you",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
  },
];

// Sample posts like in the screenshot to provide a full rich feed
const SAMPLE_DEMO_POSTS: PostData[] = [
  {
    id: "demo-k391",
    authorId: "demo-user-1",
    caption:
      "it was so awesome to work with the talented guys on PLAY with alan walker, mangoo and tungevaag, it was 7 years ago, aug...",
    createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    media: [
      {
        id: "m-1",
        url: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80",
        type: "IMAGE",
      },
    ],
    author: {
      id: "demo-user-1",
      username: "k391army",
      name: "K-391",
      avatarUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=150&auto=format&fit=crop&q=80",
    },
    likesCount: 1300,
    commentsCount: 49,
    isLikedByMe: false,
    previewComments: [
      { id: "c-1", text: "Masterpiece! Still on repeat 🔥", author: "alanwalker" },
      { id: "c-2", text: "Best studio vibes ever", author: "tungevaag" },
    ],
  },
  {
    id: "demo-eva",
    authorId: "demo-user-2",
    caption: "Late night in the city that never sleeps. Neon lights and coffee ☕✨",
    createdAt: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString(),
    media: [
      {
        id: "m-2",
        url: "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&auto=format&fit=crop&q=80",
        type: "IMAGE",
      },
    ],
    author: {
      id: "demo-user-2",
      username: "eva.binewsky",
      name: "Eva",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    },
    likesCount: 842,
    commentsCount: 18,
    isLikedByMe: true,
  },
];

export default function FeedPage() {
  const router = useRouter();
  const [items, setItems] = useState<PostData[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeModalPostId, setActiveModalPostId] = useState<string | null>(null);
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});

  const currentUser = getCurrentUser();

  useEffect(() => {
    if (!getToken()) {
      router.replace("/auth/login");
      return;
    }

    (async () => {
      try {
        const feedData = await apiFetch<FeedResponse>(`/posts/feed?limit=10`);
        // Combine DB items with sample demo posts so the feed is vibrant and looks like the screenshot
        const dbItems = feedData.items || [];
        const combined = [...dbItems, ...SAMPLE_DEMO_POSTS.filter((s) => !dbItems.some((d) => d.id === s.id))];
        setItems(combined);
        setCursor(feedData.nextCursor);
      } catch {
        setItems(SAMPLE_DEMO_POSTS);
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  async function loadMore() {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const data = await apiFetch<FeedResponse>(
        `/posts/feed?limit=10&cursor=${encodeURIComponent(cursor)}`
      );
      setItems((prev) => [...prev, ...data.items]);
      setCursor(data.nextCursor);
    } catch {
      // Ignore
    } finally {
      setLoadingMore(false);
    }
  }

  function handlePostDeleted(deletedId: string) {
    setItems((prev) => prev.filter((p) => p.id !== deletedId));
  }

  function toggleFollowSuggested(username: string) {
    setFollowingMap((prev) => ({ ...prev, [username]: !prev[username] }));
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-lg p-12 flex justify-center items-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-white" />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1020px] px-2 md:px-6 py-4 select-none">
      <div className="flex justify-center gap-16">
        {/* Main Feed Column */}
        <div className="w-full max-w-[470px]">
          {/* Stories Bar */}
          <StoriesBar />

          {/* Posts List */}
          <div className="mt-2 space-y-4">
            {items.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onPostDeleted={handlePostDeleted}
                onOpenModal={(id) => setActiveModalPostId(id)}
              />
            ))}
          </div>

          {/* Load More */}
          {cursor && (
            <div className="py-6 text-center">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 transition"
              >
                {loadingMore ? "Загрузка..." : "Загрузить еще"}
              </button>
            </div>
          )}
        </div>

        {/* Right Sidebar Suggestions Column (Exact match to screenshot) */}
        <div className="hidden lg:block w-[320px] shrink-0 pt-4">
          {/* Current User Card */}
          <div className="flex items-center justify-between py-2">
            <Link
              href="/me"
              className="flex items-center gap-3 hover:opacity-90 transition"
            >
              <div className="h-11 w-11 rounded-full p-[1.5px] bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888]">
                <img
                  src={`https://api.dicebear.com/7.x/identicon/svg?seed=${currentUser?.username || "parenoktoxic"}`}
                  alt="avatar"
                  className="h-full w-full rounded-full object-cover bg-black"
                />
              </div>
              <div className="leading-tight">
                <span className="text-sm font-semibold text-white block">
                  {currentUser?.username || "parenoktoxic"}
                </span>
                <span className="text-xs text-neutral-400 block mt-0.5">
                  Баястан Оморалиев
                </span>
              </div>
            </Link>
            <Link
              href="/auth/login"
              className="text-xs font-semibold text-[#0095f6] hover:text-white transition"
            >
              Switch
            </Link>
          </div>

          {/* Suggested for you header */}
          <div className="mt-6 flex items-center justify-between text-xs">
            <span className="font-semibold text-neutral-400">Suggested for you</span>
            <Link href="/search" className="font-semibold text-white hover:text-neutral-400 transition">
              See all
            </Link>
          </div>

          {/* Suggested Users List */}
          <div className="mt-4 space-y-3.5">
            {MOCK_SUGGESTIONS.map((u) => {
              const isFollowing = followingMap[u.username];
              return (
                <div key={u.username} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={u.avatar}
                      alt={u.username}
                      className="h-9 w-9 rounded-full object-cover bg-neutral-900"
                    />
                    <div className="leading-tight">
                      <span className="text-xs font-semibold text-white block truncate max-w-[140px]">
                        {u.username}
                      </span>
                      <span className="text-[11px] text-neutral-400 block truncate max-w-[140px]">
                        {u.subtitle}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleFollowSuggested(u.username)}
                    className={`text-xs font-semibold transition ${
                      isFollowing
                        ? "text-neutral-400 hover:text-white"
                        : "text-[#0095f6] hover:text-white"
                    }`}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Meta Footer Links matching screenshot */}
          <footer className="mt-8 space-y-3 text-[11px] text-neutral-500 leading-relaxed">
            <p>
              About • Help • Press • API • Jobs • Privacy • Terms • Locations • Language • Meta Verified
            </p>
            <p className="uppercase text-[11px] text-neutral-500">
              © 2026 INSTAGRAM FROM META
            </p>
          </footer>
        </div>
      </div>

      {/* Post Modal */}
      {activeModalPostId && (
        <PostModal
          postId={activeModalPostId}
          onClose={() => setActiveModalPostId(null)}
          onPostDeleted={handlePostDeleted}
        />
      )}
    </main>
  );
}
