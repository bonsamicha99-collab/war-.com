export type MediaType = "text" | "image" | "video" | "audio";

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: number;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  username: string;
  title: string;
  content: string;
  mediaType: MediaType;
  mediaUrl?: string;
  mediaDuration?: number;
  tags: string[];
  createdAt: number;
  likes: number;
  likedBy: string[];
  likeTimestamps: Record<string, number>;
  comments: Comment[];
}

export interface UserAccount {
  id: string;
  username: string;
  name: string;
  password: string;
  avatar: string;
  coverImage: string;
  bio: string;
  country: string;
  joinedAt: number;
  following: string[];
  followTimestamps: Record<string, number>;
  isDev: boolean;
  isAdmin: boolean;
  bannedUntil: number | null;
  restrictedUntil: number | null;
}

export interface Msg {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  postId?: string;
  createdAt: number;
}

export interface Notif {
  id: string;
  type: "like" | "comment" | "follow" | "report" | "ban" | "restrict" | "admin";
  message: string;
  fromUserId: string;
  postId?: string;
  createdAt: number;
  read: boolean;
}

export interface ViewRecord {
  postId: string;
  at: number;
}

export interface EngRecord {
  postId: string;
  seconds: number;
  at: number;
}

export type Period = "daily" | "weekly" | "monthly" | "yearly";

export interface Conversation {
  userId: string;
  userName: string;
  userAvatar: string;
  lastMessage: string;
  lastMessageAt: number;
  unread: number;
}
