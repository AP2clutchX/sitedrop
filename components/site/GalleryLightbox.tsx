"use client";

import { useEffect, useState } from "react";

export function GalleryLightbox({
  photos,
  businessName,
  ownPhotos,
}: {
  photos: string[];
  businessName: string;
  ownPhotos: boolean;
}) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") setActive((cur) => (cur === null ? null : (cur + 1) % photos.length));
      if (e.key === "ArrowLeft") setActive((cur) => (cur === null ? null : (cur - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, photos.length]);

  return (
    <>
      <div className={`lx-gallery lx-gallery-n${photos.length}`} data-reveal>
        {photos.map((src, index) => (
          <figure className={`lx-gallery-item lx-gallery-${index + 1}`} key={`${src}-${index}`}>
            <button
              type="button"
              className="lx-gallery-trigger"
              onClick={() => setActive(index)}
              aria-label={`Open ${ownPhotos ? "work" : "sample"} photo ${index + 1} of ${photos.length}`}
            >
              <img
                src={src}
                alt={`${businessName} ${ownPhotos ? "work" : "sample"} photo ${index + 1}`}
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <span className="lx-gallery-zoom" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
              </span>
            </button>
            {!ownPhotos ? <figcaption>Sample photo</figcaption> : null}
          </figure>
        ))}
      </div>

      {active !== null ? (
        <div
          className="lx-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${businessName} photo viewer`}
          onClick={() => setActive(null)}
        >
          <div className="lx-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lx-lightbox-close"
              onClick={() => setActive(null)}
              aria-label="Close photo"
            >
              ✕
            </button>
            <img
              src={photos[active]}
              alt={`${businessName} ${ownPhotos ? "work" : "sample"} photo ${active + 1}`}
              referrerPolicy="no-referrer"
            />
            <div className="lx-lightbox-bar">
              <span>
                {active + 1} / {photos.length}
                {!ownPhotos ? " · Sample photo" : ""}
              </span>
              {photos.length > 1 ? (
                <div className="lx-lightbox-nav">
                  <button
                    type="button"
                    onClick={() => setActive((active - 1 + photos.length) % photos.length)}
                    aria-label="Previous photo"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setActive((active + 1) % photos.length)}
                    aria-label="Next photo"
                  >
                    Next →
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
