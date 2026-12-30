import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type RefObject } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import type { createRace } from "./engine";
import type { Telemetry } from "./lap";
import "./race.css";

const keyMap: Record<string, string> = {
  ArrowUp: "gas",
  KeyW: "gas",
  ArrowDown: "brake",
  KeyS: "brake",
  ArrowRight: "right",
  KeyD: "right",
  ArrowLeft: "left",
  KeyA: "left",
};
const format = (time: number) =>
  Math.floor(time / 60) + ":" + (time % 60).toFixed(2).padStart(5, "0");
type Engine = Awaited<ReturnType<typeof createRace>>;

export default function RaceView({
  path,
  names,
}: {
  path: RefObject<SVGPathElement>;
  names: string[];
}) {
  const engine = useRef<Engine>();

  const job = useRef<AbortController>();
  const dialog = useRef<HTMLDialogElement>(null),
    screen = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle",
  );
  const [stats, report] = useState<Telemetry>();
  const running = status === "ready";
  function release() {
    job.current?.abort();
    engine.current?.dispose();
    engine.current = undefined;
  }
  useEffect(() => release, []);
  useEffect(() => {
    if (!running) return;
    const api = engine.current!;
    function input(e: KeyboardEvent) {
      if (keyMap[e.code]) {
        e.preventDefault();
        if (e.type === "keydown") api.keys.add(keyMap[e.code]);
        else api.keys.delete(keyMap[e.code]);
      } else if (e.type === "keydown" && !e.repeat) {
        if (e.code === "KeyP") api.pause();
        if (e.code === "KeyR") api.reset();
      }
    }
    const blur = () => api.keys.clear();
    window.addEventListener("keydown", input);
    window.addEventListener("keyup", input);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", input);
      window.removeEventListener("keyup", input);
      window.removeEventListener("blur", blur);
    };
  }, [running]);
  async function start() {
    if (dialog.current?.open) return;
    dialog.current!.showModal();
    setStatus("loading");
    const controller = new AbortController();
    job.current = controller;
    const { signal } = controller;
    try {
      const { createRace } = await import("./engine");
      if (signal.aborted) return;
      const api = await createRace(path.current!, names, report, signal);
      if (signal.aborted) {
        api.dispose();
        return;
      }
      engine.current = api;
      api.mount(screen.current!);
      api.reset();
      setStatus("ready");
    } catch (error) {
      if (signal.aborted) return;
      release();
      console.error("Circuit unavailable", error);
      setStatus("error");
    }
  }
  function close() {
    release();
    dialog.current?.close();
    report(undefined);
    setStatus("idle");
  }
  const phase = stats?.phase;
  const progress = stats?.progress ?? 0;
  const checkpoint = Math.floor(progress * names.length + 1e-6) % names.length;
  const marker = path.current?.getPointAtLength(
    progress * path.current.getTotalLength(),
  );
  return (
    <>
      <button className="play-race" onClick={start} aria-haspopup="dialog">
        <Play size={16} fill="currentColor" /> Play race
      </button>
      {createPortal(
        <dialog
          aria-label="Tech circuit time trial"
          className="race-dialog"
          ref={dialog}
          data-lenis-prevent
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
        >
          <div className="race-screen" ref={screen} />
          {(status === "loading" || status === "error") && (
            <div className="lap-result">
              <strong role="status">
                {status === "loading"
                  ? "Loading circuit…"
                  : "3D circuit unavailable"}
              </strong>
              <button onClick={close}>
                {status === "loading" ? "Cancel" : "Back to tech stack"}
              </button>
            </div>
          )}
          {stats && running && (
            <>
              <header>
                <div>
                  <small>TIME TRIAL · LAP 1/1</small>
                  <strong>{format(stats.time)}</strong>
                </div>
                <div>
                  <small>BEST</small>
                  <strong>{stats.best ? format(stats.best) : "–:––.––"}</strong>
                </div>
                <button
                  disabled={phase !== "racing" && phase !== "paused"}
                  aria-label={phase === "paused" ? "Resume" : "Pause"}
                  onClick={() => engine.current?.pause()}
                >
                  {phase === "paused" ? <Play /> : <Pause />}
                </button>
                <button
                  aria-label="Restart lap"
                  onClick={() => engine.current?.reset()}
                >
                  <RotateCcw />
                </button>
                <button aria-label="Exit race" onClick={close}>
                  <X />
                </button>
              </header>
              <div className="lap-meter">
                <span style={{ width: progress * 100 + "%" }} />
              </div>
              <div className="race-map">
                <svg viewBox="0 0 1000 560">
                  <path
                    d={path.current?.getAttribute("d")}
                    stroke="#fff9"
                    fill="none"
                    strokeWidth="22"
                  />
                  {marker && (
                    <circle
                      cx={marker.x}
                      cy={marker.y}
                      r="43"
                      fill="#64ff55"
                      stroke="#0a211a"
                      strokeWidth="10"
                    />
                  )}
                </svg>
                {String(checkpoint + 1).padStart(2, "0")} / {names[checkpoint]}
              </div>
              {phase === "grid" && (
                <div className="countdown">
                  <b>{stats.count}</b>
                  <span>Hold gas to launch</span>
                </div>
              )}
              {phase === "racing" && (
                <div className="race-advice">
                  {stats.warning ||
                    (Math.abs(stats.turn) > 0.008
                      ? stats.turn > 0
                        ? "← Left"
                        : "Right →"
                      : "")}
                </div>
              )}
              {(phase === "paused" || phase === "finish") && (
                <div className="lap-result">
                  <small>
                    {phase === "paused" ? "TIME TRIAL" : "CHEQUERED FLAG"}
                  </small>
                  <strong>
                    {phase === "paused" ? "Paused" : format(stats.time)}
                  </strong>
                  <span>
                    {phase === "finish" && stats.best === stats.time
                      ? "Personal best · "
                      : ""}
                    {stats.penalty}s in penalties
                  </span>
                  <button
                    onClick={() =>
                      phase === "paused"
                        ? engine.current?.pause()
                        : engine.current?.reset()
                    }
                  >
                    {phase === "paused" ? "Resume" : "Race again"}
                  </button>
                  <button onClick={close}>Back to tech stack</button>
                  <a href="/race/credits.txt" target="_blank" rel="noreferrer">
                    Model and lighting credits ↗
                  </a>
                </div>
              )}
              <div className="race-speed">
                <b>{stats.speed}</b> KM/H
              </div>
              <footer>
                {["left", "right", "brake", "gas"].map((key, i) => (
                  <button
                    key={key}
                    aria-label={key}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      engine.current?.keys.add(key);
                    }}
                    onLostPointerCapture={() =>
                      engine.current?.keys.delete(key)
                    }
                    onPointerUp={() => engine.current?.keys.delete(key)}
                    onPointerCancel={() => engine.current?.keys.delete(key)}
                  >
                    {
                      [
                        <ChevronLeft key="l" />,
                        <ChevronRight key="r" />,
                        "Brake",
                        "Gas",
                      ][i]
                    }
                  </button>
                ))}
                <span>
                  WASD or arrows to drive · P pause · R restart · Esc exit
                </span>
              </footer>
            </>
          )}
        </dialog>,
        document.body,
      )}
    </>
  );
}
