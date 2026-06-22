import type { UserAccount, Msg, Notif, ViewRecord, EngRecord, Post } from "./types";
import { createUser } from "./constants";

const FEB_2026 = new Date(2026, 1, 1).getTime();

const bonsa: UserAccount = createUser("bonsa", "Bonsa", "#CT#ct12", {
  joinedAt: FEB_2026,
  following: ["juan", "demarae"],
  followTimestamps: { juan: FEB_2026, demarae: FEB_2026 },
  isDev: true,
});

const juan: UserAccount = createUser("juan", "Juan", "#CT#ct12", {
  joinedAt: FEB_2026,
  following: ["bonsa", "demarae"],
  followTimestamps: { bonsa: FEB_2026, demarae: FEB_2026 },
  isDev: true,
});

const demarae: UserAccount = createUser("demarae", "Demarae", "123456", {
  joinedAt: FEB_2026,
  following: ["bonsa"],
  followTimestamps: { bonsa: FEB_2026 },
  isAdmin: true,
});

const users: UserAccount[] = [bonsa, juan, demarae];

const posts: Post[] = [];

const messages: Msg[] = [];

const notifications: Notif[] = [];

const views: ViewRecord[] = [];

const engagement: EngRecord[] = [];

export const SEED_DATA = {
  users,
  posts,
  messages,
  notifications,
  views,
  engagement,
};
