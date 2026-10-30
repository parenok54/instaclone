"use client";

import Link from "next/link";
import { useState } from "react";
import { apiFetch, getImageUrl } from "@/lib/api";
import { getCurrentUser, getToken } from "@/lib/auth";
import {
  BadgeCheck,
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Music2,
  Repeat,
  Send,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";

export type PostData = {
  id: string;
  authorId: string;
  caption?: string | null;
  createdAt: string;
  media: Array<{ id: string; url: string; type: string }>;
  author: {
    id: string;
    username: string;
    name?: string | null;
    avatarUrl?: string | null;
  };
  likesCount: number;
  commentsCount: number;
  isLikedByMe: boolean;
  previewComments?: Array<{ id: string; text: string; author: string }>;
};

type PostCardProps = {
  post: PostData;
  onPostDeleted?: (postId: string) => void;
  onOpenModal?: (postId: string) => void;
};

export default function PostCard({ post, onPostDeleted, onOpenModal }: PostCardProps) {
  const [liked, setLiked] = useState(post.isLikedByMe);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const [comments, setComments] = useState(post.previewComments || []);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [expandedCaption, setExpandedCaption] = useState(false);

  const currentUser = getCurrentUser();
  const isMyPost = currentUser?.userId === post.authorId;

  async function handleLike() {
    if (!getToken()) return;
    const prevLiked = liked;
    const prevCount = likesCount;

    setLiked(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res = await apiFetch<{ liked: boolean; count: number }>(`/posts/${post.id}/likes`, {
        method: "POST",
      });
      setLiked(res.liked);
      setLikesCount(res.count);
    } catch {
      setLiked(prevLiked);
      setLikesCount(prevCount);
    }
  }

  function handleDoubleClick() {
    if (!liked) {
      handleLike();
    }
    setShowHeartAnim(true);
    setTimeout(() => setShowHeartAnim(false), 800);
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || submittingComment || !getToken()) return;

    setSubmittingComment(true);
    try {
      const newComment = await apiFetch<{
        id: string;
        text: string;
        author: { username: string };
      }>(`/posts/${post.id}/comments`, {
        method: "POST",
        body: JSON.stringify({ text: commentText.trim() }),
      });

      setComments((prev) => [
        ...prev,
        { id: newComment.id, text: newComment.text, author: newComment.author.username },
      ]);
      setCommentsCount((prev) => prev + 1);
      setCommentText("");
    } catch (e: any) {
      alert(e.message || "Ошибка отправки комментария");
    } finally {
      setSubmittingComment(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Удалить эту публикацию?")) return;
    setDeleting(true);
    try {
      await apiFetch(`/posts/${post.id}`, { method: "DELETE" });
      onPostDeleted?.(post.id);
    } catch (e: any) {
      alert(e.message || "Ошибка удаления");
      setDeleting(false);
    }
  }

  function formatCount(num: number) {
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return num.toString();
  }

  const avatarSrc =
    post.author.avatarUrl
      ? getImageUrl(post.author.avatarUrl)
      : `https://api.dicebear.com/7.x/identicon/svg?seed=${post.author.username}`;

  const mainMedia = post.media && post.media[0];

  return (
    <article className="border-b border-neutral-800 pb-5 max-w-[468px] mx-auto text-white select-none">
      {/* Post Header */}
      <div className="flex items-center justify-between py-3">
        <div className="flex items-center gap-3">
          <Link
            href={`/profile/${post.author.username}`}
            className="flex items-center gap-3 hover:opacity-90"
          >
            <div className="h-8 w-8 rounded-full p-[1.5px] bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888]">
              <img
                src={avatarSrc}
                alt={post.author.username}
                className="h-full w-full rounded-full object-cover bg-black"
              />
            </div>
            <div>
              <div className="flex items-center gap-1 leading-tight">
                <span className="text-sm font-semibold text-white hover:underline">
                  {post.author.username}
                </span>
                <BadgeCheck className="h-3.5 w-3.5 fill-[#0095f6] text-black" />
                <span className="text-xs text-neutral-400">• 1w</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-neutral-400 mt-0.5">
                <Music2 className="h-3 w-3" />
                <span>Original audio</span>
              </div>
            </div>
          </Link>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-neutral-300 hover:text-white p-1"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-8 z-30 w-40 rounded-xl border border-neutral-800 bg-[#262626] py-1 shadow-2xl">
              {isMyPost && (
                <button
                  disabled={deleting}
                  onClick={handleDelete}
                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-[#ed4956] hover:bg-neutral-800"
                >
                  <Trash2 className="h-4 w-4" />
                  {deleting ? "Удаление..." : "Удалить пост"}
                </button>
              )}
              <button
                onClick={() => setShowMenu(false)}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-white hover:bg-neutral-800"
              >
                Отмена
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Media with Double-Click Heart */}
      <div
        onDoubleClick={handleDoubleClick}
        className="relative aspect-square max-h-[585px] w-full overflow-hidden rounded-[4px] bg-neutral-900 flex items-center justify-center cursor-pointer"
      >
        {mainMedia ? (
          <img
            src={getImageUrl(mainMedia.url)}
            alt={post.caption || "Instagram post"}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="text-neutral-500 text-xs">Нет медиа</div>
        )}

        {/* Double-Click Heart Pop Animation */}
        {showHeartAnim && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center animate-ping">
            <Heart className="h-24 w-24 fill-white text-white drop-shadow-2xl" />
          </div>
        )}

        {/* Speaker Volume Button in bottom right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsMuted(!isMuted);
          }}
          className="absolute bottom-3 right-3 rounded-full bg-black/60 p-1.5 text-white backdrop-blur-sm hover:bg-black/80 transition"
        >
          {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Action Row matching exact screenshot */}
      <div className="py-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm font-semibold">
            {/* Heart + Like Count */}
            <button
              onClick={handleLike}
              className="flex items-center gap-1.5 group active:scale-125 transition-transform"
            >
              <Heart
                className={`h-6 w-6 transition-colors ${
                  liked
                    ? "fill-[#ff3040] text-[#ff3040]"
                    : "text-white group-hover:text-neutral-400"
                }`}
              />
              <span className="text-xs text-white">{formatCount(likesCount)}</span>
            </button>

            {/* Comment + Count */}
            <button
              onClick={() => onOpenModal?.(post.id)}
              className="flex items-center gap-1.5 group hover:text-neutral-400 transition"
            >
              <MessageCircle className="h-6 w-6 text-white group-hover:text-neutral-400" />
              <span className="text-xs text-white">{formatCount(commentsCount)}</span>
            </button>

            {/* Repost / Retweet + Count */}
            <button className="flex items-center gap-1.5 group hover:text-neutral-400 transition">
              <Repeat className="h-5 w-5 text-white group-hover:text-neutral-400" />
              <span className="text-xs text-white">99</span>
            </button>

            {/* Direct Send */}
            <button className="hover:text-neutral-400 transition">
              <Send className="h-5 w-5 text-white" />
            </button>
          </div>

          {/* Bookmark */}
          <button className="hover:text-neutral-400 transition">
            <Bookmark className="h-6 w-6 text-white" />
          </button>
        </div>
      </div>

      {/* Caption block */}
      <div className="space-y-1.5 text-sm">
        {post.caption && (
          <div>
            <Link
              href={`/profile/${post.author.username}`}
              className="font-semibold text-white mr-1.5 hover:underline"
            >
              {post.author.username}
            </Link>
            <span className="text-neutral-100">
              {expandedCaption
                ? post.caption
                : post.caption.slice(0, 110)}
            </span>
            {post.caption.length > 110 && !expandedCaption && (
              <button
                onClick={() => setExpandedCaption(true)}
                className="text-neutral-400 text-xs ml-1 hover:underline"
              >
                more
              </button>
            )}
          </div>
        )}

        {/* View all comments link */}
        {commentsCount > 0 && (
          <button
            onClick={() => onOpenModal?.(post.id)}
            className="text-xs text-neutral-400 hover:text-neutral-200 block pt-0.5"
          >
            Посмотреть все комментарии ({commentsCount})
          </button>
        )}

        {/* Inline comment form */}
        <form
          onSubmit={handleAddComment}
          className="flex items-center pt-1 border-b border-transparent focus-within:border-neutral-800"
        >
          <input
            type="text"
            placeholder="Добавьте комментарий..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="flex-1 text-xs bg-transparent text-white outline-none placeholder:text-neutral-500 py-1"
          />
          {commentText.trim() && (
            <button
              type="submit"
              disabled={submittingComment}
              className="text-xs font-semibold text-[#0095f6] hover:text-[#1877f2] ml-2"
            >
              {submittingComment ? "..." : "Опубликовать"}
            </button>
          )}
        </form>
      </div>
    </article>
  );
}
