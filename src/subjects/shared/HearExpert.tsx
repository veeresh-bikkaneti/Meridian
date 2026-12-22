import { useRef, useState } from "react";
import { EXPERT_VIDEOS, ENVIROTHON_CERTIFICATE_POSTER } from "../../assets/why-learn/expert-videos.ts";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion.ts";

/**
 * Hear the expert (owner-approved mockup, 2026-12-22): a sibling
 * row under an Envirothon card, never nested in the card's open
 * button. The card loop itself stays muted decoration in
 * CardFilm; sound starts only on this tap, which mounts the
 * narrated cut (captions burned in) with pause and close
 * controls at least 44 px. Reduced-motion and Save-Data readers
 * get the transcript with no video element at all, so nothing
 * is fetched. Stations are dark (released:false), so this row
 * renders nowhere until a station flips.
 */
export function HearExpert({ subjectId }: { subjectId: string }) {
  const video = EXPERT_VIDEOS[subjectId];
  const reducedMotion = usePrefersReducedMotion();
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  if (!video) return null;
  const saveData =
    typeof navigator !== "undefined" &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const stillOnly = reducedMotion || saveData;

  if (!open) {
    return (
      <div className="px-4 pb-4">
        <button
          type="button"
          className="min-h-[44px] rounded-full bg-[#6d531f] px-4 py-2 text-sm font-bold text-white"
          data-testid={`hear-expert-${subjectId}`}
          onClick={() => setOpen(true)}
        >
          ▶ Hear the {video.expert}
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 pb-4" data-testid={`expert-video-${subjectId}`}>
      {stillOnly ? null : (
        <video
          ref={videoRef}
          src={video.videoUrl}
          autoPlay
          playsInline
          preload="none"
          className="aspect-video w-full rounded-xl"
          aria-label={`The ${video.expert} narrates while walking with a child explorer`}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
        />
      )}
      <p className="mt-2 text-sm text-fg">{video.transcript}</p>
      <div className="mt-2 flex gap-2">
        {stillOnly ? null : (
          <button
            type="button"
            className="min-h-[44px] min-w-[44px] rounded-full border border-current px-4 py-2 text-sm font-bold"
            data-testid={`expert-pause-${subjectId}`}
            onClick={() => {
              const el = videoRef.current;
              if (!el) return;
              if (el.paused) void el.play().catch(() => {});
              else el.pause();
            }}
          >
            {paused ? "▶ Play" : "⏸ Pause"}
          </button>
        )}
        <button
          type="button"
          className="min-h-[44px] min-w-[44px] rounded-full border border-current px-4 py-2 text-sm font-bold"
          data-testid={`expert-close-${subjectId}`}
          onClick={() => setOpen(false)}
        >
          ✕ Close
        </button>
      </div>
    </div>
  );
}

/**
 * Certificate celebration art: the child with all five experts,
 * same cast as the card videos. Poster only — the certificate
 * surface itself lands with the slice-B certificate; this is
 * the shared celebration picture it renders.
 */
export function ExpertCertificateCelebration() {
  return (
    <img
      src={ENVIROTHON_CERTIFICATE_POSTER}
      alt="A cartoon child celebrating with the five Envirothon domain experts"
      className="aspect-video w-full rounded-xl object-cover"
      data-testid="expert-certificate-celebration"
    />
  );
}
