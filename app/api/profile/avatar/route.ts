import { del, put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { auth } from "@/app/lib/auth/server";
import { getProfile, saveAvatar } from "@/app/profile/profile-store";



/**
 * Prüft die Anmeldung
 * akzeptiert nur Bilder bis 2 MB
 * lädt Fotos zu Vercel Blob hoch
 * speichert die öffentliche URL
 * löscht das vorherige Profilfoto
 * speichert Emoji-Avatare
 */
const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

export async function POST(request: Request) {
  const { data: session } = await auth.getSession();
  if (!session) {
    return Response.json({ error: "Nicht angemeldet." }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = await request.json();
    if (
      typeof body.emoji !== "string" ||
      !Array.from(body.emoji).length
    ) {
      return Response.json(
        { error: "Ungültiger Avatar." },
        { status: 400 }
      );
    }

    await saveAvatar(session.user.id, {
      kind: "avatar",
      emoji: body.emoji,
    });
    revalidatePath("/profile");
    return Response.json({ ok: true });
  }

  if (!contentType.includes("multipart/form-data")) {
    return Response.json(
      { error: "Multipart-Datei erwartet." },
      { status: 400 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return Response.json(
      { error: "Keine Datei ausgewählt." },
      { status: 400 }
    );
  }

  if (!file.type.startsWith("image/")) {
    return Response.json(
      { error: "Nur Bilddateien sind erlaubt." },
      { status: 400 }
    );
  }

  if (file.size > MAX_AVATAR_SIZE) {
    return Response.json(
      { error: "Das Bild darf maximal 2 MB groß sein." },
      { status: 400 }
    );
  }

  const extension = file.type === "image/png"
    ? "png"
    : file.type === "image/webp"
      ? "webp"
      : file.type === "image/gif"
        ? "gif"
        : "jpg";

  const uploaded = await put(
    `profiles/${session.user.id}/avatar-${crypto.randomUUID()}.${extension}`,
    file,
    {
      access: "public",
      addRandomSuffix: false,
      token: process.env.BLOB_READ_WRITE_TOKEN,
      contentType: file.type,
    }
  );

  const previousProfile = await getProfile(session.user.id);
  await saveAvatar(session.user.id, {
    kind: "photo",
    url: uploaded.url,
  });

  if (
    previousProfile?.avatar.kind === "photo" &&
    previousProfile.avatar.url !== uploaded.url &&
    previousProfile.avatar.url.includes(`/profiles/${session.user.id}/`)
  ) {
    await del(previousProfile.avatar.url, {
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
  }

  revalidatePath("/profile");
  return Response.json({ url: uploaded.url });
}
