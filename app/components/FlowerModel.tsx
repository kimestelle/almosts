"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Center, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createMaterial } from "./materials";

useGLTF.preload("/flower.glb");

function Flowers({ color }: { color: string }) {
  const { scene } = useGLTF("/flower.glb");
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const ref = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });
  const targetColor = useMemo(() => new THREE.Color(color), []);
  const materialsRef = useRef<THREE.MeshStandardMaterial[]>([]);

  useEffect(() => {
    targetColor.set(color);
  }, [color, targetColor]);

  useEffect(() => {
    const mats: THREE.MeshStandardMaterial[] = [];
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = createMaterial({ color, finish: "glossy" });
        mesh.material = mat;
        mats.push(mat);
      }
    });
    materialsRef.current = mats;
    // color updates are handled by the per-frame lerp below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloned]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const fittedScale = useMemo(() => {
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const max = Math.max(size.x, size.y, size.z) || 1;
    return 1.6 / max;
  }, [cloned]);

  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const targetY = target.current.x * 0.35;
    const targetX = target.current.y * 0.2;
    g.rotation.y += (targetY - g.rotation.y) * 0.08;
    g.rotation.x += (targetX - g.rotation.x) * 0.08;

    for (const m of materialsRef.current) {
      m.color.lerp(targetColor, 0.08);
    }
  });

  return (
    <group ref={ref} scale={fittedScale}>
      <Center>
        <primitive object={cloned} />
      </Center>
    </group>
  );
}

export default function FlowerModel( { color }: { color: string } ) {
  return (
    <Canvas
      className="!absolute inset-0"
      style={{ pointerEvents: "none" }}
      camera={{ position: [0, 0, 4], fov: 35 }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={1.2} />
      <directionalLight position={[-3, -2, -4]} intensity={0.4} />
      <Suspense fallback={null}>
        <Flowers color={color} />
      </Suspense>
    </Canvas>
  );
}
