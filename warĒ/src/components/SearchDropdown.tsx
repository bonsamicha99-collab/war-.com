import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText } from "lucide-react";
import type { Post, UserAccount } from "../types";

interface SearchDropdownProps {
  query: string;
  users: UserAccount[];
  posts: Post[];
  t: (key: string) => string;
  onProfile: (id: string) => void;
  onPost: (id: string) => void;
  onClear: () => void;
}

export function SearchDropdown({ query, users, posts, t, onProfile, onPost, onClear }: SearchDropdownProps) {
  const results = useMemo(() => {
    if (!query.trim()) return { users: [], posts: [] };
    const q = query.toLowerCase().trim();
    const matchedUsers = users
      .filter((u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q))
      .slice(0, 8);
    const matchedPosts = posts
      .filter((p) => p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q) || p.tags.join(" ").toLowerCase().includes(q) || p.authorName.toLowerCase().includes(q))
      .slice(0, 5);
    return { users: matchedUsers, posts: matchedPosts };
  }, [query, users, posts]);

  const hasResults = results.users.length > 0 || results.posts.length > 0;

  if (!query.trim()) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-black/8 shadow-lg overflow-hidden z-50 min-w-[240px]"
      >
        {hasResults ? (
          <div className="max-h-[350px] overflow-y-auto">
            {results.users.length > 0 && (
              <div className="p-2">
                <p className="text-[9px] uppercase tracking-wider text-zinc-300 px-2 mb-1">{t("people")}</p>
                {results.users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => { onProfile(u.id); onClear(); }}
                    className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-zinc-50 transition-colors"
                  >
                    <img src={u.avatar} alt="" className="size-8 rounded-full object-cover" />
                    <div className="text-left">
                      <p className="text-[12px] font-semibold">{u.name}</p>
                      <p className="text-[10px] text-zinc-400">@{u.username}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {results.posts.length > 0 && (
              <div className="p-2 border-t border-zinc-100">
                <p className="text-[9px] uppercase tracking-wider text-zinc-300 px-2 mb-1">{t("posts")}</p>
                {results.posts.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => { onPost(p.id); onClear(); }}
                    className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-zinc-50 transition-colors text-left"
                  >
                    <FileText className="size-4 text-zinc-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold truncate">{p.title}</p>
                      <p className="text-[9px] text-zinc-400">{t("by")} {p.authorName}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 text-center">
            <p className="text-[11px] text-zinc-400">{t("noResultsFor")} &quot;{query}&quot;</p>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
