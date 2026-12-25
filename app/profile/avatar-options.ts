// Gemeinsame Avatar-Regeln für Client (ProfileAvatar) und Server (API-Route).
// Keine Server-Imports hier, damit die Datei auch im Browser landen darf.

export const AVATARS = ["🦊", "🐼", "🐯", "🐸", "🦁", "🐙", "👽", "🤖"];

export const MAX_AVATAR_SIZE = 2 * 1024 * 1024; // 2 MB

// Erlaubte Bildtypen → Dateiendung. Bewusst ohne SVG (kann Skripte enthalten).
export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function isAllowedEmoji(value: unknown): value is string {
  return typeof value === "string" && AVATARS.includes(value);
}
