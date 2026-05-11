import { COLORS } from "./materials";

export type Almost = "said" | "kept" | "left";

export type Card = {
  slug: string;
  label: string;
  flower?: boolean;
  almost?: Almost;
  decorative?: boolean;
  modelColor?: string;
  bg: { from: string; to: string };
};

export const CARDS: Card[] = [
  {
    slug: "flowers",
    label: "flowers",
    flower: true,
    bg: { from: "#EFE8DC", to: "#F4D6DD" },
  },
  {
    slug: "almost-said",
    label: "almost said",
    almost: "said",
    modelColor: COLORS.tangerine,
    bg: { from: "#FBE8D2", to: "#F5C9A4" },
  },
  {
    slug: "almost-kept",
    label: "almost kept",
    almost: "kept",
    modelColor: COLORS.amber,
    bg: { from: "#FBEED2", to: "#F5DD9F" },
  },
  {
    slug: "almost-left",
    label: "almost left",
    almost: "left",
    modelColor: COLORS.sky,
    bg: { from: "#E1ECF5", to: "#B5CFE6" },
  },
  {
    slug: "blank-1",
    label: "",
    decorative: true,
    bg: { from: "#EFE8DC", to: "#D8C7A8" },
  },
  {
    slug: "blank-2",
    label: "",
    decorative: true,
    bg: { from: "#E8DEC8", to: "#C2D0B0" },
  },
  {
    slug: "blank-3",
    label: "",
    decorative: true,
    bg: { from: "#DCE6D8", to: "#9FB6A0" },
  },
  {
    slug: "blank-4",
    label: "",
    decorative: true,
    bg: { from: "#E5DDD0", to: "#BFB0A0" },
  },
  {
    slug: "blank-5",
    label: "",
    decorative: true,
    bg: { from: "#EFE0D8", to: "#D9B6B0" },
  },
  {
    slug: "blank-6",
    label: "",
    decorative: true,
    bg: { from: "#E2DCEC", to: "#B6B0CF" },
  },
];
