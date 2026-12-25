"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/app/lib/auth/server";
import { getAllGenresSafe } from "@/app/shows/tvmaze";
import {
  getUserGenres,
  saveGenres,
  savePersonalData,
  type PersonalData,
} from "./profile-store";

export type ProfileFormValues = PersonalData & { genres: string[] };

export type ProfileFormState = {
  ok: boolean;
  message?: string;
  errors?: Partial<Record<keyof PersonalData, string>>;
  // Bei Fehlern die Eingaben zurückgeben, damit das Formular sie wieder anzeigt
  values?: ProfileFormValues;
};

const MAX_LENGTH = 100;
const ZIP_PATTERN = /^[A-Za-z0-9 -]{3,10}$/;

export async function updateProfile(
  _prevState: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  // Auch auf einer geschützten Seite: jede Server Action selbst absichern
  const { data: session } = await auth.getSession();
  if (!session) {
    return { ok: false, message: "Nicht angemeldet." };
  }

  // Leere Felder → null, sonst getrimmter Text
  const text = (name: keyof PersonalData) => {
    const value = formData.get(name);
    return typeof value === "string" && value.trim() ? value.trim() : null;
  };

  const personal: PersonalData = {
    firstName: text("firstName"),
    lastName: text("lastName"),
    street: text("street"),
    zip: text("zip"),
    city: text("city"),
    country: text("country"),
  };

  // Erlaubt: Genres von TVMaze (gecacht) + die, die der Nutzer schon gespeichert hat.
  // So geht nichts verloren, falls TVMaze ein Genre nicht mehr liefert oder ausfällt.
  const [tvmazeGenres, savedGenres] = await Promise.all([
    getAllGenresSafe(),
    getUserGenres(session.user.id),
  ]);
  const allowedGenres = new Set([...tvmazeGenres, ...savedGenres]);

  // Mehrere Auswahlfelder mit name="genres" → getAll; nur erlaubte Genres übernehmen
  const genres = formData
    .getAll("genres")
    .filter((g): g is string => typeof g === "string" && allowedGenres.has(g));

  const errors: ProfileFormState["errors"] = {};
  for (const [key, value] of Object.entries(personal) as [keyof PersonalData, string | null][]) {
    if (value && value.length > MAX_LENGTH) {
      errors[key] = `Maximal ${MAX_LENGTH} Zeichen.`;
    }
  }
  if (personal.zip && !ZIP_PATTERN.test(personal.zip)) {
    errors.zip = "Ungültige PLZ.";
  }

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      message: "Bitte die markierten Felder prüfen.",
      errors,
      values: { ...personal, genres },
    };
  }

  await savePersonalData(session.user.id, personal);
  await saveGenres(session.user.id, genres);

  revalidatePath("/profile");
  return { ok: true };
}
