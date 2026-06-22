import type { UserAccount } from "../types";

let counter = 0;

export function generateAvatar(name: string): string {
  const letter = (name || "?")[0].toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="#000"/><text x="50" y="50" dominant-baseline="central" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="44" font-weight="600">${letter}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function uid(): string {
  return `${Date.now()}_${++counter}_${Math.random().toString(36).slice(2, 8)}`;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function isBanned(user: UserAccount): boolean {
  if (!user.bannedUntil) return false;
  if (user.bannedUntil === -1) return true;
  return Date.now() < user.bannedUntil;
}

export function isRestricted(user: UserAccount): boolean {
  if (!user.restrictedUntil) return false;
  if (user.restrictedUntil === -1) return true;
  return Date.now() < user.restrictedUntil;
}

export function timeLeft(until: number | null | undefined): string {
  if (!until) return "";
  if (until === -1) return "(permanently)";
  const diff = until - Date.now();
  if (diff <= 0) return "";
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(hours / 24);
  if (days > 0) return `(${days}d ${hours % 24}h left)`;
  const mins = Math.floor((diff % 3600000) / 60000);
  return `(${hours}h ${mins}m left)`;
}
