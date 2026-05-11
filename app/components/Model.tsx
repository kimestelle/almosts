"use client";

import { Center, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Almost } from "./cards";
import { COLORS, createMaterial } from "./materials";

const ALMOSTS: { name: Almost; path: string; color: string }[] = [
  { name: "said", path: "/almost_said.glb", color: COLORS.tangerine },
  { name: "kept", path: "/almost_kept.glb", color: COLORS.amber },
  { name: "left", path: "/almost_left.glb", color: COLORS.sky },
];

const DEFAULT_ALMOST = {
  name: "default",
  path: "/almosts_text.glb",
  color: COLORS.coral,
};

useGLTF.preload(DEFAULT_ALMOST.path);
ALMOSTS.forEach((m) => useGLTF.preload(m.path));

function AlmostInstance({
  path,
  color,
  active,
}: {
  path: string;
  color: string;
  active: boolean;
}) {
  const { scene } = useGLTF(path);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const group = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });
  const opacity = useRef(active ? 1 : 0);

  useEffect(() => {
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = createMaterial({ color, finish: "glossy" });
        mat.transparent = true;
        mat.opacity = opacity.current;
        mat.depthWrite = false;
        mesh.material = mat;
      }
    });
  }, [cloned, color]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame(() => {
    const g = group.current;
    if (!g) return;

    const targetY = target.current.x * 0.35;
    const targetX = target.current.y * 0.2;
    g.rotation.y += (targetY - g.rotation.y) * 0.08;
    g.rotation.x += (targetX - g.rotation.x) * 0.08;

    const targetOpacity = active ? 1 : 0;
    opacity.current += (targetOpacity - opacity.current) * 0.12;
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mat = (child as THREE.Mesh).material as THREE.Material;
        mat.opacity = opacity.current;
      }
    });
    g.visible = opacity.current > 0.001;
  });

  return (
    <group ref={group} position={[0, -0.5, 0]}>
      <Center>
        <primitive object={cloned} />
      </Center>
    </group>
  );
}

export default function Model({ active }: { active: Almost | null }) {
  return (
    <>
      <AlmostInstance
        key="default"
        path="/almosts_text.glb"
        color={COLORS.coral}
        active={active === null}
      />

      {ALMOSTS.map((m) => (
        <AlmostInstance
          key={m.name}
          path={m.path}
          color={m.color}
          active={m.name === active}
        />
      ))}
    </>
  );
}
