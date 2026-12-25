// Kleine Anzeige-Bausteine, die Server- und Client-Komponenten gemeinsam nutzen.

export const cardClassName =
  "rounded-2xl border border-white/10 bg-white/[0.035] p-6 shadow-[0_12px_35px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-md";

// Leere Felder als "—" anzeigen
export function orDash(value: string | null | undefined) {
  return value?.trim() ? value : "—";
}

export function Field(
  {label,value,} 
  : 
  {label: string; value: React.ReactNode;}
) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-zinc-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-zinc-100">{value}</dd>
    </div>
  );
}
