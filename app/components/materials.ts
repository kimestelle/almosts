import * as THREE from "three";

export type Finish = "glossy" | "matte";

export const COLORS = {
  coral: "#E06C82",
  tangerine: "#F29A5C",
  amber: "#F2C14E",
  sky: "#8FB6D9",
  sage: "#7FB596",
  ink: "#2A2A2A",
} as const;

export type ColorName = keyof typeof COLORS;

const ROUGHNESS: Record<Finish, number> = {
  glossy: 0.05,
  matte: 0.55,
};

export function createMaterial({
  color = COLORS.coral,
  finish = "glossy",
}: { color?: string; finish?: Finish } = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: ROUGHNESS[finish],
    metalness: 0
  });
}
