"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Show } from "../tvmaze";

export default function TopRatedSlideshow({ shows }: { shows: Show[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "previous">("next");

  useEffect(() => {
    if (shows.length < 2) return;

    const interval = setInterval(() => {
      setDirection("next");
      setActiveIndex((currentIndex) => (currentIndex + 1) % shows.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [shows.length]);

  if (shows.length === 0) return null;

  const showPrevious = () => {
    setDirection("previous");
    setActiveIndex((currentIndex) =>
      (currentIndex - 1 + shows.length) % shows.length
    );
  };

  const showNext = () => {
    setDirection("next");
    setActiveIndex((currentIndex) => (currentIndex + 1) % shows.length);
  };

  return (
    <section
      className="group/slideshow relative mb-8 h-[420px] w-full overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 shadow-[0_24px_70px_rgba(0,0,0,0.38)] sm:h-[460px]"
      aria-label="Top 10 bewertete Shows"
      aria-live="polite"
    >
      {shows.map((item, index) => (
        <div
          key={index === activeIndex ? `active-${item.id}` : `inactive-${item.id}`}
          className={`absolute inset-0 grid grid-cols-1 overflow-hidden md:grid-cols-[42%_58%] ${
            index === activeIndex ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-hidden={index !== activeIndex}
        >
          {item.image ? (
            <>
              <Image
                src={item.image.medium}
                alt=""
                fill
                priority={index === 0}
                sizes="100vw"
                aria-hidden="true"
                className="object-cover object-center blur-2xl scale-110 opacity-50"
              />
              <div
                className={`relative z-10 hidden h-full w-full md:block ${
                  index === activeIndex
                    ? direction === "next"
                      ? "slideshow-fly-in-left"
                      : "slideshow-fly-in-right"
                    : ""
                }`}
              >
                <Image
                  src={item.image.medium}
                  alt={item.name}
                  fill
                  priority={index === 0}
                  sizes="42vw"
                  className="object-contain object-center p-5"
                />
              </div>
            </>
          ) : (
            <div className="hidden h-full items-center justify-center bg-zinc-900 text-7xl md:flex">
              📺
            </div>
          )}

          <div
            className={`relative z-20 flex h-full items-end bg-zinc-950/95 md:col-start-2 md:items-center ${
              index === activeIndex
                ? direction === "next"
                  ? "slideshow-fly-in-right"
                  : "slideshow-fly-in-left"
                : ""
            }`}
          >
            {item.image && (
              <div className="absolute inset-0 md:hidden">
                <Image
                  src={item.image.medium}
                  alt={item.name}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/20 md:hidden" />
            <div className="relative max-w-xl p-6 sm:p-10 md:mx-auto md:w-full md:pr-16">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-indigo-300">
                Top {index + 1} von {shows.length}
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {item.name}
              </h2>
              <div className="mt-4 flex items-center gap-3">
                {item.rating.average != null && (
                  <div className="inline-flex h-11 items-center gap-2 rounded-xl border border-amber-300/20 bg-black/45 px-4 text-sm font-semibold text-amber-300 backdrop-blur-md">
                    <span aria-hidden="true">★</span>
                    <span>{item.rating.average.toFixed(1)} / 10</span>
                  </div>
                )}
                <Link
                  href={`/shows/${item.id}`}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-500 px-5 text-sm font-semibold text-white shadow-[0_12px_35px_rgba(99,102,241,0.35)] transition hover:-translate-y-0.5 hover:bg-indigo-400"
                >
                  Details ansehen
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={showPrevious}
        aria-label="Vorherige Show"
        className="absolute z-30 left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-2xl text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-white/30 hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:left-5"
      >
        <span aria-hidden="true">‹</span>
      </button>

      <button
        type="button"
        onClick={showNext}
        aria-label="Nächste Show"
        className="absolute z-30 right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-2xl text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-white/30 hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:right-5"
      >
        <span aria-hidden="true">›</span>
      </button>

      <div className="absolute z-30 bottom-4 right-4 flex items-center gap-1.5 sm:right-6">
        {shows.map((item, index) => (
          <button
            type="button"
            key={item.id}
            onClick={() => {
              setDirection(index > activeIndex ? "next" : "previous");
              setActiveIndex(index);
            }}
            aria-label={`Show ${index + 1}: ${item.name}`}
            aria-current={index === activeIndex ? "true" : undefined}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === activeIndex
                ? "w-7 bg-indigo-400"
                : "w-1.5 bg-white/50 hover:bg-white"
            }`}
          />
        ))}
      </div>
    </section>
  );
}