const $ = (id) => document.getElementById(id),
  lab = $("main").dataset.lab;
const buttons = [...document.querySelectorAll("[data-action]")];
let audio,
  voices = [],
  timers = [],
  degree = 0,
  accents = [true, false, true, false, true, false, true, false],
  selected = [0, 4, 7];
const hz = (n) => 440 * 2 ** ((n - 9) / 12);
const names = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
const name = (n) => names[(n + 12) % 12] + (4 + Math.floor(n / 12));
function stop() {
  for (const voice of voices) voice.stop();
  voices = [];
  timers.forEach(clearTimeout);
  timers = [];
  document
    .querySelectorAll(".playing")
    .forEach((el) => el.classList.remove("playing"));
}
function play(notes, spacing = 0, duration = 0.72) {
  stop();
  if (!window.AudioContext) {
    $("note").textContent =
      "Audio is unavailable here. Follow the highlighted notes instead.";
    return;
  }
  audio ??= new AudioContext();
  audio.resume();
  notes.forEach((n, i) => {
    let delay = i * spacing;
    const beat = lab === "rhythm";
    if (beat && i % 2 && !accents[i]) return;
    const start = audio.currentTime + 0.025 + delay;
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.frequency.value = beat ? (accents[i] ? 1150 : 550) : hz(n);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(
      beat ? (accents[i] ? 0.12 : 0.045) : 0.09,
      start + 0.009,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + duration + 0.01);
    voices.push(osc);
    const el = document.querySelector('[data-key="' + n + '"]');
    if (el) {
      timers.push(setTimeout(() => el.classList.add("playing"), delay * 1000));
      timers.push(
        setTimeout(
          () => el.classList.remove("playing"),
          (delay + Math.min(duration, spacing || duration)) * 1000,
        ),
      );
    }
  });
}
function keyboard(notes, end = 12) {
  const black = (i) => [1, 3, 6, 8, 10].includes(i % 12);
  const count = Array.from({ length: end + 1 }, (_, i) => i).filter(
    (i) => !black(i),
  ).length;
  let white = 0,
    html = '<div class="piano">';
  for (let i = 0; i <= end; i++) {
    const dark = black(i);
    html += `<button class="key ${dark ? "black" : ""} ${notes.includes(i) ? "chosen" : ""}" style="left:${(100 * (white - (dark ? 0.31 : 0))) / count}%;width:${(100 * (dark ? 0.62 : 1)) / count}%" data-key="${i}" aria-label="Play ${name(i)}">${dark ? "" : names[i % 12]}</button>`;
    if (!dark) white++;
  }
  return html + "</div>";
}
function render() {
  const i = $("choice")?.selectedIndex || 0;
  let message = "",
    html = "",
    labels;
  if (lab === "index") {
    $("step").textContent = "C4 – C5";
    message =
      selected.length === 3
        ? "C " +
          (selected[1] === 4 ? "major" : "minor") +
          " · " +
          selected.map(name).join(" + ") +
          ". Listen for the middle voice."
        : "Press a key to hear its pitch.";
  } else if (lab === "pitch") {
    const offset = +$("offset").value;
    $("offset").previousElementSibling.value = offset;
    selected = [9, 9 + offset];
    html =
      '<svg viewBox="0 0 400 160" role="img" aria-label="Two waveforms over ten milliseconds">' +
      selected
        .map(
          (n, j) =>
            '<path fill="none" stroke="' +
            (j ? "var(--coral)" : "var(--blue)") +
            '" stroke-width="2" d="' +
            Array.from(
              { length: 401 },
              (_, x) =>
                (x ? "L" : "M") +
                x +
                " " +
                (40 +
                  j * 80 -
                  28 * Math.sin((2 * Math.PI * hz(n) * x) / 40000)),
            ).join("") +
            '"/>',
        )
        .join("") +
      "</svg>";
    message =
      "Top: A4 at 440 Hz. Bottom: " +
      name(selected[1]) +
      " at " +
      hz(selected[1]).toFixed(2) +
      " Hz. Both span 10 milliseconds.";
  } else if (lab === "intervals") {
    selected = [0, [1, 2, 3, 4, 5, 7, 12][i]];
    labels = ["C4", ["D♭4", "D4", "E♭4", "E4", "F4", "G4", "C5"][i]];
    message =
      selected[1] +
      " semitone(s) above C. Play the notes in order, then together.";
  } else if (lab === "scales") {
    selected = (
      i ? [0, 2, 3, 5, 7, 8, 10, 12] : [0, 2, 4, 5, 7, 9, 11, 12]
    ).slice(0, degree + 1);
    message =
      degree === 0
        ? "Start on C. Advance to hear the next note."
        : (selected.at(-1) - selected.at(-2) === 1
            ? "Half step"
            : "Whole step") +
          " to " +
          name(selected.at(-1)) +
          ".";
    buttons[0].textContent = degree === 7 ? "Back to C" : "Next note";
  } else if (lab === "chords") {
    selected = [
      [0, 4, 7],
      [0, 3, 7],
      [0, 3, 6],
      [0, 4, 8],
    ][i];
    if (i === 2) labels = ["C4", "E♭4", "G♭4"];
    message = "Semitones above C: " + selected.join(" · ") + ".";
  } else if (lab === "inversions") {
    selected = [
      [0, 4, 7],
      [4, 7, 12],
      [7, 12, 16],
    ][i];
    message = "Bass: " + name(selected[0]) + ". The root stays C.";
  } else {
    $("tempo").previousElementSibling.value = $("tempo").value;
    html =
      '<div class="beats">' +
      accents
        .map(
          (v, j) =>
            `<button data-key="${j}" aria-pressed="${v}" aria-label="Accent subdivision ${j + 1}">${j % 2 ? "&" : j / 2 + 1}</button>`,
        )
        .join("") +
      "</div>";
    message =
      "One bar lasts " +
      (240 / +$("tempo").value).toFixed(2) +
      " seconds. Filled squares are accented.";
  }
  if (!html) html = keyboard(selected, lab === "inversions" ? 16 : 12);
  $("map").innerHTML =
    html +
    (lab === "rhythm"
      ? ""
      : '<div class="strip">' +
        ((labels || selected.map(name)).join(" · ") || "Choose a note") +
        "</div>");
  $("note").textContent = message;
}
$("map").onclick = (e) => {
  const key = e.target.closest("[data-key]");
  if (!key) return;
  const n = +key.dataset.key;
  if (lab === "rhythm") {
    accents[n] = !accents[n];
    key.setAttribute("aria-pressed", String(accents[n]));
    return;
  }
  play([n]);
  $("note").textContent = name(n) + " · " + hz(n).toFixed(2) + " Hz";
};
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (lab === "rhythm" && i === 2) {
        stop();
        accents = Array(8).fill(false);
        render();
        return;
      }
      if (i === buttons.length - 1) {
        stop();
        degree = 0;
        selected = [];
        accents = [true, false, true, false, true, false, true, false];
        if ($("tempo")) $("tempo").value = 96;
        if (lab !== "index" && lab !== "rhythm") {
          if ($("choice")) $("choice").selectedIndex = 0;
          if ($("offset")) $("offset").value = 7;
        }
        render();
        return;
      }
      if (lab === "index") {
        selected = i ? [0, 3, 7] : [0, 4, 7];
        render();
        play(selected);
      } else if (lab === "pitch") play([selected[i]]);
      else if (lab === "scales") {
        degree = i ? 7 : (degree + 1) % 8;
        render();
        play(i ? selected : [selected.at(-1)], 0.4, 0.45);
      } else if (lab === "rhythm") {
        if (i) {
          stop();
          accents = accents.map((_, j) => j % 2 === 1);
          render();
        } else play([0, 1, 2, 3, 4, 5, 6, 7], 30 / +$("tempo").value, 0.09);
      } else
        play(selected, (lab === "intervals" ? i === 0 : i === 1) ? 0.52 : 0);
    }),
);
document.querySelectorAll("input,select").forEach(
  (el) =>
    (el.oninput = () => {
      stop();
      degree = 0;
      render();
    }),
);
window.addEventListener("pagehide", stop);
render();
