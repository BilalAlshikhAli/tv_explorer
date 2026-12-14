import { Suspense } from "react";

export default function ShowsLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <>
      <Suspense
        fallback={
          <div className="flex min-h-40 items-center justify-center">
            <div
              className="size-8 animate-spin rounded-full border-2 border-white/10 border-t-indigo-400"
              aria-label="Inhalt wird geladen"
            />
          </div>
        }
      >
        {children}
      </Suspense>
      {modal}
    </>
  );
}