"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch, getImageUrl } from "@/lib/api";
import { getCurrentUser, getToken } from "@/lib/auth";
import {
  Bookmark,
  Heart,
  MessageCircle,
  Repeat,
  Send,
  Trash2,
  X,
} from "lucide-react";

type CommentItem = {
  id: string;
  text: string;
  createdAt: string;
  author: {
    id: string;
    username: string;
    name?: string | null;
    avatarUrl?: string | null;
  };
};

type PostDetail = {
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
  comments: CommentItem[];
};

type PostModalProps = {
  postId: string;
  onClose: () => void;
  onPostDeleted?: (postId: string) => void;
};

export default function PostModal({ postId, onClose, onPostDeleted }: PostModalProps) {
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const currentUser = getCurrentUser();
  const isMyPost = post && currentUser?.userId === post.authorId;

  useEffect(() => {
    (async () => {
      try {
        const data: { post: PostDetail } = await apiFetch(`/posts/${postId}`);
        setPost(data.post);
        setLiked(data.post.isLikedByMe);
        setLikesCount(data.post.likesCount);
        setComments(data.post.comments || []);
      } catch (err: any) {
        alert(err.message || "Ошибка загрузки публикации");
        onClose();
      } finally {
        setLoading(false);
      }
    })();
  }, [postId]);

  async function handleLike() {
    if (!post || !getToken()) return;
    const prevLiked = liked;
    const prevCount = likesCount;

    setLiked(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res: { liked: boolean; count: number } = await apiFetch(`/posts/${post.id}/likes`, {
        method: "POST",
      });
      setLiked(res.liked);
      setLikesCount(res.count);
    } catch {
      setLiked(prevLiked);
      setLikesCount(prevCount);
    }
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || submittingComment || !post || !getToken()) return;

    setSubmittingComment(true);
    try {
      const newComment: CommentItem = await apiFetch(`/posts/${post.id}/comments`, {
        method: "POST",
        body: JSON.stringify({ text: commentText.trim() }),
      });
      setComments((prev) => [...prev, newComment]);
      setCommentText("");
    } catch (e: any) {
      alert(e.message || "Ошибка отправки комментария");
    } finally {
      setSubmittingComment(false);
    }
  }

  async function handleDeleteComment(commentId: string) {
    if (!confirm("Удалить этот комментарий?")) return;
    try {
      await apiFetch(`/comments/${commentId}`, { method: "DELETE" });
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (e: any) {
      alert(e.message || "Ошибка удаления");
    }
  }

  async function handleDeletePost() {
    if (!post || !confirm("Удалить эту публикацию?")) return;
    try {
      await apiFetch(`/posts/${post.id}`, { method: "DELETE" });
      onPostDeleted?.(post.id);
      onClose();
    } catch (e: any) {
      alert(e.message || "Ошибка удаления");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <button
        onClick={onClose}
        className="absolute right-5 top-5 text-white hover:opacity-75 transition-opacity"
      >
        <X className="h-7 w-7" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-xl bg-black border border-neutral-800 shadow-2xl flex-col md:flex-row text-white"
      >
        {loading || !post ? (
          <div className="flex h-96 w-full items-center justify-center text-neutral-500">
            Загрузка...
          </div>
        ) : (
          <>
            {/* Left Media Area */}
            <div className="relative flex-1 bg-black flex items-center justify-center min-h-[350px] max-h-[85vh]">
              {post.media && post.media[0] ? (
                <img
                  src={getImageUrl(post.media[0].url)}
                  alt="post"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-neutral-500 text-xs">Нет медиа</div>
              )}
            </div>

            {/* Right Information Area */}
            <div className="flex w-full md:w-[420px] flex-col justify-between border-l border-neutral-800 bg-[#0d0d0d]">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-neutral-800 p-4">
                <Link
                  href={`/profile/${post.author.username}`}
                  onClick={onClose}
                  className="flex items-center gap-3 hover:opacity-80"
                >
                  <img
                    src={
                      post.author.avatarUrl
                        ? getImageUrl(post.author.avatarUrl)
                        : `https://api.dicebear.com/7.x/identicon/svg?seed=${post.author.username}`
                    }
                    alt={post.author.username}
                    className="h-9 w-9 rounded-full object-cover bg-neutral-900 border border-neutral-800"
                  />
                  <div>
                    <span className="text-sm font-semibold text-white block leading-none">
                      {post.author.username}
                    </span>
                    {post.author.name && (
                      <span className="text-xs text-neutral-400 block mt-0.5">
                        {post.author.name}
                      </span>
                    )}
                  </div>
                </Link>

                {isMyPost && (
                  <button
                    onClick={handleDeletePost}
                    className="text-red-500 hover:text-red-400 p-1"
                    title="Удалить публикацию"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                )}
              </div>

              {/* Comments Scrollable List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[380px] md:max-h-[480px]">
                {/* Caption */}
                {post.caption && (
                  <div className="flex gap-3 text-sm">
                    <img
                      src={
                        post.author.avatarUrl
                          ? getImageUrl(post.author.avatarUrl)
                          : `https://api.dicebear.com/7.x/identicon/svg?seed=${post.author.username}`
                      }
                      alt={post.author.username}
                      className="h-8 w-8 rounded-full object-cover shrink-0 bg-neutral-900"
                    />
                    <div>
                      <span className="font-semibold mr-1.5 text-white">
                        {post.author.username}
                      </span>
                      <span className="whitespace-pre-wrap text-neutral-200">
                        {post.caption}
                      </span>
                      <div className="text-[11px] text-neutral-500 mt-1">
                        {new Date(post.createdAt).toLocaleDateString("ru-RU", {
                          day: "numeric",
                          month: "short",
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* All Comments */}
                {comments.map((c) => {
                  const canDelete =
                    currentUser?.userId === c.author.id || currentUser?.userId === post.authorId;
                  return (
                    <div key={c.id} className="flex gap-3 text-sm group justify-between">
                      <div className="flex gap-3">
                        <img
                          src={
                            c.author.avatarUrl
                              ? getImageUrl(c.author.avatarUrl)
                              : `https://api.dicebear.com/7.x/identicon/svg?seed=${c.author.username}`
                          }
                          alt={c.author.username}
                          className="h-8 w-8 rounded-full object-cover shrink-0 bg-neutral-900"
                        />
                        <div>
                          <Link
                            href={`/profile/${c.author.username}`}
                            onClick={onClose}
                            className="font-semibold mr-1.5 text-white hover:underline"
                          >
                            {c.author.username}
                          </Link>
                          <span className="text-neutral-200">{c.text}</span>
                          <div className="text-[11px] text-neutral-500 mt-1">
                            {new Date(c.createdAt).toLocaleDateString("ru-RU", {
                              day: "numeric",
                              month: "short",
                            })}
                          </div>
                        </div>
                      </div>

                      {canDelete && (
                        <button
                          onClick={() => handleDeleteComment(c.id)}
                          className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-red-500 self-center p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Actions & Form */}
              <div className="border-t border-neutral-800 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button onClick={handleLike} className="active:scale-125 transition-transform">
                      <Heart
                        className={`h-6 w-6 ${
                          liked ? "fill-[#ff3040] text-[#ff3040]" : "text-white"
                        }`}
                      />
                    </button>
                    <MessageCircle className="h-6 w-6 text-white cursor-pointer hover:text-neutral-400" />
                    <Repeat className="h-5 w-5 text-white cursor-pointer hover:text-neutral-400" />
                    <Send className="h-5 w-5 text-white cursor-pointer hover:text-neutral-400" />
                  </div>
                  <Bookmark className="h-6 w-6 text-white cursor-pointer hover:text-neutral-400" />
                </div>

                <div className="text-sm font-semibold text-white">
                  {likesCount > 0 ? `Нравится ${likesCount}` : "Будьте первым, кому это понравилось"}
                </div>

                <div className="text-[11px] uppercase tracking-wider text-neutral-500">
                  {new Date(post.createdAt).toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "long",
                  })}
                </div>

                {/* Inline comment form */}
                <form onSubmit={handleAddComment} className="flex items-center pt-2">
                  <input
                    type="text"
                    placeholder="Добавьте комментарий..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="flex-1 text-xs bg-transparent text-white outline-none placeholder:text-neutral-500"
                  />
                  <button
                    type="submit"
                    disabled={!commentText.trim() || submittingComment}
                    className="text-xs font-semibold text-[#0095f6] disabled:text-neutral-600 ml-2"
                  >
                    {submittingComment ? "..." : "Опубликовать"}
                  </button>
                </form>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
