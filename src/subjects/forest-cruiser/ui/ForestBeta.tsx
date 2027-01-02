/** Forest beta walk: one linear teach-first path across seven topics.
 * Lesson, topic flow scene, sentence-highlighted narration,
 * interactive guided practice, then tiered quiz with plates,
 * numeric input, follow-ups and the clinometer stage. Progress
 * persists on device through the platform storage port. Recorded
 * narration with read-along highlighting exists for every topic;
 * only meet-the-forest has a film file yet. Nothing autoplays. */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  completeLesson, completePractice, emptyProgress, recordAnswer, recordTierScore,
  tierUnlocked, TIER_ORDER, ENVIROTHON_PROGRESS_KEY,
  type LadderTier, type TopicProgress,
} from "../../../game/envirothon/progression.ts";
import { getStorageItem, setStorageItem } from "../../../platform/storage/browser-storage.ts";
import { claimVoice } from "../../../game/audio/voice-channel.ts";
import { FOREST_LESSONS } from "../lessons.ts";
import { forestHeadline, forestQuickTake } from "../pilot-v3.ts";
import { FOREST_LESSON_PROSE } from "../lesson-prose.ts";
import { FOREST_LESSON_MEDIA, FOREST_PILOT_PREVIEW_LABEL } from "../media/lesson-media.ts";
import { FOREST_CRUISER_RECORDS, FOREST_PLATES } from "../items.ts";
import { clueSceneFor } from "../scenes.ts";
import { ForestFilm, forestPlateSrc } from "../film/ForestFilm.tsx";
import { FOREST_TOPIC_PLATES } from "../film/topic-plates.ts";
import { ClinometerStage } from "../stage/ClinometerStage.tsx";
import { expandSpoken, lessonSpeechSegments, sentences, type SpeechSegment } from "./narration.ts";
import { cancelLessonSpeech, speakLessonSentences, type LessonSpeechHandle } from "../../../platform/audio/lesson-speech.ts";
import { FOREST_PRACTICE, GenerationGuard, ProgressStoreSchema, endOfTierMessage, numericAnswerMatches } from "./walk-logic.ts";
import { FlowScene, MotionLoop, WorkflowSteps } from "./FlowScene.tsx";
import { FOREST_SHARED_WORKFLOWS, stepForNarrationFraction } from "../workflow-steps.ts";
import { NarrationReadAlong } from "./NarrationReadAlong.tsx";
import "./forest.css";

// Canonical { topics: { "<station>:<slug>": progress } } contract
// (rock ruling); station-local parser retires onto #975's platform
// progress module once #975 merges first — see walk-logic.ts.
const progressKey = { key: ENVIROTHON_PROGRESS_KEY, schema: ProgressStoreSchema, fallback: { topics: {} as Record<string, TopicProgress> } };
const CLINOMETER_ID = "forest-cruiser:height:clinometer-sightline";

/** A readable surface that can be listened to: tap any sentence to
 * hear from there; the spoken sentence lights up. */
function Speakable({ seg, speakAt, onSpeak }: {
  seg: SpeechSegment;
  speakAt: { id: string; sent: number } | null;
  onSpeak: (seg: SpeechSegment, fromSent: number) => void;
}) {
  return (<>
    {sentences(seg.text).map((sent, si) => (
      <span key={si} className={speakAt?.id === seg.id && speakAt.sent === si ? "forest-speaking" : undefined}>
        <button type="button" className="forest-sentence" aria-label={`Listen from: ${sent.slice(0, 60)}`}
          onClick={() => onSpeak(seg, si)}>{sent}</button>{" "}
      </span>
    ))}
  </>);
}

export function ForestBeta({ reduced }: { reduced: boolean }) {
  const [all, setAll] = useState<Record<string, TopicProgress>>(() => getStorageItem(progressKey).topics);
  const [topicIdx, setTopicIdx] = useState(() => {
    const saved = getStorageItem(progressKey).topics;
    const last = Object.keys(saved).pop();
    const idx = FOREST_LESSONS.findIndex((l) => l.topicId === last);
    return idx >= 0 ? idx : 0;
  });
  const [fullOpen, setFullOpen] = useState(false);
  const [loopPaused, setLoopPaused] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tier, setTier] = useState<LadderTier>("beginner");
  const [qIdx, setQIdx] = useState(0);
  const [phase, setPhase] = useState<"main" | "follow">("main");
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [speakAt, setSpeakAt] = useState<{ id: string; sent: number } | null>(null);
  const [speed, setSpeed] = useState(1);
  const [note, setNote] = useState("");
  const [practicePicked, setPracticePicked] = useState<string | null>(null);
  const claimRef = useRef<{ release: () => void } | null>(null);
  const speechRef = useRef<LessonSpeechHandle | null>(null);
  const guardRef = useRef(new GenerationGuard());

  const lesson = FOREST_LESSONS[topicIdx]!;
  const prose = FOREST_LESSON_PROSE[lesson.id]!;
  const progress = all[lesson.topicId] ?? emptyProgress();
  const topicUnlocked = (i: number) => i === 0 || (() => {
    const prev = all[FOREST_LESSONS[i - 1]!.topicId];
    return !!prev && tierUnlocked(prev, "master") && (prev.tierBest.master ?? 0) >= 0.8;
  })();
  const questions = useMemo(
    () => FOREST_CRUISER_RECORDS.filter((r) => r.topicId === lesson.topicId && r.tier === tier),
    [lesson.topicId, tier],
  );
  const paragraphs = [prose.hook, prose.story, prose.demo, prose.recap];
  // Picture per key idea/section, reusing this topic's own
  // answer-blind plates (original art, same-origin, lazy).
  const topicRecords = FOREST_CRUISER_RECORDS.filter((r) => r.topicId === lesson.topicId);
  const sectionPic = (i: number, caption: string) => {
    const record = topicRecords[i % Math.max(1, topicRecords.length)];
    const src = record ? forestPlateSrc(record.id) : undefined;
    const alt = record ? FOREST_PLATES[record.id]?.alt : undefined;
    if (!src || !alt) return null;
    return (
      <figure className="forest-section-pic">
        <img src={src} alt={alt} width={800} height={450} loading="lazy" />
        <figcaption>{caption}</figcaption>
      </figure>
    );
  };
  const practice = FOREST_PRACTICE[lesson.topicId]!;
  const question = questions[qIdx];
  const part = question ? (phase === "follow" && question.answer.followUp ? question.answer.followUp : question.answer) : null;

  const save = (next: TopicProgress) => {
    const updated = { ...all, [lesson.topicId]: next };
    setAll(updated); setStorageItem(progressKey, { topics: updated });
  };
  const stopSpeech = () => {
    guardRef.current.stop();
    speechRef.current?.stop(); speechRef.current = null; cancelLessonSpeech();
    claimRef.current?.release(); claimRef.current = null; setSpeakAt(null);
  };
  useEffect(() => stopSpeech, [topicIdx]);
  useEffect(() => {
    if (!playing || reduced) return;
    const id = window.setInterval(() => {
      setStep((s) => { if (s >= prose.flow.length - 1) { setPlaying(false); return s; } return s + 1; });
    }, 2200);
    return () => window.clearInterval(id);
  }, [playing, reduced, prose.flow.length]);

  const segments = lessonSpeechSegments(lesson, prose, practice);
  const segment = (id: string): SpeechSegment => segments.find((x) => x.id === id) ?? { id, text: "" };
  // One speech path for every readable surface: tap any sentence to
  // hear it (and the rest of that surface) with sentence highlight,
  // pause/resume/stop/speed from the lesson controls above.
  const speakSegments = (segs: SpeechSegment[], fromSent = 0, syncFlow = false) => {
    stopSpeech();
    const gen = guardRef.current.next();
    claimRef.current = claimVoice("forest-lesson", () => cancelLessonSpeech(), { userInitiated: true });
    const flat: { id: string; sent: number; text: string }[] = [];
    segs.forEach((seg, si) => {
      sentences(expandSpoken(seg.text)).forEach((sent, i) => {
        if (si === 0 && i < fromSent) return;
        flat.push({ id: seg.id, sent: i, text: sent });
      });
    });
    const totalSentences = Math.max(1, flat.length);
    speechRef.current = speakLessonSentences(flat.map((f) => f.text), {
      rate: speed,
      onSentence: (i) => {
        if (!guardRef.current.isCurrent(gen)) return;
        const f = flat[i]!; setSpeakAt({ id: f.id, sent: f.sent });
        if (syncFlow) {
          // Workflow step follows narration progress across the lesson.
          setStep(Math.min(prose.flow.length - 1, Math.floor((i * prose.flow.length) / totalSentences)));
        }
      },
      onDone: () => { if (guardRef.current.isCurrent(gen)) stopSpeech(); },
      onUnavailable: () => { if (guardRef.current.isCurrent(gen)) setNote("No on-device US voice here — the words are right here to read along."); },
    });
  };
  const speak = (fromPara = 0, fromSent = 0) =>
    speakSegments(paragraphs.slice(fromPara).map((text, i) => ({ id: `para-${fromPara + i}`, text })), fromSent, true);
  const speakOne = (seg: SpeechSegment, fromSent = 0) => speakSegments([seg], fromSent);
  const speakable = (seg: SpeechSegment) => (
    <Speakable seg={seg} speakAt={speakAt} onSpeak={speakOne} />
  );

  const resetQuiz = (nextTier: LadderTier) => {
    setTier(nextTier); setQIdx(0); setPhase("main"); setPicked(null); setTyped(""); setScore({ right: 0, total: 0 });
  };
  const answer = (choice: string) => {
    if (!question || !part || picked) return;
    const right = part.kind === "number" ? numericAnswerMatches(choice, part.correct) : choice === part.correct;
    setPicked(choice);
    speakOne({
      id: `feedback-${question.id}-${phase}`,
      text: right ? `That's right. ${part.derivation}` : `Good try. Here is a kind hint. ${part.derivation}`,
    });
    if (phase === "main") {
      const nextScore = { right: score.right + (right ? 1 : 0), total: score.total + 1 };
      setScore(nextScore);
      let next = recordAnswer(progress, tier, right);
      if (nextScore.total >= questions.length) next = recordTierScore(next, tier, nextScore.right / questions.length);
      save(next);
    }
  };
  const advance = () => {
    if (phase === "main" && question?.answer.followUp && question.id !== CLINOMETER_ID) {
      setPhase("follow"); setPicked(null); setTyped(""); return;
    }
    setPhase("main"); setPicked(null); setTyped(""); setQIdx(qIdx + 1);
  };
  const scene = question ? clueSceneFor(question.id) : undefined;
  const finished = qIdx >= questions.length && questions.length > 0;

  return (
    <section className="forest-beta" aria-label="Forest walk lesson">
      <div aria-label="Forest topics" className="forest-topics">
        {FOREST_LESSONS.map((l, i) => (
          <button key={l.id} type="button" aria-current={i === topicIdx} disabled={!topicUnlocked(i)}
            onClick={() => { setTopicIdx(i); setStep(0); setPracticePicked(null); resetQuiz("beginner"); }}>
            {i + 1}. {l.title}{topicUnlocked(i) ? "" : " 🔒"}
          </button>
        ))}
      </div>
      {!topicUnlocked(topicIdx) && <p>Master the topic before this one to open this part of the walk. Pick an open topic above.</p>}
      <h2>🌲 {lesson.title}</h2>
      {FOREST_TOPIC_PLATES[lesson.id] && (
        <figure>
          <img src={FOREST_TOPIC_PLATES[lesson.id]!.src} alt={FOREST_TOPIC_PLATES[lesson.id]!.alt}
            width={800} height={450} loading="lazy" />
          <figcaption>{lesson.title}: Maya and Ranger Fern explore together.</figcaption>
        </figure>
      )}
      <p role="status">🎯 Next action: {progress.lessonDone ? progress.practiceDone ? "answer the trail questions" : "try the guided practice" : "listen or read the short sections, then tap I finished the lesson"}.</p>
      <p role="status">📍 Progress: topic {topicIdx + 1} of {FOREST_LESSONS.length} · lesson {progress.lessonDone ? "done ✅" : "not done"} · practice {progress.practiceDone ? "done ✅" : "not done"} · step {step + 1} of {prose.flow.length}</p>
      <h3>⚡ Quick take</h3>
      <p className="forest-headline">{speakable({ id: "headline", text: forestHeadline(lesson.id) })}</p>
      <h3>What this lesson covers</h3>
      <ol>{forestQuickTake(lesson.id).slice(0, 5).map((c, i) => <li key={c}>{speakable(segment(`checklist-${i}`))}</li>)}</ol>
      <h3>Key ideas — the short version teaches it all</h3>
      <ol>{prose.flow.map((f, i) => (
        <li key={f.title}><strong>{f.title}.</strong> {speakable(segment(`flow-${i}`))}{sectionPic(i, f.caption)}</li>
      ))}</ol>
      <p>Short version above — the trail questions can be answered from it. Want more? Open the full version below for the full story, demo and recap.</p>
      <div className="forest-narration">
        <button type="button" onClick={() => speak(0)}>🔊 Listen to this lesson</button>
        <button type="button" onClick={() => speechRef.current?.pause()}>Pause</button>
        <button type="button" onClick={() => speechRef.current?.resume()}>Resume</button>
        <button type="button" onClick={stopSpeech}>Stop</button>
        <label>Speed <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          <option value={0.75}>0.75×</option><option value={1}>1×</option><option value={1.25}>1.25×</option>
        </select></label>
        {note && <p role="status">{note}</p>}
      </div>
      {[paragraphs[0]!].map((p) => { const pi = 0; return (
        <p key={pi}>
          {sentences(p).map((sent, si) => (
            <span key={si} className={speakAt?.id === `para-${pi}` && speakAt.sent === si ? "forest-speaking" : undefined}>
              <button type="button" className="forest-sentence" aria-label={`Listen from: ${sent.slice(0, 60)}`}
                onClick={() => speak(pi, si)}>{sent}</button>{" "}
            </span>
          ))}
        </p>
      ); })}
      <button type="button" aria-expanded={fullOpen} aria-controls="forest-full-version"
        onClick={() => setFullOpen(!fullOpen)}>
        {fullOpen ? "Hide the full version" : "Read more — the full story, demo and recap"}
      </button>
      <div id="forest-full-version" hidden={!fullOpen}>
      {paragraphs.slice(1).map((p, i) => { const pi = i + 1; return (
        <div key={pi}>{sectionPic(pi + 3, ["The full story", "Try it yourself", "Recap"][i] ?? "Lesson picture")}
        <p>
          {sentences(p).map((sent, si) => (
            <span key={si} className={speakAt?.id === `para-${pi}` && speakAt.sent === si ? "forest-speaking" : undefined}>
              <button type="button" className="forest-sentence" aria-label={`Listen from: ${sent.slice(0, 60)}`}
                onClick={() => speak(pi, si)}>{sent}</button>{" "}
            </span>
          ))}
        </p></div>
      ); })}
      </div>
      {FOREST_LESSON_MEDIA[lesson.topicId] && (
        <div className="forest-recorded">
          <h3>🎧 Listen and read along — recorded voice</h3>
        <p>Listen and read along — the spoken word lights up. Pause, resume, change speed, or tap a word to jump there.</p>
        <NarrationReadAlong
          key={lesson.topicId}
          topicId={lesson.topicId}
          src={FOREST_LESSON_MEDIA[lesson.topicId]!.narrationSrc}
          blocks={FOREST_LESSON_MEDIA[lesson.topicId]!.transcript}
          onProgress={(fraction) => setStep(stepForNarrationFraction(fraction, prose.flow.length))}
        />
        </div>
      )}
      <h3>Words to know</h3>
      <ul>{lesson.vocabulary.slice(0, 5).map((v, i) => <li key={v.conceptId}>{speakable(segment(`vocab-${i}`))}</li>)}</ul>
      <div className="forest-flow" aria-label={`${lesson.title} animated flow`}>
        <h3>{prose.flow[step]!.title}</h3>
        <FlowScene topicId={lesson.topicId} step={step} total={prose.flow.length} reduced={reduced} />
        <p>Step {step + 1} of {prose.flow.length}: {speakable(segment(`flow-${step}`))}</p>
        <WorkflowSteps steps={prose.flow} step={step} reduced={reduced} onStep={setStep} cycle={lesson.topicId === "forest:succession"} diagram={FOREST_SHARED_WORKFLOWS[lesson.topicId]} />
        <div className="forest-controls">
          <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
          <button type="button" disabled={step >= prose.flow.length - 1} onClick={() => setStep(step + 1)}>Next</button>
          <button type="button" onClick={() => { if (step >= prose.flow.length - 1) setStep(0); setPlaying(true); }}>Play</button>
          <button type="button" onClick={() => setPlaying(false)}>Pause</button>
          <button type="button" onClick={() => { setStep(0); setPlaying(true); }}>Replay</button>
        </div>
        <MotionLoop topicId={lesson.topicId} reduced={reduced} />
      </div>
      <details><summary>Lesson film, script and storyboard</summary>
        {FOREST_LESSON_MEDIA[lesson.topicId] ? (<>
          {FOREST_LESSON_MEDIA[lesson.topicId]!.filmSrc ? (<>
            {FOREST_LESSON_MEDIA[lesson.topicId]!.pilotIncomplete
              ? <p>{FOREST_PILOT_PREVIEW_LABEL}</p>
              : <p>Watch Ranger Fern and Maya, with captions you can read along.</p>}
            <video controls preload="none" poster={FOREST_LESSON_MEDIA[lesson.topicId]!.keyframeSrc} src={FOREST_LESSON_MEDIA[lesson.topicId]!.filmSrc} width={640} height={360} aria-label="Watch the lesson film preview"
              onPlay={(e) => { const v = e.currentTarget; stopSpeech(); claimRef.current = claimVoice("forest-film", () => v.pause(), { userInitiated: true }); }}>
              <track kind="captions" src={FOREST_LESSON_MEDIA[lesson.topicId]!.captionsSrc} srcLang="en" label="English" default /></video>
            {FOREST_LESSON_MEDIA[lesson.topicId]!.cardLoopSrc && (
              <figure>
                <video className="forest-card-loop" src={FOREST_LESSON_MEDIA[lesson.topicId]!.cardLoopSrc}
                  poster={FOREST_LESSON_MEDIA[lesson.topicId]!.keyframeSrc} width={480} height={270}
                  muted loop playsInline autoPlay={!reduced && !loopPaused} preload="none"
                  ref={(v) => { if (v && (loopPaused || reduced)) v.pause(); }}
                  aria-label="Looping motion picture: Maya and Ranger Fern explore the forest layers" />
                <figcaption>Looping motion picture — Maya and Ranger Fern explore the forest layers.</figcaption>
                <button type="button" aria-pressed={loopPaused} onClick={() => setLoopPaused(!loopPaused)}>
                  {loopPaused ? "Play motion picture" : "Pause motion picture"}
                </button>
              </figure>
            )}
            <img src={FOREST_LESSON_MEDIA[lesson.topicId]!.keyframeSrc} alt="Maya and Ranger Fern look up through the forest layers toward a bird nest" width={640} height={360} loading="lazy" />
          </>) : (<>
            <p>The film for this topic is still being made. The recorded narration above is ready to listen and read along.</p>
          </>)}
        </>) : (
          <p>The film is not produced yet, so there is no player to fake. When it lands it will carry default captions, this transcript, chapters, pause-and-try moments and playback speeds.</p>
        )}
        <ol>{prose.filmScript.map((s) => <li key={s.chapter}><strong>{s.chapter}:</strong> {s.script}</li>)}</ol>
        <ol>{prose.storyboard.map((s) => <li key={s}>{s}</li>)}</ol>
      </details>
      <p>{speakable(segment("worked-example"))}</p>
      <p>{speakable(segment("try-with-hints"))}</p>
      {!progress.lessonDone && (
        <button type="button" onClick={() => save(completeLesson(progress, Date.now()))}>I finished the lesson</button>
      )}
      {progress.lessonDone && !progress.practiceDone && (
        <div className="forest-practice">
          <h3>Guided practice</h3><p>{speakable(segment("practice-prompt"))}</p>
          <div className="forest-controls">
            {practice.choices.map((c) => (
              <button key={c} type="button" aria-pressed={practicePicked === c} onClick={() => setPracticePicked(c)}>{c}</button>
            ))}
          </div>
          {practicePicked && practicePicked !== practice.correct && <p role="status">🌱 Kind hint: {speakable(segment("practice-hint"))}</p>}
          {practicePicked === practice.correct && (
            <><p role="status">✅ Practice complete.</p>
            <button type="button" onClick={() => save(completePractice(progress))}>Start the trail questions</button></>
          )}
        </div>
      )}
      {progress.lessonDone && progress.practiceDone && (
        <div className="forest-quiz">
          <div className="forest-controls" role="group" aria-label="Difficulty tiers">
            {TIER_ORDER.map((t) => (
              <button key={t} type="button" aria-pressed={tier === t} disabled={!tierUnlocked(progress, t)}
                onClick={() => resetQuiz(t)}>
                {t}{tierUnlocked(progress, t) ? "" : " 🔒"}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}>Back to the lesson</button>
          {question && part ? (
            <>
              {scene && <ForestFilm itemId={question.id} labelSetup={scene.labelSetup} labelSolved={scene.labelSolved}
                phase={picked ? "solved" : "setup"} reduced={reduced} />}
              <p>{phase === "follow" ? "Follow-up: " : ""}{speakable({ id: `question-${question.id}-${phase}`, text: part.prompt })}</p>
              {question.id === CLINOMETER_ID && phase === "main" ? (
                <ClinometerStage key={question.id} reduced={reduced}
                  onCorrect={() => answer(question.answer.correct)}
                  onWrong={(value) => answer(value)} />
              ) : part.kind === "number" ? (
                <form onSubmit={(e) => { e.preventDefault(); answer(typed); }}>
                  <label>Your number <input inputMode="decimal" autoComplete="off" value={typed}
                    disabled={!!picked} onChange={(e) => setTyped(e.target.value)} /></label>
                  <button type="submit" disabled={!!picked || typed.trim() === ""}>Check</button>
                </form>
              ) : (
                <div className="forest-controls">
                  {part.choices.map((c, ci) => (
                    <span key={c}>
                      <button type="button" disabled={!!picked} onClick={() => answer(c)}>{c}</button>
                      <button type="button" aria-label={`Listen to choice: ${c}`}
                        onClick={() => speakOne({ id: `choice-${ci}`, text: c })}>🔊</button>
                    </span>
                  ))}
                </div>
              )}
              {picked && <p role="status">{(part.kind === "number" ? numericAnswerMatches(picked, part.correct) : picked === part.correct) ? "✅ " : "🌱 Kind hint: "}{speakable({ id: `derivation-${question.id}-${phase}`, text: part.derivation })}</p>}
              {picked && <button type="button" onClick={advance}>
                {phase === "main" && question.answer.followUp && question.id !== CLINOMETER_ID ? "Follow-up question" : qIdx < questions.length - 1 ? "Next question" : "See trail score"}
              </button>}
            </>
          ) : finished ? (
            <>
              <p>{speakable({ id: "tier-end", text: endOfTierMessage(tier, score.right, questions.length) })}</p>
              <button type="button" onClick={() => resetQuiz(tier)}>Try this tier again</button>
            </>
          ) : <p>No questions at this tier yet.</p>}
        </div>
      )}
    </section>
  );
}
