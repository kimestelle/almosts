"use client";

import { Center, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { KEYFRAMES, FOG, getRevealTarget } from "./constants";
import { createMaterial, COLORS } from "../components/materials";
import { type Smudge } from "./MirrorInteraction";

useGLTF.preload("/vanity_scene.glb");

function DustParticles() {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, sizes } = useMemo(() => {
    const count = 500;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 7;
      positions[i * 3 + 1] = Math.random() * 4 - 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7;

      sizes[i] = Math.random() * 0.025 + 0.01;
    }

    return { positions, sizes };
  }, []);

  useFrame((_, dt) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += dt * 0.015;
    pointsRef.current.position.y = Math.sin(performance.now() * 0.00025) * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#fff1dc"
        size={0.025}
        transparent
        opacity={0.32}
        depthWrite={false}
      />
    </points>
  );
}

function Vanity({ beat }: { beat: number }) {
  const { scene } = useGLTF("/vanity_scene.glb");
  const group = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });
  const revealProgress = useRef<Record<string, number>>({});

  useEffect(() => {
    let stream: MediaStream | null = null;
    let videoTexture: THREE.VideoTexture | null = null;

    const fallbackMirrorMat = new THREE.MeshPhysicalMaterial({
      color: "#d8d3ca",
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      transparent: false,
      side: THREE.FrontSide,
    });

    async function setupMaterials() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 960 },
            height: { ideal: 540 },
          },
          audio: false,
        });

        const video = document.createElement("video");
        video.srcObject = stream;
        video.muted = true;
        video.playsInline = true;
        video.autoplay = true;

        await video.play();

        videoTexture = new THREE.VideoTexture(video);
        videoTexture.colorSpace = THREE.SRGBColorSpace;

        videoTexture.wrapS = THREE.RepeatWrapping;
        videoTexture.wrapT = THREE.RepeatWrapping;
        videoTexture.repeat.set(-1, -1.9);
        videoTexture.offset.set(1, 0.65);
      } catch (err) {
        console.warn("Webcam unavailable; using fallback mirror material.", err);
      }

      scene.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;

        const mesh = obj as THREE.Mesh;
        const name = mesh.name.toLowerCase();

        mesh.castShadow = false;
        mesh.receiveShadow = false;

        if (name === "glass") {
          mesh.castShadow = false;
          mesh.visible = true;

          mesh.material = videoTexture
  ? new THREE.MeshBasicMaterial({
      map: videoTexture,
      color: "#f5c9a4", // warm tint
      transparent: true,
      opacity: 0.82,
      side: THREE.FrontSide,
    })
            : fallbackMirrorMat;

          return;
        }

        const mat = new THREE.MeshPhysicalMaterial({
          color: COLORS.tangerine,
          roughness: 0,
          metalness: 0.5,
          clearcoat: 1,
          clearcoatRoughness: 0,
          opacity: 1,
          depthWrite: false,
          side: THREE.FrontSide,
        });

        mesh.material = mat;
        mesh.visible = false;
      });
    }

    setupMaterials();

    return () => {
      stream?.getTracks().forEach((track) => track.stop());
      videoTexture?.dispose();
      fallbackMirrorMat.dispose();
    };
  }, [scene]);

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

    scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;

      const mesh = obj as THREE.Mesh;
      const name = mesh.name.toLowerCase();

      if (name === "glass") return;

      const targetOpacity = getRevealTarget(name, beat);
      const current = revealProgress.current[name] ?? 0;
      const next = THREE.MathUtils.lerp(current, targetOpacity, 0.06);

      revealProgress.current[name] = next;

      const mat = mesh.material as THREE.MeshPhysicalMaterial;
      mat.opacity = 1;
      mat.transparent = false;
      mat.depthWrite = true;
      mat.needsUpdate = true;

      mesh.visible = next > 0.01;
    });
  });

  return (
    <group ref={group}>
      <Center>
        <primitive object={scene} scale={50} />
      </Center>
    </group>
  );
}
function CameraRig({ beat }: { beat: number }) {
  const { camera } = useThree();

  const targetPos = useRef(
    new THREE.Vector3().fromArray(KEYFRAMES[0].position),
  );
  const targetLook = useRef(new THREE.Vector3().fromArray(KEYFRAMES[0].target));
  const currentLook = useRef(
    new THREE.Vector3().fromArray(KEYFRAMES[0].target),
  );

  useEffect(() => {
    const k = KEYFRAMES[Math.min(beat, KEYFRAMES.length - 1)];
    targetPos.current.fromArray(k.position);
    targetLook.current.fromArray(k.target);
  }, [beat]);

  useEffect(() => {
    camera.position.fromArray(KEYFRAMES[0].position);
    camera.lookAt(currentLook.current);
  }, [camera]);

  useFrame(() => {
    camera.position.lerp(targetPos.current, 0.04);
    currentLook.current.lerp(targetLook.current, 0.04);
    camera.lookAt(currentLook.current);
  });

  return null;
}

export default function VanityScene({
  beat,
  smudges,
  onSmudge,
}: {
  beat: number;
  smudges: Smudge[];
  onSmudge: (s: Smudge) => void;
}) {
const fog = useMemo(() => new THREE.Fog("#F5C9A4", 2.5, 12), []);

  return (
    <>
      <primitive object={fog} attach="fog" />
      <DustParticles />
      <ambientLight intensity={0.25} color="#f0e0c8" />

      <directionalLight
        position={[3, 5, 4]}
        intensity={0.7}
        color="#fff1d8"
        castShadow
      />

      <directionalLight
        position={[-4, 2, -2]}
        intensity={0.25}
        color="#a4b8d0"
      />

      <pointLight position={[0, 1.6, 1.2]} intensity={0.5} color="#ffd8a8" />

      <Vanity  beat={beat}  />

      <CameraRig beat={beat} />
    </>
  );
}