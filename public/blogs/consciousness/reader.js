"use strict";
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const html = document.documentElement,
  scenes = all(".scene"),
  chapter = +document.body.dataset.chapter;
const safe = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const get = (k, f) => {
  try {
    return JSON.parse(localStorage.getItem("journey:" + k)) ?? f;
  } catch {
    return f;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem("journey:" + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
const media = matchMedia("(prefers-reduced-motion: reduce)");
const prefers = get("settings", {
  still: media.matches,
  plain: false,
  size: 100,
});
const motion = () => !prefers.still && !prefers.plain;
let toastTimer;
function say(s) {
  $("#toast").textContent = s;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 2200);
}
function setPrefs() {
  html.classList.toggle("plain", prefers.plain);
  html.classList.toggle("still", !motion());
  html.style.setProperty("--reader", prefers.size / 100);
  $("#size").textContent = prefers.size + "%";
  $("#simple").checked = prefers.plain;
  $("#still").checked = prefers.still;
}
setPrefs();
$("#simple").onchange = (e) => {
  prefers.plain = e.target.checked;
  setPrefs();
  save("settings", prefers);
};
$("#still").onchange = (e) => {
  prefers.still = e.target.checked;
  setPrefs();
  save("settings", prefers);
  draw(current, true);
  all(".inline-plate").forEach((d) => d.previousElementSibling.click());
};
all("[data-size]").forEach(
  (b) =>
    (b.onclick = () => {
      prefers.size = Math.max(
        90,
        Math.min(150, prefers.size + 10 * Number(b.dataset.size)),
      );
      setPrefs();
      save("settings", prefers);
    }),
);
const page = location.pathname.split("/").pop() || "index.html";
const link = (n) => page + "#s" + n;
const storeEntry = (n) => ({
  n: +n,
  title: $("#s" + n + " h3").textContent,
  url: link(n),
});
const saved = get("marks", []).filter((x) => /^[a-z]+\.html#s\d+$/.test(x.url));
const last = get("last", null);
if ($("#resume") && last && /^[a-z]+\.html#s\d+$/.test(last.url)) {
  $("#resume").href = last.url;
  $("#resume").textContent = "Resume · " + last.title + " →";
  $("#resume").hidden = false;
}
function markState() {
  all("[data-save]").forEach((el) => {
    const on = saved.some((s) => s.n === +el.dataset.save);
    el.setAttribute("aria-pressed", on);
    el.title = on ? "Remove bookmark" : "Bookmark passage";
  });
  $("#marks").innerHTML = saved.length
    ? saved
        .map(
          (x) =>
            `<a class="result" href="${x.url}"><small>Passage ${+x.n}</small><strong>${safe(x.title)}</strong></a>`,
        )
        .join("")
    : "Select the bookmark beside a passage to save it here.";
}
markState();
all("[data-save]").forEach(
  (b) =>
    (b.onclick = () => {
      const n = +b.dataset.save,
        i = saved.findIndex((s) => s.n === n);
      if (i >= 0) saved.splice(i, 1);
      else saved.push(storeEntry(n));
      say(
        save("marks", saved)
          ? i >= 0
            ? "Bookmark removed"
            : "Passage bookmarked"
          : "Saved for this visit only",
      );
      markState();
    }),
);
all("[data-copy]").forEach(
  (b) =>
    (b.onclick = async () => {
      const url = new URL(link(b.dataset.copy), location.href).href;
      try {
        await navigator.clipboard.writeText(url);
        say("Link copied");
      } catch {
        prompt("Copy passage link", url);
      }
    }),
);
function openPanel(name) {
  const d = document.getElementById(name);
  if (!d.open) d.showModal();
  if (name === "search") {
    $("#query").focus();
    runSearch();
  }
}
all("[data-open]").forEach(
  (b) =>
    (b.onclick = (e) => {
      e.preventDefault();
      openPanel(b.dataset.open);
    }),
);
all("dialog").forEach((d) => {
  d.querySelector("[data-close]").onclick = () => d.close();
  d.addEventListener("click", (e) => {
    if (e.target.closest("a")) d.close();
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  });
});
all("[data-tab]").forEach(
  (b) =>
    (b.onclick = () =>
      all("[data-tab]").forEach((t) => {
        t.setAttribute("aria-pressed", t === b);
        document.getElementById(t.dataset.tab).hidden = t !== b;
      })),
);
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘]/g, "'")
    .replace(/[\u200c\u200d]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const exact = (s) =>
  s.toLowerCase().normalize("NFC").replace(/\s+/g, " ").trim();
const query = $("#query"),
  results = $("#results"),
  found = $("#found");
const groupType = (t) =>
  ({ Glossary: 10, Story: 8, Reading: 6, Context: 4, "Original words": 1 })[t];
const caution = (n) =>
  [45, 46, 61].includes(n)
    ? "<small>Original social labels are not a measure of awareness.</small>"
    : "";
let searchData,
  sequence = 0;
async function runSearch() {
  const id = ++sequence,
    raw = query.value.trim(),
    strict = $("#exact").checked,
    only = $("#original").checked;
  const fold = strict ? exact : norm,
    q = fold(raw);
  results.scrollTop = 0;
  if (!q) {
    found.textContent = "Explore an idea or enter a slide number";
    results.innerHTML = [
      "Who am I",
      "तुरीय",
      "Buddhi",
      "Dnyaneshwari",
      "Chariot",
      "Puruṣa",
      "Memory",
      "Slide 46",
    ]
      .map((s) => `<button data-query="${s}">${s}</button>`)
      .join("");
    return;
  }
  found.textContent = "Searching…";
  try {
    searchData ??= fetch("search.json").then((r) => r.json());
    const data = await searchData;
    if (id !== sequence) return;
    const hits = [],
      num = q.match(/^(?:slide\s*)?0*(\d{1,2})$/i);
    for (const rec of data) {
      if (only && rec.type !== "Original words") continue;
      const body = fold(rec.body),
        alias = fold(rec.alias);
      const index = body.indexOf(q);
      const byNum = num && Number(num[1]) === rec.n;
      const tokens = q.split(" ");
      if (
        index === -1 &&
        !byNum &&
        (strict || !tokens.every((t) => (body + " " + alias).includes(t)))
      )
        continue;
      let score =
        groupType(rec.type) +
        (body === q ? 40 : 0) +
        (index === 0 ? 15 : index >= 0 ? 5 : 0) +
        (num && byNum ? 50 : 0);
      if (rec.type === "Glossary" && !strict && alias.split(" ").includes(q))
        score += 25;
      const key = rec.type === "Original words" ? body : rec.id;
      hits.push({ ...rec, key, index, score });
    }
    hits.sort((a, b) => b.score - a.score || a.n - b.n);
    const groups = new Map();
    for (const r of hits) {
      if (!groups.has(r.key)) groups.set(r.key, []);
      groups.get(r.key).push(r);
    }
    found.textContent = hits.length
      ? `${hits.length} matches in ${new Set(hits.map((x) => x.n)).size} passages`
      : "No matches. Try a shorter term or the glossary.";
    results.innerHTML = "";
    if (!hits.length) {
      results.innerHTML = '<button id="browse">Browse the glossary</button>';
      $("#browse").onclick = () => {
        $("#search").close();
        openPanel("chapters");
        $("[data-tab=dictionary]").click();
      };
      return;
    }
    const render = (r) => {
      const first = Math.max(0, r.index - 55);
      const a = document.createElement("a");
      a.href = r.url;
      a.className = "result";
      a.innerHTML = `<small>${r.type} · Slide ${r.n}</small><strong>${safe(r.title)}</strong>${r.type === "Original words" ? caution(r.n) : ""}<span>${first ? "…" : ""}${safe(r.body.slice(first, first + 175))}${r.body.length > first + 175 ? "…" : ""}</span>`;
      paint(a.querySelector("span"), q, fold);
      a.onclick = () => {
        try {
          sessionStorage.setItem(
            "journey:hit",
            JSON.stringify([r.id, q, strict]),
          );
          history.replaceState(
            {
              ...history.state,
              search: [raw, strict, only, results.scrollTop],
            },
            "",
          );
        } catch {}
        if (location.hash === "#" + r.id && page === r.url.split("#")[0])
          setTimeout(reveal, 30);
      };
      return a;
    };
    const list = Array.from(groups.values());
    function more() {
      for (const [r, ...rest] of list.splice(0, 35)) {
        results.append(render(r));
        if (rest.length) {
          const d = document.createElement("details");
          d.innerHTML = `<summary>${rest.length} more occurrences</summary>`;
          d.ontoggle = () => {
            if (d.open && !d.querySelector("a"))
              rest.forEach((x) => d.append(render(x)));
          };
          results.append(d);
        }
      }
      if (list.length) {
        const b = document.createElement("button");
        b.textContent = "More results";
        b.onclick = () => {
          b.remove();
          more();
        };
        results.append(b);
      }
    }
    more();
  } catch (e) {
    searchData = null;
    found.textContent =
      "The index could not load. Try again or browse Chapters.";
  }
}
function paint(container, q, fold) {
  if (!container || !q) return;
  const iter = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = iter.nextNode())) {
    if (node.parentElement.closest("[hidden]")) continue;
    const text = node.data,
      idx = fold(text).indexOf(q);
    if (idx < 0) continue;
    let start = idx + text.length - text.trimStart().length;
    while (start > 0 && (/\p{M}/u.test(text[start]) || text[start - 1] === "्"))
      start--;
    let end = Math.min(text.length, start + q.length);
    while (
      end < text.length &&
      (/\p{M}/u.test(text[end]) || text[end - 1] === "्")
    )
      end++;
    if (start >= end) continue;
    const r = document.createRange();
    r.setStart(node, start);
    r.setEnd(node, end);
    r.surroundContents(document.createElement("mark"));
    return;
  }
}
results.addEventListener("click", (e) => {
  if (e.target.dataset.query) {
    query.value = e.target.dataset.query;
    runSearch();
  }
});
query.oninput = runSearch;
$("#exact").onchange = runSearch;
$("#original").onchange = runSearch;
query.onkeydown = (e) => {
  if (["ArrowDown", "Enter"].includes(e.key)) {
    e.preventDefault();
    results.querySelector("a,button")?.focus();
  }
};
function reveal() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target || !target.closest(".scene")) return;
  all(".entry-hit").forEach((el) => el.classList.remove("entry-hit"));
  all("main mark").forEach((mark) => mark.replaceWith(mark.textContent));
  const art = target.closest(".scene");
  if (
    innerWidth <= 850 &&
    target !== art &&
    !prefers.plain &&
    !art.querySelector(".inline-plate")
  )
    art.querySelector(".diagram-toggle").click();
  if (
    target.classList.contains("fragment") &&
    !target.querySelector("button")
  ) {
    const cue = document.createElement("button");
    cue.className = "cue-link";
    cue.textContent = "See on slide " + art.dataset.n + " ↗";
    cue.onclick = () =>
      openSlides(art.dataset.n, Number(target.id.split("-").pop()));
    target.append(cue);
  }
  for (let n = target; n; n = n.parentElement)
    if (n.tagName === "DETAILS") n.open = true;
  try {
    const hit = JSON.parse(sessionStorage.getItem("journey:hit"));
    if (hit && hit[0] === target.id) {
      target
        .querySelectorAll("details.ai,.example details")
        .forEach((el) => (el.open = true));
      const panel = Array.from(target.querySelectorAll("[data-panel]")).find(
        (el) => (hit[2] ? exact : norm)(el.textContent).includes(hit[1]),
      );
      if (panel) pick(panel.closest("[data-explore]"), +panel.dataset.panel);
      paint(target, hit[1], hit[2] ? exact : norm);
      if (!target.querySelector("mark")) target.classList.add("entry-hit");
      sessionStorage.removeItem("journey:hit");
    }
  } catch {}
  art.focus({ preventScroll: true });
  const match = target.querySelector("mark") || target;
  if (match.closest(".gridtable"))
    match.scrollIntoView({
      behavior: "instant",
      block: "center",
      inline: "center",
    });
  else
    match.scrollIntoView({
      behavior: "instant",
      block:
        target === art && !target.querySelector("mark") ? "start" : "center",
    });
  draw(+art.dataset.n);
}
function restoreSearch() {
  const state = history.state?.search;
  if (state) {
    query.value = state[0];
    $("#exact").checked = state[1];
    $("#original").checked = state[2];
    openPanel("search");
    runSearch().then(() => {
      results.scrollTop = state[3];
    });
    history.replaceState(null, "");
  }
}
window.addEventListener("hashchange", reveal);
window.addEventListener("pageshow", restoreSearch);
window.addEventListener("popstate", () => setTimeout(restoreSearch, 0));
const label = (x, y, t, c = "") =>
  `<text text-anchor="middle" x="${x}" y="${y}" class="${c}">${t}</text>`;
const path = (d, color = "#4c6844", width = 1.5, more = "") =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${more}/>`;
const dot = (x, y, r, color = "#a9542a") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const loop =
  "M 0 0 C -60 -85 -139 -101 -155 -34 C -177 64 -82 99 0 0 C 82 -99 177 -64 155 34 C 139 101 60 85 0 0 Z";
const clay = "#a9542a",
  green = "#4c6844";
const figs = [
  ["कोऽहम्", "अनन्त", "काल", "A thread", "प्रकृति"],
  ["पुरुष", "शरीर", "साक्षी", "Life", "अहम्", "Action"],
  ["बुद्धि", "विवेक", "न्याय", "अहंकार"],
  ["Self", "Society", "Cosmos", "Identity", "ब्रह्मन्", "अहं ब्रह्मास्मि", "Within"],
  [
    "Individual",
    "मनस्",
    "Sensing",
    "Acting",
    "Discipline",
    "Organs",
    "दोष",
    "आसन",
  ],
  [
    "Inheritance",
    "तन्मात्र",
    "Creation",
    "पदार्थ",
    "Perception",
    "संस्कार",
    "गुण",
    "Movement",
    "प्राण",
    "सांख्य",
  ],
  [
    "प्रत्याहार",
    "ध्यान",
    "समाधि",
    "तत्त्वमसि",
    "चित्त",
    "Stillness",
    "चैतन्य",
    "योग",
    "Dissolution",
    "चक्र",
    "Seven centres",
    "Unity",
  ],
  ["Scale", "A", "U · M", "ॐ", "तुरीय"],
  ["Wisdom", "कोऽहम्", "Flow", "योग", "Creation", "Return"],
];
const picks = new Map();
function pick(exercise, k) {
  const n = +exercise.dataset.explore;
  picks.set(n, k);
  exercise
    .querySelectorAll("[data-panel]")
    .forEach((el) => (el.hidden = +el.dataset.panel !== k));
  exercise
    .querySelectorAll("[data-pick]")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.pick === k));
}
all("[data-explore]").forEach((el) => {
  pick(el, 0);
  el.querySelectorAll("[data-pick]").forEach(
    (b) =>
      (b.onclick = () => {
        const n = +el.dataset.explore;
        pick(el, +b.dataset.pick);
        draw(n, true);
        const inline = el.closest(".scene").querySelector(".inline-plate");
        if (inline)
          inline.innerHTML = diagram(n, scenes.indexOf(el.closest(".scene")));
      }),
  );
});
const mini = (labels, chosen, center) => {
  const extent = labels.length === 5 ? 124 : 115;
  const outer = labels
    .map((t, k) => {
      const a = (k / labels.length) * Math.PI * 2 - Math.PI / 2,
        x = 250 + extent * Math.cos(a),
        y = 235 + extent * Math.sin(a);
      return (
        path(`M250 235 L${x} ${y}`, k === chosen ? clay : "#c9ccb4", 1.3) +
        dot(x, y, 44, "#faf8f1") +
        `<circle cx="${x}" cy="${y}" r="43" stroke="${k === chosen ? clay : "#a7b192"}" stroke-width="${k === chosen ? 2 : 1}" fill="none"/>` +
        label(x, y + 6, t, "node")
      );
    })
    .join("");
  return outer + dot(250, 235, 62, "#faf8f1") + label(250, 244, center, "core");
};
const radial = {
  9: ["Life", "Egg", "Womb", "Moisture", "Sprout"],
  12: ["बुद्धि", "Music", "Space", "Language", "Craft", "Nature"],
  14: ["न्याय", "Claim", "Reason", "Example", "Apply", "Conclude"],
  25: ["Knowing", "Sight", "Hearing", "Touch", "Smell", "Taste"],
  26: ["Reply", "Sound", "Meaning", "Judgment", "Action"],
  27: ["यम", "Care", "Truth", "Restraint", "Honesty", "Release"],
  29: ["दोष", "Vāta", "Pitta", "Kapha"],
  32: ["तन्मात्र", "Sound", "Touch", "Form", "Taste", "Smell"],
  36: ["Habit", "Memory", "Imprint", "Action", "Culture"],
  37: ["गुण", "Sattva", "Rajas", "Tamas"],
  39: ["Vitality", "Prāṇa", "Tejas", "Ojas"],
  43: ["संयम", "Dhāraṇā", "Dhyāna", "Samādhi"],
  46: ["चित्त", "Kṣipta", "Mūḍha", "Vikṣipta", "Ekāgra", "Niruddha"],
  61: ["योग", "Devotion", "Knowledge", "Focus", "Action"],
};
function diagram(n, i) {
  const chosen = picks.get(n) ?? -1;
  const term = figs[chapter - 1][i];
  let art =
    repeat(
      60,
      (k) =>
        `<path transform="rotate(${k * 6} 250 235)" stroke="#a4a585" d="M250 35v${k % 5 === 0 ? 11 : 4}"/>`,
    ) + `<circle cx="250" cy="235" r="178" fill="none" stroke="#d6d4ba"/>`;
  const thread = `<g transform="translate(250 235)">${path(loop, green, 3)}${motion() ? `<circle r="6" fill="${clay}"><animateMotion dur="8s" path="${loop}" repeatCount="1"/></circle>` : dot(0, 0, 6)}</g>`;
  if (radial[n]) art += mini(radial[n].slice(1), chosen, radial[n][0]);
  else if (n === 8)
    art += mini(["Witness", "Nandi", "Detector"], chosen, "साक्षी");
  else if (n === 16) {
    art +=
      repeat(
        3,
        (k) =>
          `<circle cx="250" cy="235" r="${60 + 51 * k}" stroke="${chosen === 2 - k ? clay : green}" stroke-width="${chosen === 2 - k ? 3 : 1}" fill="none"/>`,
      ) +
      label(250, 245, "अहम्", "big") +
      label(250, 157, "Neighbour") +
      label(250, 99, "Stranger");
  } else if (n <= 5 || n === 60 || n === 63) {
    if (n === 3 || n === 4)
      art += repeat(
        n === 3 ? [1, 2, 26][chosen] : 26,
        (k) =>
          `<g transform="translate(${n === 3 && chosen < 2 ? 235 + k * 30 : 120 + k * 10} ${n === 3 && chosen < 2 ? 220 + k * 30 : 105 + k * 10}) scale(${n === 4 ? 0.067 : n === 3 && chosen < 2 ? 0.68 : 0.25})">${path(loop, k % 5 ? green : clay, 3.5)}</g>`,
      );
    else art += thread;
    art +=
      label(n === 3 || n === 4 ? 330 : 250, 147, term, "big") +
      label(
        n === 3 || n === 4 ? 160 : 250,
        345,
        ["", "Who am I?", "Infinity", "Time", "Continuous cycles", "Nature"][
          n
        ] || "The current continues",
      );
  } else if (chapter === 8) {
    art += repeat(
      3,
      (k) =>
        `<g>${path(`M116 ${125 + k * 107}Q250 ${37 + k * 107} 384 ${125 + k * 107}`, (n === 56 && k === chosen) || (n === 54 && k === 0) || (n === 55 && k > 0) ? clay : green, (n === 56 && k === chosen) || (n === 54 && k === 0) || (n === 55 && k > 0) ? 4 : 1.4)}${label(250, 133 + k * 107, ["A · Waking", "U · Dream", "M · Deep sleep"][k])}</g>`,
    );
    art += label(
      250,
      399,
      n === 57 || (n === 56 && chosen === 3) ? "तुरीय" : "",
      "big",
    );
  } else if (n === 50 || n === 51) {
    art +=
      path("M250 75V395", green) +
      [
        "Sahasrāra",
        "Ājñā",
        "Viśuddha",
        "Anāhata",
        "Maṇipūra",
        "Svādhiṣṭhāna",
        "Mūlādhāra",
      ]
        .map(
          (t, k) =>
            dot(
              250,
              88 + 48 * k,
              chosen === 6 - k ? 10 : 6,
              chosen === 6 - k ? clay : green,
            ) + label(k % 2 ? 176 : 326, 94 + 48 * k, t),
        )
        .join("");
  } else if (n === 58) {
    const list = [
      "Perception",
      "Information",
      "Knowledge",
      "Insight",
      "Wisdom",
    ];
    art += list
      .map(
        (s, k) =>
          label(250, 120 + k * 62, s) + (k ? dot(250, 82 + k * 62, 3) : ""),
      )
      .join("");
  } else {
    const out = (n >= 16 && n <= 22) || n === 62,
      inward = n >= 23 && n <= 49;
    const upper = out
      ? ["Self", "Society", "Cosmos"]
      : inward
        ? ["Identity", "Society", "Cosmos"]
        : ["Body", "Nature", "Witness"];
    const lower =
      chapter === 5
        ? ["Senses", "Organs", "Subtle body"]
        : chapter === 6
          ? ["Memory", "Impressions", "Character"]
          : chapter === 7
            ? ["Attention", "Meditation", "Absorption"]
            : ["Action", "Perception", "Life"];
    const upperN = n >= 16 && n < 19 ? n - 15 : n >= 20 && n <= 21 ? 0 : 3;
    art += path(
      "M108 104 250 235 392 366M392 104 250 235 108 366",
      "#95a184",
      1.2,
    );
    art += repeat(upperN, (k) => {
      let w = 58 + 42 * k,
        y = 185 - 48 * k;
      return (
        path(`M${250 - w} ${y}q${w} -55 ${w * 2} 0`, green) +
        label(250, y - 4, upper[k])
      );
    });
    if (inward || n < 16)
      art += repeat(3, (k) => {
        let w = 58 + 42 * k,
          y = 285 + 48 * k;
        return (
          path(`M${250 - w} ${y}q${w} 55 ${w * 2} 0`, clay) +
          label(250, y + 14, lower[k])
        );
      });
    if (n === 20 || n === 21) art += label(250, 133, "The formless");
    art +=
      `<rect x="128" y="204" width="244" height="62" rx="31" fill="#faf8f1" stroke="#b1b596"/>` +
      label(250, 247, term, "big");
    if (n === 22) art += path("M250 265V365m-8-10 8 10 8-10", clay, 2);
  }
  return `<svg role="img" aria-label="${safe(term)} · ${safe($("#s" + n + " h3").textContent)}" viewBox="0 0 500 470">${art}</svg>`;
}
let current = 0;
media.addEventListener("change", (e) => {
  prefers.still = e.matches;
  setPrefs();
  draw(current, true);
  if (viewer.open) {
    stop();
    render();
  }
});
function draw(n, force = false) {
  if (n === current && !force) return;
  current = n;
  const i = scenes.findIndex((a) => +a.dataset.n === n);
  $(".drawing").innerHTML = diagram(n, i);
  if (motion())
    $(".drawing").animate(
      [
        { opacity: 0.3, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 440 },
    );
  $(".figlink span").textContent = $("#s" + n + " h3").textContent;
  $(".figlink small").textContent = `Replay slide ${n}`;
  $('[data-change="-1"]').disabled = i === 0;
  $('[data-change="1"]').disabled = i === scenes.length - 1;
}
$(".figlink").onclick = () => openSlides(current);
all("[data-change]").forEach(
  (b) =>
    (b.onclick = () => {
      let i =
        scenes.findIndex((x) => +x.dataset.n === current) +
        Number(b.dataset.change);
      if (!scenes[i]) return;
      draw(+scenes[i].dataset.n);
      if (innerWidth > 850) scenes[i].scrollIntoView();
    }),
);
let waiting = false,
  stored = 0;
function track() {
  waiting = false;
  const y = innerHeight * 0.4;
  const visible = scenes.findLast((el) => el.getBoundingClientRect().top < y);
  if (visible) {
    const n = +visible.dataset.n;
    if (n !== stored) draw(n);
    if (stored !== n) {
      save("last", storeEntry(n));
      stored = n;
    }
  }
  const end = $(".continue").getBoundingClientRect().top + scrollY;
  $("#progress").style.width =
    Math.max(
      0,
      Math.min(100, (100 * scrollY) / Math.max(1, end - innerHeight)),
    ) + "%";
}
for (const scene of scenes) {
  const toggle = document.createElement("button");
  toggle.className = "diagram-toggle";
  toggle.textContent = "View diagram";
  toggle.setAttribute("aria-expanded", "false");
  scene.querySelector(".textbtn").after(toggle);
  toggle.onclick = () => {
    const plate = scene.querySelector(".inline-plate");
    if (plate) {
      plate.remove();
      toggle.textContent = "View diagram";
      toggle.setAttribute("aria-expanded", "false");
      return;
    }
    const div = document.createElement("div");
    div.className = "inline-plate plate drawing js";
    div.innerHTML = diagram(+scene.dataset.n, scenes.indexOf(scene));
    toggle.after(div);
    toggle.textContent = "Hide diagram";
    toggle.setAttribute("aria-expanded", "true");
  };
}
document.addEventListener(
  "scroll",
  () => {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(track);
    }
  },
  { passive: true },
);
draw(+scenes[0].dataset.n);
const viewer = $("#viewer"),
  stage = $("#stage"),
  choose = $("#choose");
let deck,
  slide = 1,
  step = 0,
  playing = false,
  clock,
  renderId = 0;
function stop() {
  clearTimeout(clock);
  playing = false;
  $("#auto").classList.remove("playing");
  $("#auto").setAttribute("aria-label", "Play automatically");
}
function schedule(ms) {
  clearTimeout(clock);
  if (playing) clock = setTimeout(() => advance(1), ms);
}
function frame(n, j) {
  return `replay/${n}-${j}.webp`;
}
function layer(src, rect, cls = "moving") {
  const img = new Image();
  img.alt = "";
  img.src = src;
  img.className = cls;
  if (rect) {
    const [l, t, w, h] = rect;
    Object.assign(img.style, {
      left: l * 100 + "%",
      top: t * 100 + "%",
      width: w * 100 + "%",
      height: h * 100 + "%",
    });
  }
  return img;
}
function animate(node, keyframes, ms, delay = 0) {
  const a = node.animate(keyframes, {
    duration: ms,
    delay,
    easing: "ease-in-out",
    fill: "both",
  });
  a.finished.catch(() => {});
  return a;
}
async function render(forward = false) {
  if (!deck) return;
  const n = slide,
    j = step,
    d = deck[n - 1],
    token = ++renderId;
  const group = d.effects.filter((e) => e.step === j);
  const run = motion() && forward;
  const img = layer(frame(n, j), null, "base");
  const text = group
    .map((e) => e.words)
    .filter(Boolean)
    .join("\n");
  choose.value = n;
  $("#cue").textContent =
    `Slide ${n} of 63 · ${j === 0 ? "Opening" : `Step ${j} of ${d.steps}`}`;
  $("#spoken").scrollTop = 0;
  $("#spoken").textContent =
    ([45, 46, 61].includes(n)
      ? "Social rank cannot indicate awareness. "
      : "") + (text || d.title);
  $("#readslide").href = d.url;
  $("#prev").disabled = n === 1 && j === 0;
  $("#next").disabled = n === 63;
  $("#zoom").setAttribute(
    "aria-pressed",
    viewer.classList.contains("expanded"),
  );
  stage.setAttribute("aria-label", d.title);
  const move = group.find((e) => e.fx !== 1 && n !== 4);
  const overlay = run && move ? layer(`replay/${n}-${j}-move.webp`) : null;
  const prev =
    run && move && move.kind !== "exit" ? layer(frame(n, j - 1)) : null;
  try {
    await Promise.all(
      [img, prev, overlay].filter(Boolean).map((i) => i.decode()),
    );
  } catch {
    if (token === renderId) {
      stop();
      $("#cue").textContent =
        "Could not load slide. Choose another slide or read the passage.";
    }
    return;
  }
  if (token !== renderId || !viewer.open) return;
  stage.replaceChildren(img);
  let duration = 0;
  if (run && j === 0 && [5, 11].includes(n))
    animate(
      img,
      [
        { opacity: 0.2, transform: "scale(1.18)" },
        { opacity: 1, transform: "none" },
      ],
      900,
    );
  if (overlay) {
    if (prev) stage.append(prev);
    stage.append(overlay);
    const off = {
      1: "translateY(-105%)",
      2: "translateX(105%)",
      3: "translate(105%,-105%)",
      4: "translateY(105%)",
      8: "translateX(-105%)",
      9: "translate(-105%,-105%)",
    }[move.sub];
    const initial =
      move.fx === 2
        ? { transform: off || "translateY(110%)" }
        : {
            opacity: move.fx === 6 ? 1 : 0,
            transform:
              move.fx === 53
                ? "scale(0)"
                : move.fx === 6
                  ? "scale(.6667)"
                  : move.fx === 55
                    ? "scaleX(.7)"
                    : move.fx === 47
                      ? "translateY(-10%)"
                      : "translateY(10%)",
          };
    const normal = { opacity: 1, transform: "none" };
    const frames = [initial, normal];
    if (move.kind === "exit") frames.reverse();
    duration = move.ms;
    if ([6, 53, 55].includes(move.fx)) {
      const [l, t, w, h] = move.rect;
      overlay.style.transformOrigin = `${(l + w / 2) * 100}% ${(t + h / 2) * 100}%`;
    }
    animate(overlay, frames, move.ms).onfinish = () => {
      prev?.remove();
      overlay.remove();
    };
  }
  if ([3, 4].includes(n)) {
    let wait = 0;
    for (const e of deck[2].effects.filter((e) => e.id >= 7)) {
      if (n === 3 && e.step > j) continue;
      const el = layer("replay/image2.svg", e.rect);
      stage.append(el);
      if (run && n === 3 && j === 2 && e.step === 2) {
        wait += e.delay + e.ms;
        animate(el, [{ opacity: 0 }, { opacity: 1 }], 1, wait);
        duration = wait;
      }
      if (n === 4 && j >= 1) {
        if (run && j === 1) {
          animate(
            el,
            [{ transform: "scale(1)" }, { transform: "scale(.25)" }],
            2000,
          );
          duration = 2000;
        } else el.style.transform = "scale(.25)";
      }
    }
  }
  if (
    motion() &&
    (n === 2 || (n === 52 && j === 1) || ((n === 33 || n === 49) && j === 4))
  ) {
    const rect =
      n === 2
        ? [-0.02614, 0.19506, 1.05621, 0.60985]
        : d.effects.find((e) => e.step === j).rect;
    const gif = layer(
      n === 2 || n === 52 ? "replay/image1.gif" : "replay/image4.gif",
      rect,
    );
    gif.style.transform =
      "rotate(" + (n === 52 ? 270 : n === 49 ? 180 : 0) + "deg)";
    stage.append(gif);
    if (!playing) setTimeout(() => gif.remove(), 4900);
  }
  if (n === 63) {
    stop();
    return;
  }
  const ahead = new Image();
  ahead.src = j < d.steps ? frame(n, j + 1) : frame(n + 1, 0);
  schedule(
    duration +
      (j === 0 && d.steps
        ? 1700
        : Math.max(3000, Math.min(12500, text.length * 42))),
  );
}
function advance(dir) {
  if (!deck) return;
  if (dir > 0) {
    if (step < deck[slide - 1].steps) step++;
    else if (slide < 63) {
      slide++;
      step = 0;
    } else return stop();
  } else if (step > 0) step--;
  else if (slide > 1) {
    slide--;
    step = deck[slide - 1].steps;
  }
  render(dir > 0);
}
async function openSlides(n, objectId) {
  stop();
  slide = Number(n);
  step = 0;
  viewer.classList.remove("expanded");
  openPanel("viewer");
  try {
    deck ??= await fetch("cues.json").then((r) => r.json());
    if (objectId) {
      const effect = deck[slide - 1].effects.find((e) => e.id === objectId);
      if (effect)
        step = Math.max(0, effect.step - (effect.kind === "exit" ? 1 : 0));
    }
    render(true);
  } catch {
    $("#cue").textContent =
      "The presentation could not be loaded. The full text is available in the reader.";
  }
}
all("[data-replay]").forEach(
  (b) => (b.onclick = () => openSlides(b.dataset.replay)),
);
viewer.onclose = () => {
  stop();
  renderId++;
  stage.replaceChildren();
};
choose.onchange = () => {
  stop();
  slide = +choose.value;
  step = 0;
  render(true);
};
$("#zoom").onclick = () => {
  const state = viewer.classList.toggle("expanded");
  $("#zoom").setAttribute("aria-pressed", state);
  viewer.scrollTop = 0;
  viewer.scrollLeft = 0;
};
$("#prev").onclick = () => {
  stop();
  advance(-1);
};
$("#next").onclick = () => {
  stop();
  advance(1);
};
$("#rewind").onclick = () => {
  stop();
  step = 0;
  render(true);
};
$("#auto").onclick = () => {
  if (!deck) return;
  if (playing) {
    stop();
    stage.getAnimations({ subtree: true }).forEach((a) => a.pause());
    stage.querySelectorAll('img[src$=".gif"]').forEach((i) => i.remove());
    return;
  }
  if (slide === 63) {
    slide = 1;
    step = 0;
    render();
  }
  playing = true;
  $("#auto").classList.add("playing");
  $("#auto").setAttribute("aria-label", "Pause automatic play");
  const paused = stage
    .getAnimations({ subtree: true })
    .filter((a) => a.playState === "paused");
  paused.forEach((a) => a.play());
  schedule(
    paused.length
      ? Math.max(
          ...paused.map(
            (a) => a.effect.getComputedTiming().endTime - a.currentTime,
          ),
        ) + 900
      : 1200,
  );
};
document.addEventListener("keydown", (e) => {
  if (viewer.open && deck && e.target !== choose) {
    if (e.key === "ArrowLeft") $("#prev").click();
    if (e.key === "ArrowRight") $("#next").click();
  }
  if (
    !document.querySelector("dialog[open]") &&
    (e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey)))
  ) {
    e.preventDefault();
    openPanel("search");
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
html.classList.add("enabled");
document.fonts.ready.then(() => {
  reveal();
  track();
});
