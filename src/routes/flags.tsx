import { createFileRoute } from "@tanstack/react-router";
import { Suspense, lazy } from "react";

import { PageShell } from "@/components/ui/page-shell";
import { MAP_GAMES_HASH, SectionBackLink } from "@/components/ui/section-back-link";

/**
 * /flags — Pick the flag, the Phase-2 card surface (issue #680).
 * The screen is lazy so the flag registry metadata stays out of the
 * entry bundle; the route itself only wires the shared shell.
 * Entry is the pack shelf inside GeoDetective and Cold Trail — the
 * pack stays doorless on Home (owner ruling, 2026-11-05).
 */
const PickFlagScreen = lazy(() =>
  import("@/components/flags/pick-flag-screen").then((m) => ({
    default: m.PickFlagScreen,
  })),
);

export const Route = createFileRoute("/flags")({
  head: () => ({
    meta: [
      { title: "Pick the flag — Meridian" },
      {
        name: "description",
        content: "A card game from Capitals & Flags: name the land, pick its flag.",
      },
    ],
  }),
  ssr: false,
  component: FlagsPage,
});

function FlagsPage() {
  return (
    <PageShell
      header={{
        to: "/",
        nav: "default",
        back: <SectionBackLink label="Map Games" hash={MAP_GAMES_HASH} testId="flags-back-to-map-games" />,
        status: null,
        mute: null,
      }}
      width="narrow"
    >
      <div className="pb-10">
        <Suspense
          fallback={
            <p role="status" className="py-10 text-base text-muted">
              Shuffling the flag cards…
            </p>
          }
        >
          <PickFlagScreen />
        </Suspense>
      </div>
    </PageShell>
  );
}
