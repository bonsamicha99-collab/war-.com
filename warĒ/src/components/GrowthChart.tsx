import { useMemo } from "react";
import type { Post, UserAccount } from "../types";

interface GrowthChartProps {
  posts: Post[];
  users: UserAccount[];
  userId: string;
  period: string;
  t: (key: string) => string;
}

export function GrowthChart({ posts, users, userId, period, t }: GrowthChartProps) {
  const data = useMemo(() => {
    const now = Date.now();
    let labels: string[] = [];
    let ranges: { start: number; end: number }[] = [];

    if (period === "daily") {
      for (let i = 23; i >= 0; i--) {
        const d = new Date(now - i * 3600000);
        labels.push(`${d.getHours()}h`);
        ranges.push({ start: now - (i + 1) * 3600000, end: now - i * 3600000 });
      }
    } else if (period === "weekly") {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now - i * 86400000);
        labels.push(days[d.getDay()]);
        ranges.push({ start: now - (i + 1) * 86400000, end: now - i * 86400000 });
      }
    } else if (period === "monthly") {
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now - i * 86400000);
        labels.push(`${d.getDate()}`);
        ranges.push({ start: now - (i + 1) * 86400000, end: now - i * 86400000 });
      }
    } else {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now);
        d.setMonth(d.getMonth() - i);
        labels.push(months[d.getMonth()]);
        const start = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
        const end = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
        ranges.push({ start, end });
      }
    }

    const followerCounts = ranges.map((r) => {
      return users.filter((u) => {
        if (!u.following.includes(userId)) return false;
        const ts = u.followTimestamps?.[userId];
        return ts && ts <= r.end;
      }).length;
    });

    const likeCounts = ranges.map((r) => {
      let count = 0;
      posts.forEach((p) => {
        Object.values(p.likeTimestamps || {}).forEach((ts) => {
          if (ts >= r.start && ts < r.end) count++;
        });
      });
      return count;
    });

    return { labels, followers: followerCounts, likes: likeCounts };
  }, [posts, users, userId, period]);

  const maxFollowers = Math.max(...data.followers, 1);
  const maxLikes = Math.max(...data.likes, 1);

  const showEvery = period === "monthly" ? 5 : period === "daily" ? 4 : 1;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-[12px] font-semibold mb-2">{t("followerGrowth")}</h3>
        <div className="h-24 flex items-end gap-[2px] bg-zinc-50 rounded-xl p-3">
          {data.followers.map((v, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-violet-400 rounded-t-sm min-h-[2px] transition-all"
                style={{ height: `${(v / maxFollowers) * 100}%` }}
              />
              {i % showEvery === 0 && (
                <span className="text-[7px] text-zinc-400">{data.labels[i]}</span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-[12px] font-semibold mb-2">{t("likesOverTime")}</h3>
        <div className="h-24 flex items-end gap-[2px] bg-zinc-50 rounded-xl p-3">
          {data.likes.map((v, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-rose-400 rounded-t-sm min-h-[2px] transition-all"
                style={{ height: `${(v / maxLikes) * 100}%` }}
              />
              {i % showEvery === 0 && (
                <span className="text-[7px] text-zinc-400">{data.labels[i]}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
