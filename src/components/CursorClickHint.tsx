/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React from "react";

type Props = {
  containerRef: React.RefObject<HTMLElement>;
  targetRef: React.RefObject<HTMLElement>;
  // tweak these if you want the cursor to start further away
  startOffset?: { x: number; y: number };
  durationMs?: number;
};

export default function CursorClickHint({
  containerRef,
  targetRef,
  startOffset = { x: -220, y: -140 },
  durationMs = 3000,
}: Props) {
  const [pos, setPos] = React.useState<{
    sx: number;
    sy: number;
    ex: number;
    ey: number;
  } | null>(null);

  const measure = React.useCallback(() => {
    const container = containerRef.current;
    const target = targetRef.current;
    if (!container || !target) return;

    const c = container.getBoundingClientRect();
    const t = target.getBoundingClientRect();

    // End at roughly the center of the button (slightly right, like a real cursor)
    const ex = t.left - c.left + t.width * 0.65;
    const ey = t.top - c.top + t.height * 0.60;

    const sx = ex + startOffset.x;
    const sy = ey + startOffset.y;

    setPos({ sx, sy, ex, ey });
  }, [containerRef, targetRef, startOffset.x, startOffset.y]);

  React.useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  if (!pos) return null;

  const cssVars = {
    ["--sx" as any]: `${pos.sx}px`,
    ["--sy" as any]: `${pos.sy}px`,
    ["--ex" as any]: `${pos.ex}px`,
    ["--ey" as any]: `${pos.ey}px`,
    ["--dur" as any]: `${durationMs}ms`,
  };

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", ...cssVars }}>
      {/* Ripple */}
      <div className="ripple" />

      {/* Cursor */}
      <div className="cursor">
        <CursorSvg />
      </div>

      <style jsx>{`
        .cursor {
          position: absolute;
          left: 0;
          top: 0;
          transform: translate(var(--sx), var(--sy)) scale(1);
          animation: cursorMove var(--dur) ease-in-out infinite;
          filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.18));
        }

        .ripple {
          position: absolute;
          left: calc(var(--ex) - 14px);
          top: calc(var(--ey) - 14px);
          width: 28px;
          height: 28px;
          border-radius: 999px;
          border: 2px solid rgba(0, 0, 0, 0.25);
          opacity: 0;
          transform: scale(0.2);
          animation: ripple var(--dur) ease-in-out infinite;
        }

        @keyframes cursorMove {
          0% {
            transform: translate(var(--sx), var(--sy)) scale(1);
          }
          45% {
            transform: translate(var(--ex), var(--ey)) scale(1);
          }
          55% {
            transform: translate(var(--ex), var(--ey)) scale(0.92); /* click down */
          }
          65% {
            transform: translate(var(--ex), var(--ey)) scale(1); /* release */
          }
          100% {
            transform: translate(var(--sx), var(--sy)) scale(1);
          }
        }

        @keyframes ripple {
          0%,
          44% {
            opacity: 0;
            transform: scale(0.2);
          }
          56% {
            opacity: 0.55;
            transform: scale(1);
          }
          70% {
            opacity: 0;
            transform: scale(1.7);
          }
          100% {
            opacity: 0;
            transform: scale(1.7);
          }
        }
      `}</style>
    </div>
  );
}

function CursorSvg() {
  return (
    <svg width="44" height="44" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {/* simple hand/cursor */}
      <path
        d="M24 10c2.2 0 4 1.8 4 4v20l2-1.2c1.9-1.1 4.3-.5 5.4 1.4l.2.3V20c0-2.2 1.8-4 4-4s4 1.8 4 4v14.8l.6-.3c1.9-1.1 4.3-.4 5.4 1.5.7 1.2.7 2.6.1 3.8l-5.7 11.3c-1.9 3.8-5.8 6.2-10 6.2H31c-4.4 0-8.4-2.6-10.2-6.6L14.9 37c-.9-2 .1-4.4 2.1-5.3 1.7-.8 3.7-.2 4.7 1.3V14c0-2.2 1.8-4 4-4Z"
        fill="#101114"
      />
      <path
        d="M24 10c2.2 0 4 1.8 4 4v20l2-1.2c1.9-1.1 4.3-.5 5.4 1.4l.2.3V20c0-2.2 1.8-4 4-4s4 1.8 4 4v14.8l.6-.3c1.9-1.1 4.3-.4 5.4 1.5.7 1.2.7 2.6.1 3.8l-5.7 11.3c-1.9 3.8-5.8 6.2-10 6.2H31c-4.4 0-8.4-2.6-10.2-6.6L14.9 37c-.9-2 .1-4.4 2.1-5.3 1.7-.8 3.7-.2 4.7 1.3V14c0-2.2 1.8-4 4-4Z"
        stroke="#ffffff"
        strokeWidth="2"
        opacity="0.9"
      />
    </svg>
  );
}
