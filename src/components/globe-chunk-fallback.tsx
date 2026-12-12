import globeFallbackUrl from "@/assets/home-v5/globe-fallback.webp";

/**
 * Chunk-failure fallback for the globes (Home hero + Map Games
 * shelf): when the home-globe chunk itself fails to load, the page
 * shows this static disc instead of taking the screen down — the
 * same fallback HomeGlobe renders for Save-Data / no-WebGL.
 *
 * It lives in its own tiny module so choose.tsx and the shelf can
 * import it statically without pulling home-globe.tsx (the whole
 * Three.js globe wiring) into the entry bundle; the globe itself
 * stays behind React.lazy.
 */
export function GlobeChunkFallback() {
  return (
    <img
      data-chunk-fallback="globe"
      className="hv5-globe-fallback"
      src={globeFallbackUrl}
      alt=""
      aria-hidden="true"
      width={800}
      height={800}
    />
  );
}
