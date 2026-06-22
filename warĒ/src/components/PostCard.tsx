import { useEffect, useRef, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import {
  Heart, MessageCircle, Share2, Trash2, Bookmark, MoreHorizontal,
} from "lucide-react";
import type { Post, UserAccount } from "../types";
import { RoleBadge } from "./Modal";

interface PostCardProps {
  post: Post;
  me: UserAccount;
  users: UserAccount[];
  bg?: boolean;
  bookmarks: string[];
  t: (key: string) => string;
  onLike: () => void;
  onOpen: () => void;
  onShare: () => void;
  onAuthor: () => void;
  onDelete: () => void;
  onBookmark: () => void;
  onView: (postId: string) => void;
  onEngagement: (postId: string, seconds: number) => void;
}

export function PostCard({
  post, me, users, bg, bookmarks, t,
  onLike, onOpen, onShare, onAuthor, onDelete, onBookmark,
  onView, onEngagement,
}: PostCardProps) {
  const liked = post.likedBy.includes(me.id);
  const author = users.find((u) => u.id === post.authorId);
  const canDel = post.authorId === me.id || (me.isDev && !author?.isDev) || (me.isAdmin && !author?.isDev && !author?.isAdmin);
  const saved = bookmarks.includes(post.id);
  const [showMenu, setShowMenu] = useState(false);

  // Intersection observer for view tracking
  const cardRef = useRef<HTMLDivElement>(null);
  const viewTracked = useRef(false);
  const enterTime = useRef(0);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            enterTime.current = Date.now();
            if (!viewTracked.current) {
              viewTracked.current = true;
              onView(post.id);
            }
          } else if (enterTime.current > 0) {
            const seconds = Math.round((Date.now() - enterTime.current) / 1000);
            if (seconds >= 1) onEngagement(post.id, seconds);
            enterTime.current = 0;
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [post.id, onView, onEngagement]);

  return (
    <div
      ref={cardRef}
      className={`rounded-2xl border p-5 transition-colors ${
        bg
          ? "bg-white/80 border-white/20 hover:bg-white/90"
          : "bg-white/70 border-black/8 hover:bg-white/90"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <button onClick={onAuthor} className="flex items-center gap-2.5">
          <img src={post.authorAvatar} alt="" className="size-9 rounded-full object-cover" />
          <div className="text-left">
            <div className="flex items-center">
              <span className="text-[13px] font-semibold">{post.authorName}</span>
              {author && <RoleBadge user={author} />}
            </div>
            <p className="text-[10px] text-zinc-400">
              @{post.username} · {formatDistanceToNow(post.createdAt)} {t("ago")}
            </p>
          </div>
        </button>
        <div className="relative">
          <button
            onClick={() => setShowMenu((s) => !s)}
            className="size-8 rounded-full hover:bg-zinc-100 flex items-center justify-center transition-colors"
          >
            <MoreHorizontal className="size-4 text-zinc-400" />
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-1 w-40 bg-white rounded-xl border border-black/8 shadow-lg overflow-hidden z-10">
              <button
                onClick={() => { onBookmark(); setShowMenu(false); }}
                className="w-full px-3 py-2 text-left text-[11px] hover:bg-zinc-50 flex items-center gap-2 transition-colors"
              >
                <Bookmark className={`size-3 ${saved ? "fill-current text-amber-500" : "text-zinc-400"}`} />
                {saved ? t("removeSaved") : t("save")}
              </button>
              {canDel && (
                <button
                  onClick={() => { onDelete(); setShowMenu(false); }}
                  className="w-full px-3 py-2 text-left text-[11px] text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                >
                  <Trash2 className="size-3" /> {t("delete")}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <button onClick={onOpen} className="w-full text-left">
        <h2 className="text-[18px] font-semibold leading-snug mb-1">{post.title}</h2>
        {post.content && (
          <p className="text-[13px] text-zinc-500 leading-snug line-clamp-3">{post.content}</p>
        )}
        {post.mediaUrl && post.mediaType === "image" && (
          <img src={post.mediaUrl} alt="" className="w-full rounded-xl mt-3 max-h-[300px] object-cover" />
        )}
      </button>

      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {post.tags.map((tag) => (
            <span key={tag} className="px-2 py-0.5 rounded-full bg-zinc-100 text-[10px] text-zinc-500">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-5 mt-4 pt-3 border-t border-zinc-100">
        <button
          onClick={onLike}
          className={`flex items-center gap-1.5 text-[12px] transition-colors ${
            liked ? "text-red-500" : "text-zinc-400 hover:text-zinc-700"
          }`}
        >
          <Heart className={`size-4 ${liked ? "fill-current" : ""}`} /> {post.likes}
        </button>
        <button
          onClick={onOpen}
          className="flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-zinc-700 transition-colors"
        >
          <MessageCircle className="size-4" /> {post.comments.length}
        </button>
        <button
          onClick={onShare}
          className="flex items-center gap-1.5 text-[12px] text-zinc-400 hover:text-zinc-700 transition-colors"
        >
          <Share2 className="size-4" /> {t("share")}
        </button>
        {saved && (
          <Bookmark className="size-3.5 text-amber-500 fill-current ml-auto" />
        )}
      </div>
    </div>
  );
}
