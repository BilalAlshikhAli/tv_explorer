import { del, put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { auth } from "@/app/lib/auth/server";
import {
  getProfile,
  saveAvatar,
  type AvatarState,
} from "@/app/profile/profile-store";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_AVATAR_SIZE,
  isAllowedEmoji,
} from "@/app/profile/avatar-options";

/**
 * POST /api/profile/avatar
 * - JSON { emoji }      → Emoji-Avatar speichern (nur Emojis aus AVATARS)
 * - multipart "file"    → Foto zu Vercel Blob hochladen (PNG/JPEG/WebP/GIF, max. 2 MB)
 * In beiden Fällen wird ein vorheriges Profilfoto aus Blob gelöscht.
 */
export async function POST(request: Request) {
  const { data: session } = await auth.getSession();
  if (!session) {
    return Response.json({ error: "Nicht angemeldet." }, { status: 401 });
  }
  const userId = session.user.id;

  // Der Header beschreibt nur das Format des Request-Body (JSON oder multipart)
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return handleEmoji(request, userId);
  }

  if (contentType.includes("multipart/form-data")) {
    return handlePhoto(request, userId);
  }

  return Response.json(
    { error: "JSON oder Multipart-Datei erwartet." },
    { status: 400 }
  );
}

async function handleEmoji(request: Request, userId: string) {
  // Ungültiges JSON ist ein Fehler des Clients → 400 statt 500
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Ungültiges JSON." }, { status: 400 });
  }

  const emoji = (body as { emoji?: unknown } | null)?.emoji;
  if (!isAllowedEmoji(emoji)) {
    return Response.json({ error: "Ungültiger Avatar." }, { status: 400 });
  }

  const previous = await getPreviousAvatar(userId);
  await saveAvatar(userId, { kind: "avatar", emoji });
  await deletePreviousPhoto(userId, previous);

  revalidatePath("/profile");
  return Response.json({ ok: true });
}

async function handlePhoto(request: Request, userId: string) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Ungültige Formulardaten." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Keine Datei ausgewählt." }, { status: 400 });
  }

  // Feste Liste statt startsWith("image/") → kein SVG
  const extension = ALLOWED_IMAGE_TYPES[file.type];
  if (!extension) {
    return Response.json(
      { error: "Nur PNG, JPEG, WebP oder GIF sind erlaubt." },
      { status: 400 }
    );
  }

  if (file.size > MAX_AVATAR_SIZE) {
    return Response.json(
      { error: "Das Bild darf maximal 2 MB groß sein." },
      { status: 400 }
    );
  }

  const uploaded = await put(
    `profiles/${userId}/avatar-${crypto.randomUUID()}.${extension}`,
    file,
    {
      access: "public",
      addRandomSuffix: false,
      token: process.env.BLOB_READ_WRITE_TOKEN,
      contentType: file.type,
    }
  );
  console.log("pfad auf vercel ist: ", uploaded.url);

  const previous = await getPreviousAvatar(userId);
  try {
    await saveAvatar(userId, { kind: "photo", url: uploaded.url });
  } catch (error) {
    // Speichern in der DB fehlgeschlagen → hochgeladene Datei nicht verwaist lassen
    await safeDelete(uploaded.url);
    throw error;
  }
  await deletePreviousPhoto(userId, previous);

  revalidatePath("/profile");
  return Response.json({ url: uploaded.url });
}

async function getPreviousAvatar(userId: string): Promise<AvatarState | null> {
  const profile = await getProfile(userId);
  return profile?.avatar ?? null;
}

/** Löscht das alte Foto, falls es eines war und im Ordner dieses Nutzers liegt. */
async function deletePreviousPhoto(userId: string, previous: AvatarState | null) {
  if (
    previous?.kind === "photo" &&
    previous.url.includes(`/profiles/${userId}/`)
  ) {
    await safeDelete(previous.url);
  }
}

/**
 * Löschen ist "Aufräumen": Schlägt es fehl, ist der neue Avatar trotzdem
 * gespeichert. Darum nur loggen und keinen Fehler an den Client melden.
 */
async function safeDelete(url: string) {
  try {
    await del(url, { token: process.env.BLOB_READ_WRITE_TOKEN });
  } catch (error) {
    console.error("Blob konnte nicht gelöscht werden:", url, error);
  }
}
