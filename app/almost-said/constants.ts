export const DIALOGUE: string[] = [
  "Try to say something.",
  "It doesn't have to be the perfect version;",
  "Just the first piece that floats.",
  "A word. A shape. A color you can almost name.",
  "It might feel unfinished;",
  "That’s okay.",
  "Some thoughts need something to lean on first.",
  "Like a sense of place,",
  "or a feeling,",
  "or an object.",
  "Let them hold part of the sentence.",
  "You don’t have to know what it means yet.",
  "It's ok to leave it almost said.",
];

const REVEAL_ORDER = [
  { beat: 7, names: ["floor", "setup"] },
  { beat: 8, names: ["sketchpad"] },
  { beat: 9, names: ["books"] },
  { beat: 10, names: ["comb", "vase"] },
  { beat: 11, names: ["lamp"] },
];

export function getRevealTarget(name: string, beat: number) {
  if (name === "glass") return 1; // mirror always visible

  const item = REVEAL_ORDER.find((entry) =>
    entry.names.some((n) => name.includes(n)),
  );

  if (!item) return 1; // vanity/base objects stay visible
  return beat >= item.beat ? 1 : 0;
}

export type Keyframe = {
  position: [number, number, number];
  target: [number, number, number];
};

// Camera path: starts wide, drifts, and ends right in front of the mirror.
// Tune these to match the vanity GLB orientation if needed.
export const KEYFRAMES: Keyframe[] = [
  { position: [0.4, 1.0, 7.0], target: [0, 0, 0] },
  { position: [-1.6, 0.8, 5.8], target: [0, 0, 0] },
  { position: [-0.6, 0.6, 4.8], target: [0, 0, 0] },
  { position: [0.9, 0.4, 4.0], target: [0, 0.1, 0] },
  { position: [0.2, 0.2, 3.0], target: [0, 0.1, 0] },
  { position: [-0.45, 0.1, 2.2], target: [0, 0.15, 0] },
  { position: [0.0, 0, 1.4], target: [0, 0.15, 0] },
  { position: [0, 0.6, 1.6], target: [0, 0.3, 0] },
];

// World-space placement of the mirror plane. Tweak to land on the vanity glass.
export const MIRROR = {
  position: [0, 1.4, 0.02] as [number, number, number],
  rotation: [0, 0, 0] as [number, number, number],
  size: [0.95, 1.25] as [number, number],
};

export const FOG = {
  color: "#F5C9A4",
  near: 12,
  far: 35,
};

// Smudge tuning
export const SMUDGE = {
  baseScale: 0.08, // world units (mirror local)
  scaleVariance: 0.04,
  opacity: 0.55,
};
