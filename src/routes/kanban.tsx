import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { PageShell } from "@/components/ui/page-shell";

/**
 * /kanban — retired as its own board (one board, owner direction
 * 2026-12-29; rock go-build 2026-12-30). /board is the single link;
 * this route only redirects seat bookmarks to the Tech view there.
 * Kept noindexed so the redirect itself never enters search results.
 */
export const Route = createFileRoute("/kanban")({
  head: () => ({
    meta: [
      { title: "Build board — Meridian" },
      { name: "robots", content: "noindex" },
    ],
  }),
  ssr: false,
  component: KanbanRedirect,
});

function KanbanRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    void navigate({ to: "/board", search: { view: "tech" }, replace: true });
  }, [navigate]);
  return (
    <PageShell header={{ to: "/", nav: "default", status: null, mute: null }} width="wide">
      <div data-testid="kanban-skeleton" aria-busy="true">
        <h1>Build board</h1>
        <p role="status">This board moved — taking you to the one board…</p>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((col) => (
            <div key={col} className="rounded-2xl border border-line p-3">
              <div className="h-5 w-2/3 animate-pulse rounded bg-surface" />
              <div className="mt-3 h-20 animate-pulse rounded-xl bg-surface" />
            </div>
          ))}
        </div>
      </div>
      <p><a href="/board?view=tech">Open the board</a></p>
    </PageShell>
  );
}
