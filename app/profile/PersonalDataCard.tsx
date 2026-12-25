"use client";

import { useActionState, useState } from "react";
import type { PersonalData } from "./profile-store";
import { updateProfile, type ProfileFormState } from "./actions";
import { Field, cardClassName, orDash } from "./profile-ui";

type Props = {
  personal: PersonalData;
  genres: string[]; // gespeicherte Genres des Nutzers
};

type CardProps = Props & {
  availableGenres: string[]; // Auswahl aus TVMaze (vom Server geladen)
};

const secondaryButton =
  "rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08] disabled:opacity-50";
const primaryButton =
  "rounded-lg border border-indigo-300/30 bg-gradient-to-br from-indigo-500 to-violet-600 px-4 py-1.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(99,102,241,0.28)] transition hover:from-indigo-400 hover:to-violet-500 disabled:opacity-60";

export default function PersonalDataCard({
  personal,
  genres,
  availableGenres,
}: CardProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className={cardClassName}>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Persönliche Daten</h2>
        {!isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className={secondaryButton}
          >
            ✏️ Bearbeiten
          </button>
        )}
      </div>

      {isEditing ? (
        <EditForm
          personal={personal}
          genres={genres}
          availableGenres={availableGenres}
          onDone={() => setIsEditing(false)}
        />
      ) : (
        <PersonalDataView personal={personal} genres={genres} />
      )}
    </div>
  );
}

/* ---------- Anzeige-Modus ---------- */

function PersonalDataView({ personal, genres }: Props) {
  const zipCity = [personal.zip, personal.city].filter(Boolean).join(" ");
  const hasAddress = personal.street || zipCity || personal.country;

  return (
    <dl className="grid gap-5 sm:grid-cols-2">
      <Field label="Vorname" value={orDash(personal.firstName)} />
      <Field label="Nachname" value={orDash(personal.lastName)} />
      <div className="sm:col-span-2">
        <Field
          label="Adresse"
          value={
            hasAddress ? (
              <>
                {personal.street && <>{personal.street}<br /></>}
                {zipCity && <>{zipCity}<br /></>}
                {personal.country}
              </>
            ) : (
              "—"
            )
          }
        />
      </div>
      <div className="sm:col-span-2">
        <dt className="text-xs uppercase tracking-wider text-zinc-500">
          Bevorzugte Genres
        </dt>
        <dd className="mt-2 flex flex-wrap gap-2">
          {genres.length === 0 ? (
            <span className="text-sm text-zinc-500">
              Noch keine Genres ausgewählt.
            </span>
          ) : (
            genres.map((genre) => (
              <span
                key={genre}
                className="rounded-full border border-indigo-300/25 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200"
              >
                {genre}
              </span>
            ))
          )}
        </dd>
      </div>
    </dl>
  );
}

/* ---------- Bearbeiten-Modus ---------- */

// Eigene Komponente: Bei "Abbrechen" wird sie entfernt → useActionState
// (alte Fehlermeldungen) startet beim nächsten Öffnen wieder frisch.
function EditForm({
  personal,
  genres,
  availableGenres,
  onDone,
}: CardProps & { onDone: () => void }) {
  const [state, formAction, pending] = useActionState(
    async (prevState: ProfileFormState, formData: FormData) => {
      const result = await updateProfile(prevState, formData);
      if (result.ok) onDone(); // gespeichert → zurück zur Anzeige
      return result;
    },
    { ok: false }
  );

  // Nach einem Fehler die zuletzt eingegebenen Werte zeigen, sonst die gespeicherten
  const values = state.values ?? { ...personal, genres };

  // TVMaze-Genres + gespeicherte Genres zusammenführen, damit keins verschwindet
  const genreOptions = [...new Set([...availableGenres, ...genres])].sort();

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <TextInput name="firstName" label="Vorname" defaultValue={values.firstName} error={state.errors?.firstName} />
      <TextInput name="lastName" label="Nachname" defaultValue={values.lastName} error={state.errors?.lastName} />
      <div className="sm:col-span-2">
        <TextInput name="street" label="Straße und Hausnummer" defaultValue={values.street} error={state.errors?.street} />
      </div>
      <TextInput name="zip" label="PLZ" defaultValue={values.zip} error={state.errors?.zip} />
      <TextInput name="city" label="Ort" defaultValue={values.city} error={state.errors?.city} />
      <div className="sm:col-span-2">
        <TextInput name="country" label="Land" defaultValue={values.country} error={state.errors?.country} />
      </div>

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-xs uppercase tracking-wider text-zinc-500">
          Bevorzugte Genres
        </legend>
        {genreOptions.length === 0 && (
          <p className="text-sm text-zinc-500">
            Genres konnten gerade nicht geladen werden.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {genreOptions.map((genre) => (
            // Checkbox versteckt (sr-only), das Label sieht aus wie ein Chip.
            // has-checked: färbt den Chip, wenn die Checkbox darin ausgewählt ist.
            <label
              key={genre}
              className="cursor-pointer select-none rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-zinc-400 transition hover:border-white/25 has-checked:border-indigo-300/50 has-checked:bg-indigo-500/25 has-checked:text-indigo-100 has-focus-visible:outline-2 has-focus-visible:outline-indigo-300"
            >
              <input
                type="checkbox"
                name="genres"
                value={genre}
                defaultChecked={values.genres.includes(genre)}
                className="sr-only"
              />
              {genre}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex items-center justify-end gap-2 sm:col-span-2">
        {state.message && (
          <p aria-live="polite" className="mr-auto text-sm text-rose-300">
            {state.message}
          </p>
        )}
        <button type="button" onClick={onDone} disabled={pending} className={secondaryButton}>
          Abbrechen
        </button>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Speichert…" : "Speichern"}
        </button>
      </div>
    </form>
  );
}

function TextInput({
  name,
  label,
  defaultValue,
  error,
}: {
  name: keyof PersonalData;
  label: string;
  defaultValue: string | null;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-wider text-zinc-500">{label}</span>
      <input
        name={name}
        defaultValue={defaultValue ?? ""}
        maxLength={100}
        aria-invalid={Boolean(error)}
        className={`mt-1 w-full rounded-lg border bg-black/20 px-3 py-2 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20 ${
          error ? "border-rose-400/60" : "border-white/10"
        }`}
      />
      {error && <span className="mt-1 block text-xs text-rose-300">{error}</span>}
    </label>
  );
}
