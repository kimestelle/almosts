"use client";

import { MeshReflectorMaterial } from "@react-three/drei";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { MeshReflectorMaterial as MeshReflectorMaterialImpl } from "@react-three/drei/materials/MeshReflectorMaterial";
import { MIRROR, SMUDGE } from "./constants";

export type Smudge = {
  id: number;
  u: number; // [0,1] across mirror width
  v: number; // [0,1] across mirror height
  scale: number;
  rotation: number;
};

function makeSmudgeTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;

  // Base radial smear
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, size / 2);
  grad.addColorStop(0, "rgba(245,245,245,0.85)");
  grad.addColorStop(0.4, "rgba(220,220,220,0.35)");
  grad.addColorStop(1, "rgba(220,220,220,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Add streak noise so the smudge looks tactile, not stamped
  ctx.globalCompositeOperation = "destination-in";
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 6 + Math.random() * 30;
    ctx.beginPath();
    ctx.arc(
      cx + Math.cos(a) * r,
      cy + Math.sin(a) * r,
      4 + Math.random() * 14,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = `rgba(255,255,255,${0.4 + Math.random() * 0.4})`;
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function MirrorInteraction({
  smudges,
  onSmudge,
}: {
  smudges: Smudge[];
  onSmudge: (s: Smudge) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const matRef = useRef<MeshReflectorMaterialImpl>(null);
  const distortionRef = useRef(0);

  const smudgeTex = useMemo(() => makeSmudgeTexture(), []);
  const [w, h] = MIRROR.size;

  useFrame(() => {
    const target = hovered ? 0.55 : 0.15;
    distortionRef.current += (target - distortionRef.current) * 0.08;
    const m = matRef.current as unknown as { distortion?: number } | null;
    if (m) m.distortion = distortionRef.current;
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!e.uv) return;
    onSmudge({
      id: Date.now() + Math.random(),
      u: e.uv.x,
      v: e.uv.y,
      scale: SMUDGE.baseScale + (Math.random() - 0.5) * SMUDGE.scaleVariance,
      rotation: Math.random() * Math.PI,
    });
  };

  return (
    <group position={MIRROR.position} rotation={MIRROR.rotation}>
      <mesh
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={handleClick}
      >
        <planeGeometry args={[w, h]} />
        <MeshReflectorMaterial
          ref={matRef}
          resolution={512}
          mirror={1}
          mixBlur={0.6}
          mixStrength={0.9}
          blur={[120, 60]}
          distortion={0.15}
          color="#1d1a17"
          metalness={0.4}
          roughness={0.35}
        />
      </mesh>

      {smudges.map((s) => {
        const x = (s.u - 0.5) * w;
        const y = (s.v - 0.5) * h;
        return (
          <mesh
            key={s.id}
            position={[x, y, 0.001]}
            rotation={[0, 0, s.rotation]}
            scale={s.scale}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={smudgeTex}
              transparent
              depthWrite={false}
              opacity={SMUDGE.opacity}
            />
          </mesh>
        );
      })}
    </group>
  );
}
