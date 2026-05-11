"use client";

import { Canvas } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Model from "./Model";
import CardCarousel from "./CardCarousel";
import { CARDS } from "./cards";
import { COLORS } from "./materials";

const FADE_MS = 700;

export default function Hero() {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const card = CARDS[active];
  const letterColor = card.modelColor ?? COLORS.coral;

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  const navigateWithFade = (href: string) => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => router.push(href), FADE_MS);
  };

  const bgStyle = {
    ["--bg-from" as string]: card.bg.from,
    ["--bg-to" as string]: card.bg.to,
    opacity: mounted && !leaving ? 1 : 0,
    transition: `opacity ${FADE_MS}ms ease-out, --bg-from 700ms cubic-bezier(0.4, 0, 0.2, 1), --bg-to 700ms cubic-bezier(0.4, 0, 0.2, 1)`,
  } as React.CSSProperties;

  return (
    <div
      className="hero-bg fixed inset-0 h-screen w-screen overflow-hidden"
      style={bgStyle}
    >
      <CardCarousel
        active={active}
        onActiveChange={setActive}
        letterColor={letterColor}
        onNavigate={navigateWithFade}
      />

      <p className="absolute left-1/2 bottom-4 -translate-x-1/2 -translate-y-1/2">
        made with care by estelle kim
      </p>

      <Canvas
        className="!absolute inset-0"
        style={{
          pointerEvents: "none",
          opacity: card.decorative ? 0 : 1,
          transition: "opacity 500ms ease-out",
        }}
        camera={{ position: [0, 0, 5], fov: 35 }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 4, 5]} intensity={1.2} />
        <directionalLight position={[-3, -2, -4]} intensity={0.4} />
        <directionalLight position={[0, 5, 0]} intensity={0.3} />
        <Suspense fallback={null}>
          <Model active={card.almost ?? null} />
        </Suspense>
      </Canvas>

      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        style={{
          opacity: card.decorative ? 1 : 0,
          transition: "opacity 500ms ease-out",
        }}
      >
        <p className="max-w-md px-8 mt-20 text-center text-base leading-relaxed text-[#2A2A2A]/75">
          recently, i've been realizing how many thoughts, dreams, ideas, etc. that almost came to be.

          even though they didn't fully materialize, they still have a kind of presence that i want to honor and share in hopes that others might also reflect on theirs.

          a quiet archive of the unfinished- each card opens onto its own kind
          of almost. more are still being shaped.
        </p>
      </div>
    </div>
  );
}
