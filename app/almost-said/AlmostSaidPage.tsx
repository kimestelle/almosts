"use client";

import { Canvas } from "@react-three/fiber";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { DIALOGUE, KEYFRAMES } from "./constants";
import DialogueOverlay from "./DialogueOverlay";
import VanityScene from "./VanityScene";
import { CARDS } from "../components/cards";
import type { Smudge } from "./MirrorInteraction";

const FADE_MS = 1200;

export default function AlmostSaidPage() {
  const router = useRouter();
  const [beat, setBeat] = useState(0);
  const [smudges, setSmudges] = useState<Smudge[]>([]);
  const [mounted, setMounted] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, []);

  const advance = () => {
    if (beat < DIALOGUE.length - 1) setBeat((b) => b + 1);
  };

  const addSmudge = (s: Smudge) => setSmudges((prev) => [...prev, s]);

  const leaveTo = (href: string) => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => router.push(href), FADE_MS);
  };

  return (
    <div
      onClick={advance}
      className="fixed inset-0 h-screen w-screen overflow-hidden"
      style={{
        background: `radial-gradient(circle at center, ${CARDS[1].bg.from}, ${CARDS[1].bg.to} 150%)`,
        opacity: mounted && !leaving ? 1 : 0,
        transition: `opacity ${FADE_MS}ms ease-out`,
      }}
    >
      <Canvas
        shadows
        camera={{ position: KEYFRAMES[0].position, fov: 38, near: 0.1, far: 50 }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <VanityScene beat={beat} smudges={smudges} onSmudge={addSmudge} />
        </Suspense>
      </Canvas>

      <DialogueOverlay beat={beat} />

      <Link
        href="/"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          leaveTo("/");
        }}
        className="absolute left-6 top-6 z-10 text-[11px] uppercase tracking-[0.2em] text-white/45 transition hover:text-white/80"
      >
        ← back
      </Link>
    </div>
  );
}
