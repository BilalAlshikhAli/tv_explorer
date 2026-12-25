"use client";

import { useRef, useState } from "react";
// "import type" wird beim Build entfernt → kein Server-Code im Browser
import type { AvatarState } from "./profile-store";

const AVATARS = ["🦊", "🐼", "🐯", "🐸", "🦁", "🐙", "👽", "🤖"];

export default function ProfileAvatar({
  initialAvatar,
}: {
  initialAvatar: AvatarState;
}) {
  const [avatar, setAvatar] = useState<AvatarState>(initialAvatar);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.set("file", file);
      
      //sende Dateien an die API
      const response = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Upload fehlgeschlagen.");
      }

      setAvatar({ kind: "photo", url: result.url });
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Upload fehlgeschlagen."
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function selectEmoji(emoji: string) {
    setError("");
    try {
      const response = await fetch("/api/profile/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emoji }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Avatar konnte nicht gespeichert werden.");
      }

      setAvatar({ kind: "avatar", emoji });
    } catch (avatarError) {
      setError(
        avatarError instanceof Error
          ? avatarError.message
          : "Avatar konnte nicht gespeichert werden."
      );
    }
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative">
        <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 opacity-70 blur-md" />
        {avatar.kind === "photo" ? (
          <div
            role="img"
            aria-label="Profilfoto"
            className="relative size-36 rounded-full border-4 border-zinc-950 bg-cover bg-center"
            style={{ backgroundImage: `url(${avatar.url})` }}
          />
        ) : (
          <div
            role="img"
            aria-label="Avatar"
            className="relative flex size-36 items-center justify-center rounded-full border-4 border-zinc-950 bg-gradient-to-br from-indigo-500/30 to-sky-400/20 text-7xl"
          >
            {avatar.emoji}
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="w-full rounded-xl border border-indigo-300/30 bg-gradient-to-br from-indigo-500 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(99,102,241,0.28)] transition hover:-translate-y-0.5 hover:from-indigo-400 hover:to-violet-500"
      >
        {isUploading ? "Wird hochgeladen..." : "Foto hochladen"}
      </button>
      {error && (
        <p role="alert" className="text-center text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="w-full">
        <p className="mb-2 text-center text-xs uppercase tracking-wider text-zinc-500">
          oder Avatar wählen
        </p>
        <div className="grid grid-cols-4 gap-2">
          {AVATARS.map((emoji) => {
            const selected = avatar.kind === "avatar" && avatar.emoji === emoji;
            return (
              <button
                key={emoji}
                type="button"
                onClick={() => void selectEmoji(emoji)}
                aria-label={`Avatar ${emoji} wählen`}
                aria-pressed={selected}
                className={`flex aspect-square items-center justify-center rounded-xl border text-2xl transition hover:-translate-y-0.5 ${
                  selected
                    ? "border-indigo-400/60 bg-indigo-500/20"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25"
                }`}
              >
                {emoji}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
