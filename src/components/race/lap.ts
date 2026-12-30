import { CatmullRomCurve3, Vector3, MathUtils } from "three";

export function makeCircuit(path: SVGPathElement) {
  const size = path.getTotalLength();
  const curve = new CatmullRomCurve3(
    Array.from({ length: 190 }, (_, i) => {
      const p = path.getPointAtLength((size * i) / 190);
      return new Vector3((p.x - 500) * 0.62, 0, (p.y - 280) * 0.62);
    }),
    true,
  );
  curve.arcLengthDivisions = 3000;
  const length = curve.getLength();
  const n = 4096;
  const samples = curve.getSpacedPoints(n);
  const wrap = (i: number) => ((i % n) + n) % n;
  function point(s: number) {
    const f = (s / length) * n,
      i = Math.floor(f);
    return samples[wrap(i)].clone().lerp(samples[wrap(i + 1)], f - i);
  }
  function tangent(s: number) {
    return point(s + 1)
      .sub(point(s - 1))
      .normalize();
  }
  function yaw(s: number) {
    const t = tangent(s);
    return Math.atan2(t.x, t.z);
  }
  function at(s: number, side = 0, height = 0) {
    const pos = point(s),
      dir = tangent(s);
    pos.x -= dir.z * side;
    pos.z += dir.x * side;
    pos.y = height;
    return pos;
  }
  function bend(s: number) {
    const angle = yaw(s + 4) - yaw(s - 4);
    return Math.atan2(Math.sin(angle), Math.cos(angle)) / 8;
  }
  return { length, at, yaw, bend };
}
export type Circuit = ReturnType<typeof makeCircuit>;
export type Phase = "grid" | "racing" | "paused" | "finish";
export type Telemetry = {
  phase: Phase;
  speed: number;
  time: number;
  best: number;
  progress: number;
  offset: number;
  penalty: number;
  count: number;
  warning: string;
  turn: number;
};
export class Lap {
  phase: Phase = "grid";
  keys = new Set<string>();
  distance = 0;
  side = 0;
  speed = 0;
  heading = 0;
  steering = 0;
  elapsed = 0;
  penalty = 0;
  countdown = 3;
  impact = 0;
  best = 0;
  constructor(readonly track: Circuit) {
    try {
      this.best = Number(localStorage.getItem("arnv.amr23.best.v1")) || 0;
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  }
  reset(phase: Phase) {
    this.distance =
      this.side =
      this.speed =
      this.heading =
      this.steering =
      this.elapsed =
      this.penalty =
      this.impact =
        0;
    this.keys.clear();
    this.countdown = 3;
    this.phase = phase;
  }
  tick(dt: number) {
    if (this.phase === "grid") {
      this.countdown -= dt;
      if (this.countdown <= 0) this.phase = "racing";
      return;
    }
    if (this.phase !== "racing") return;
    this.elapsed += dt;
    this.impact = Math.max(0, this.impact - dt);
    const off = Math.abs(this.side) > 6.6;
    const throttle = +this.keys.has("gas"),
      brake = +this.keys.has("brake");
    const turn = +this.keys.has("right") - +this.keys.has("left");
    // Fixed-step steering model in centreline coordinates, with drag, tyre grip
    // and a small steering assist. Full throttle still runs wide on hairpins.
    this.speed = MathUtils.clamp(
      this.speed +
        dt *
          (15 * throttle -
            30 * brake -
            1.3 -
            0.00235 * this.speed ** 2 -
            (off ? 13 : 0)),
      0,
      78,
    );
    const v = this.speed,
      curve = this.track.bend(this.distance);
    this.steering = MathUtils.damp(this.steering, turn, turn ? 6.8 : 10, dt);
    const limit = (off ? 11 : 21 + 0.003 * v * v) / Math.max(v, 1);
    const recovery = off && !turn ? this.side * 0.082 : 0;
    const desired =
      curve * v * 0.8 -
      this.heading * 3.05 -
      (this.steering * Math.min(v * 0.075, 1.35)) / (1 + v * 0.004) +
      recovery;
    const rotation = MathUtils.clamp(desired, -limit, limit);
    const step =
      (v * dt * Math.cos(this.heading)) / Math.max(0.6, 1 + curve * this.side);
    this.heading = MathUtils.clamp(
      this.heading + rotation * dt - step * curve,
      -0.9,
      0.9,
    );
    this.side -= v * dt * Math.sin(this.heading);
    this.distance += step;
    if (Math.abs(this.side) > 8.65) {
      this.side = Math.sign(this.side) * 8.65;
      // Resolve barrier contact over several physics ticks to avoid snapping yaw.
      this.heading = MathUtils.damp(
        this.heading,
        Math.sign(this.side) * 0.14,
        22,
        dt,
      );
      if (!this.impact) {
        this.speed *= 0.54;
        this.penalty += 2;
        this.impact = 1;
      }
    }
    if (this.distance >= this.track.length) {
      this.distance = this.track.length;
      this.phase = "finish";
      this.keys.clear();
      const time = this.elapsed + this.penalty;
      if (!this.best || time < this.best) {
        this.best = time;
        try {
          localStorage.setItem("arnv.amr23.best.v1", String(time));
        } catch {
          /* Storage may be unavailable in private browsing. */
        }
      }
    }
  }
  snapshot(): Telemetry {
    return {
      phase: this.phase,
      speed: Math.round(this.speed * 3.6),
      time: this.elapsed + this.penalty,
      best: this.best,
      progress: this.distance / this.track.length,
      offset: this.side,
      penalty: this.penalty,
      count: Math.ceil(this.countdown),
      warning: this.impact
        ? "Barrier  +2s"
        : Math.abs(this.side) > 6.6
          ? "Off track"
          : "",
      turn: this.track.bend(this.distance + Math.max(20, this.speed * 0.95)),
    };
  }
}
