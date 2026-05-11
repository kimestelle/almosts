"use client";

import Link from "next/link";
import FlowerModel from "./FlowerModel";
import { CARDS, type Card } from "./cards";

const CARD_COUNT = CARDS.length;
const STEP = 360 / CARD_COUNT;

function layerStyle(absAngle: number): { opacity: number; scale: number } {
  if (absAngle < 0.5) return { opacity: 1, scale: 1.18 };
  if (Math.abs(absAngle - STEP) < 0.5) return { opacity: 0.85, scale: 1 };
  if (Math.abs(absAngle - STEP * 2) < 0.5 && STEP * 2 < 180)
    return { opacity: 0.6, scale: 1 };
  return { opacity: 0, scale: 0.9 };
}

function CardBody({ card, letterColor }: { card: Card; letterColor: string }) {
  if (card.flower) {
    return (
      <span className="relative block h-full w-full origin-center transition-transform duration-300 ease-out hover:scale-[1.08]">
        <FlowerModel color={letterColor} />
      </span>
    );
  }
  if (card.decorative) {
    return (
      <span
        className="relative block h-full w-full origin-center rounded-3xl border border-white/40 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.18)] "
        style={{ backgroundColor: card.bg.to }}
      />
    );
  }
  return (
    <span className="relative block h-full w-full origin-center overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/90 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.25)] transition-transform duration-300 ease-out hover:scale-[1.08]">
      <span className="absolute inset-0 grid place-items-center px-4 text-center font-[family-name:var(--font-bonbon)] text-2xl leading-tight text-[#2A2A2A]">
        {card.label}
      </span>
    </span>
  );
}

export default function CardCarousel({
  active,
  onActiveChange,
  letterColor,
  onNavigate,
}: {
  active: number;
  onActiveChange: (i: number) => void;
  letterColor: string;
  onNavigate?: (href: string) => void;
}) {
  const rotateBy = (delta: number) =>
    onActiveChange((active + delta + CARD_COUNT) % CARD_COUNT);

  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="relative h-full w-full">
        {CARDS.map((card, i) => {
          const idx = (i - active + CARD_COUNT) % CARD_COUNT;
          const raw = idx * STEP;
          const angle = ((raw + 180) % 360) - 180;
          const layer = layerStyle(Math.abs(angle));
          const isTop = Math.abs(angle) < 0.5;
          const isVisible = layer.opacity > 0;
          const clickable = isVisible && !card.decorative;

          const baseClass =
            "carousel-card absolute left-1/2 top-[78%] h-[20svh] w-[20svh] will-change-transform transform-gpu";
            const interactiveClass = clickable
            ? "pointer-events-auto cursor-pointer"
            : "pointer-events-none";

          const outerStyle = {
            ["--card-angle" as string]: `${angle}deg`,
            ["--card-scale" as string]: layer.scale,
            opacity: layer.opacity,
          } as React.CSSProperties;

          const inner = <CardBody card={card} letterColor={letterColor} />;

          if (card.decorative) {
            return (
              <span
                key={card.slug}
                aria-hidden
                className={`${baseClass} ${interactiveClass} block`}
                style={outerStyle}
              >
                {inner}
              </span>
            );
          }

          if (isTop) {
            const href = `/${card.slug}`;
            return (
              <Link
                key={card.slug}
                href={href}
                aria-label={`Open ${card.label}`}
                className={`${baseClass} ${interactiveClass}`}
                style={outerStyle}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate(href);
                  }
                }}
              >
                {inner}
              </Link>
            );
          }

          return (
            <button
              key={card.slug}
              type="button"
              aria-label={`Bring ${card.label} to front`}
              onClick={() => onActiveChange(i)}
              tabIndex={isVisible ? 0 : -1}
              className={`${baseClass} ${interactiveClass}`}
              style={outerStyle}
            >
              {inner}
            </button>
          );
        })}
      </div>

      <div className="pointer-events-auto absolute left-1/2 top-[36svh] flex -translate-x-1/2 items-center gap-6">
        <button
          type="button"
          aria-label="Previous"
          onClick={() => rotateBy(-1)}
          className="grid h-10 w-10 place-items-center rounded-full border border-zinc-300/80 bg-white/80 text-lg shadow-sm  transition hover:bg-white"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next"
          onClick={() => rotateBy(1)}
          className="grid h-10 w-10 place-items-center rounded-full border border-zinc-300/80 bg-white/80 text-lg shadow-sm  transition hover:bg-white"
        >
          ›
        </button>
      </div>
    </div>
  );
}
