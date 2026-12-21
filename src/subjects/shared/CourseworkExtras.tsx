/**
 * Coursework extras (slice B): the end-of-station certificate and
 * the post-answer Read-more card. Mounted only by subjects whose
 * config carries them (the dark Mental Math / Envirothon set), so
 * released subjects render exactly as before. The certificate
 * name lives in component state only — typed on-device, drawn
 * into the saved image, never stored or sent anywhere.
 */
import { useState } from "react";
import type { ReadMoreRef } from "../kit/types.ts";
import { certificateLines, videoEmbedUrl } from "../kit/coursework-helpers.ts";

export function Certificate({ stationLabel, nextLabel }: { stationLabel: string; nextLabel: string }) {
  const [name, setName] = useState("");
  const lines = certificateLines(name, stationLabel);
  const save = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 640;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff8e7";
    ctx.fillRect(0, 0, 960, 640);
    ctx.strokeStyle = "#b8860b";
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, 912, 592);
    ctx.fillStyle = "#333333";
    ctx.textAlign = "center";
    ctx.font = "bold 44px Georgia, serif";
    ctx.fillText(lines[0], 480, 170, 840);
    ctx.font = "bold 56px Georgia, serif";
    ctx.fillText(lines[1], 480, 300, 840);
    ctx.font = "32px Georgia, serif";
    ctx.fillText(lines[2], 480, 390, 840);
    ctx.font = "26px Georgia, serif";
    ctx.fillText(lines[3], 480, 520, 840);
    const link = document.createElement("a");
    link.download = "meridian-certificate.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  return (
    <section aria-label="Certificate" data-testid="coursework-certificate" className="mode-card mt-4 p-5 text-center">
      <p className="text-4xl" aria-hidden="true">🏅</p>
      <h2 className="mode-title mt-2 text-2xl font-semibold text-fg">{lines[0]}</h2>
      <p className="mt-2 text-xl text-fg"><strong>{lines[1]}</strong></p>
      <p className="mt-1 text-fg">{lines[2]}</p>
      <label className="mt-4 block text-left text-fg" htmlFor="certificate-name">
        Your name (stays on this device)
      </label>
      <input
        id="certificate-name"
        data-testid="certificate-name"
        className="mt-1 min-h-[44px] w-full rounded-xl border border-line bg-bg px-3 text-fg"
        value={name}
        maxLength={40}
        autoComplete="off"
        onChange={(event) => setName(event.target.value)}
      />
      <button
        type="button"
        data-testid="certificate-save"
        className="mt-3 min-h-[48px] w-full rounded-xl border border-line bg-bg px-4 py-2 text-fg"
        onClick={save}
      >
        Save my certificate
      </button>
      <p className="mt-3 text-fg">{nextLabel}</p>
    </section>
  );
}

export function ReadMoreCard({ readMore }: { readMore: ReadMoreRef }) {
  const [playing, setPlaying] = useState(false);
  return (
    <section aria-label="Read more" data-testid="coursework-read-more" className="mt-3 rounded-2xl border border-line p-4">
      <p className="font-semibold text-fg">📖 Read more</p>
      <p className="mt-1">
        <a className="underline" href={readMore.url} target="_blank" rel="noreferrer">
          {readMore.label}
        </a>
      </p>
      {readMore.video ? (
        playing ? (
          <iframe
            title={readMore.video.title}
            src={videoEmbedUrl(readMore.video.youtubeId)}
            className="mt-3 aspect-video w-full rounded-xl"
            allow="accelerometer; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            data-testid="coursework-video-play"
            className="mt-3 min-h-[48px] w-full rounded-xl border border-line bg-bg px-4 py-2 text-left text-fg"
            onClick={() => setPlaying(true)}
          >
            🎬 Watch: {readMore.video.title}
            <span className="block text-sm">From {readMore.video.source}. Captions on. Loads only when you tap.</span>
          </button>
        )
      ) : null}
    </section>
  );
}
