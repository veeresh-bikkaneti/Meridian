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
      <h1>Build board</h1>
      <p role="status">This board moved — taking you to the one board…</p>
      <p><a href="/board?view=tech">Open the board</a></p>
    </PageShell>
  );
}
