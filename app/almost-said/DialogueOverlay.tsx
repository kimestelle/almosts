"use client";

import { DIALOGUE } from "./constants";

export default function DialogueOverlay({ beat }: { beat: number }) {
  const visible = DIALOGUE.slice(0, beat + 1);
  const hint =
    beat < DIALOGUE.length - 1
      ? "click anywhere to continue"
      : "thank you:)";

  return (
    <div className="pointer-events-none absolute inset-y-0 left-0 flex w-full max-w-[600px] flex-col justify-end gap-2 px-6 pb-10">
      {visible.map((line, i) => (
        <div
          key={i}
          className="dialogue-bubble max-w-[88%] rounded-[18px] rounded-bl-[6px] px-4 py-2.5 text-[14px] text-[#F29A5C] leading-snug"
          style={{ animationDelay: `${i === beat ? 0 : 0}ms` }}
        >
          <h3>{line}</h3>
        </div>
      ))}
      <h2 className="mt-4 px-4 select-none uppercase tracking-[0.18em] text-white/40">
        {hint}
      </h2>
    </div>
  );
}
