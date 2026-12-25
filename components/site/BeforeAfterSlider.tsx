"use client";

import { useRef, useState } from "react";

type BeforeAfterProps = {
  src: string;
  alt: string;
  businessName: string;
  mode: "preview" | "live";
};

export function BeforeAfterSlider({ src, alt, businessName, mode }: BeforeAfterProps) {
  const [pos, setPos] = useState(50);
  const [touched, setTouched] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  function updateFromClientX(clientX: number) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(6, Math.min(94, Math.round(pct * 10) / 10)));
    if (!touched) setTouched(true);
  }

  return (
    <div className="lx-ba-wrap">
      <div
        ref={stageRef}
        className={`lx-ba-stage${touched ? " is-touched" : ""}`}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        {/* Clean / After base layer */}
        <img
          className="lx-ba-img lx-ba-after"
          src={src}
          alt={`${alt} — clean sample`}
          draggable={false}
          referrerPolicy="no-referrer"
        />

        {/* Dirty / Before clipped layer */}
        <div className="lx-ba-before-clip" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img
            className="lx-ba-img lx-ba-before"
            src={src}
            alt={`${alt} — before sample`}
            draggable={false}
            referrerPolicy="no-referrer"
          />
          <div className="lx-ba-grime" aria-hidden="true" />
        </div>

        <span className="lx-ba-pill lx-ba-pill-before">Before</span>
        <span className="lx-ba-pill lx-ba-pill-after">After</span>

        <div className="lx-ba-divider" style={{ left: `${pos}%` }} aria-hidden="true">
          <div className="lx-ba-handle">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 7l-5 5 5 5" />
              <path d="M15 7l5 5-5 5" />
            </svg>
          </div>
        </div>

        <input
          className="lx-ba-range"
          type="range"
          min={6}
          max={94}
          step={1}
          value={Math.round(pos)}
          aria-label={`Compare sample before and after for ${businessName}`}
          onChange={(e) => {
            setPos(Number(e.target.value));
            if (!touched) setTouched(true);
          }}
        />
      </div>

      <div className="lx-ba-bar">
        <span className="lx-ba-hint">← Drag slider to compare →</span>
        <span className="lx-ba-sample-note">
          {mode === "preview"
            ? "Interactive sample — swap in your own real job photos after claiming."
            : "Sample effect — replace with your own real job photos anytime in your editor."}
        </span>
      </div>
    </div>
  );
}
