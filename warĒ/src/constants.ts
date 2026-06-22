import type { MediaType, UserAccount } from "./types";
import {
  Layers, Type, Image, Video, Music,
} from "lucide-react";
import { generateAvatar } from "./utils/helpers";

export const APP_VERSION = "3.1.0";

export const LS = {
  version: "ware_version",
  posts: "ware_posts",
  users: "ware_users",
  session: "ware_session",
  msgs: "ware_msgs",
  read: "ware_read",
  notifs: "ware_notifs",
  blocked: "ware_blocked",
  bookmarks: "ware_bookmarks",
  views: "ware_views",
  eng: "ware_eng",
  darkMode: "ware_darkMode",
  lang: "ware_lang",
  vault: "ware_vault",
  radio: "ware_radio",
} as const;

export const DEFAULT_AVATAR = generateAvatar("U");

export const MEDIA_KEYS: (MediaType | "all")[] = ["all", "text", "image", "video", "audio"];

export const MEDIA_TYPE_KEYS: MediaType[] = ["text", "image", "video", "audio"];

export const MEDIA_I18N: Record<string, string> = {
  all: "all",
  text: "writing",
  image: "image",
  video: "video",
  audio: "audio",
};

export const MEDIA_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  all: Layers,
  text: Type,
  image: Image,
  video: Video,
  audio: Music,
};

export const DURATIONS = [
  { key: "oneHour", ms: 3600000 },
  { key: "sixHours", ms: 21600000 },
  { key: "oneDay", ms: 86400000 },
  { key: "threeDays", ms: 259200000 },
  { key: "oneWeek", ms: 604800000 },
  { key: "oneMonth", ms: 2592000000 },
  { key: "permanently", ms: -1 },
];

export const REPORT_REASON_KEYS = [
  "spam",
  "harassment",
  "hateSpeech",
  "inappropriate",
  "impersonation",
  "other",
];

export function createUser(
  id: string,
  name: string,
  password: string,
  overrides: Partial<UserAccount> = {}
): UserAccount {
  return {
    id,
    username: id,
    name,
    password,
    avatar: generateAvatar(name),
    coverImage: "",
    bio: "",
    country: "",
    joinedAt: Date.now(),
    following: [],
    followTimestamps: {},
    isDev: false,
    isAdmin: false,
    bannedUntil: null,
    restrictedUntil: null,
    ...overrides,
  };
}
