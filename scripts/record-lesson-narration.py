#!/usr/bin/env python3
"""Record lesson narration with Kokoro (Apache-2.0, CPU, offline).

Input JSON maps a topic slug to its lesson paragraphs, in reading
order: {"texture-feel": ["First paragraph.", "..."]}. For each slug
this writes, into --out-dir:
  <slug>-lesson.opus             one recorded audio file per topic
  <slug>-lesson.vtt              sentence captions (WebVTT)
  <slug>-lesson.narration.json   manifest: paragraphs, sentences and
                                 words with measured timings

Word timings come from Kokoro's own token timestamps (predicted
phoneme durations joined back to tokens), offset by the exact
sample counts of the sentences and pauses before them. Nothing is
interpolated. Sentence timings are the first/last word timings of
each sentence. The voice is never sped up: --speed defaults below
1.0 for an unhurried read.

Example (Soil, FW-11.1):
  python3 scripts/record-lesson-narration.py \
    --input paragraphs.json --out-dir public/media/soil \
    --audio-prefix media/soil --voice af_heart
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline

SR = 24000
SENTENCE_PAUSE_S = 0.35
PARAGRAPH_PAUSE_S = 0.7


def split_sentences(text):
    """Mirror splitSentences in src/platform/audio/lesson-narration.ts."""
    parts = re.split(r"([.!?…])\s+", text)
    sentences = []
    for i in range(0, len(parts), 2):
        sentence = (parts[i] + (parts[i + 1] if i + 1 < len(parts) else "")).strip()
        if sentence:
            sentences.append(sentence)
    return sentences


def render_sentence(pipeline, text, voice, speed):
    """Audio samples plus display words with measured timings."""
    pieces = []
    words = []
    offset = 0.0
    for result in pipeline(text, voice=voice, speed=speed):
        audio = np.asarray(result.audio, dtype=np.float32)
        # Group tokens into display words: a token with trailing
        # whitespace (or the last token) closes a word, so attached
        # punctuation stays with the word it follows.
        group = []
        for token in result.tokens or []:
            group.append(token)
            if token.whitespace:
                words.append(group)
                group = []
        if group:
            words.append(group)
        pieces.append(audio)
        offset += len(audio) / SR
        # Token timestamps are relative to their chunk; shift the
        # words just collected by the samples before this chunk.
        chunk_start = offset - len(audio) / SR
        for group in words:
            for token in group:
                if getattr(token, "_shifted", False):
                    continue
                token.start_ts += chunk_start
                token.end_ts += chunk_start
                token._shifted = True
    if not pieces:
        raise RuntimeError(f"no audio for: {text}")
    display = [
        {
            "text": "".join(t.text for t in group),
            "start": round(group[0].start_ts, 3),
            "end": round(group[-1].end_ts, 3),
        }
        for group in words
    ]
    expected = text.split()
    if [w["text"] for w in display] != expected:
        raise RuntimeError(
            f"word mismatch for {text!r}: {[w['text'] for w in display]} != {expected}"
        )
    return np.concatenate(pieces), display


def vtt_time(seconds):
    minutes, secs = divmod(seconds, 60)
    return f"{int(minutes):02d}:{secs:06.3f}"


def record_topic(pipeline, slug, paragraphs, args):
    blocks = []
    pieces = []
    cursor = 0.0  # seconds of audio already placed
    for p_index, paragraph in enumerate(paragraphs):
        sentences = []
        block_words = []
        for s_index, sentence in enumerate(split_sentences(paragraph)):
            audio, words = render_sentence(pipeline, sentence, args.voice, args.speed)
            for word in words:
                word["start"] = round(word["start"] + cursor, 3)
                word["end"] = round(word["end"] + cursor, 3)
            sentences.append(
                {"text": sentence, "start": words[0]["start"], "end": words[-1]["end"]}
            )
            block_words.extend(words)
            pieces.append(audio)
            cursor += len(audio) / SR
            last = p_index == len(paragraphs) - 1 and s_index == len(
                split_sentences(paragraph)
            ) - 1
            if not last:
                pause = (
                    PARAGRAPH_PAUSE_S
                    if s_index == len(split_sentences(paragraph)) - 1
                    else SENTENCE_PAUSE_S
                )
                pieces.append(np.zeros(int(pause * SR), dtype=np.float32))
                cursor += pause
        blocks.append({"text": paragraph, "sentences": sentences, "words": block_words})
        print(f"{slug}: paragraph {p_index + 1}/{len(paragraphs)} at {cursor:.1f}s", flush=True)

    joined = np.concatenate(pieces)
    duration = round(len(joined) / SR, 3)

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    wav = out_dir / f"{slug}-lesson.wav"
    opus = out_dir / f"{slug}-lesson.opus"
    sf.write(wav, joined, SR)
    # Loudness to -19 LUFS / -1.5 dBTP (gain only, no tempo change),
    # trimmed back to the exact rendered length so every measured
    # timing stays aligned with the shipped audio.
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(wav),
         "-af", f"loudnorm=I=-19:TP=-1.5:LRA=11,aresample={SR},"
                f"atrim=0:{duration},apad=whole_dur={duration}",
         "-c:a", "libopus", "-b:a", "32k", "-ac", "1", "-ar", "24000", str(opus)],
        check=True,
    )
    wav.unlink()

    cues = ["WEBVTT", ""]
    for block in blocks:
        for sentence in block["sentences"]:
            cues += [
                f"{vtt_time(sentence['start'])} --> {vtt_time(sentence['end'])}",
                f"NARRATOR: {sentence['text']}",
                "",
            ]
    (out_dir / f"{slug}-lesson.vtt").write_text("\n".join(cues))

    manifest = {
        "voice": args.voice,
        "accent": "us",
        "sampleRate": SR,
        "contentHash": hashlib.sha256("\n\n".join(paragraphs).encode()).hexdigest(),
        "audio": f"{args.audio_prefix}/{slug}-lesson.opus",
        "captions": f"{args.audio_prefix}/{slug}-lesson.vtt",
        "duration": duration,
        "blocks": blocks,
    }
    (out_dir / f"{slug}-lesson.narration.json").write_text(
        json.dumps(manifest, indent=1) + "\n"
    )
    print(f"{slug}: {duration}s, {opus.stat().st_size} bytes", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, help="JSON: slug -> paragraphs")
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--audio-prefix", required=True,
                        help="same-origin path prefix stored in the manifest")
    parser.add_argument("--voice", default="af_heart")
    parser.add_argument("--speed", type=float, default=0.95)
    parser.add_argument("--only", help="record one slug only")
    args = parser.parse_args()
    if args.speed > 1.0:
        sys.exit("speed above 1.0 would hurry the narration; refusing")
    topics = json.loads(Path(args.input).read_text())
    if args.only:
        topics = {args.only: topics[args.only]}
    pipeline = KPipeline(lang_code="a")
    for slug, paragraphs in topics.items():
        record_topic(pipeline, slug, paragraphs, args)


if __name__ == "__main__":
    main()
