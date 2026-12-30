import fs from "node:fs";
import { chapters, terms, library } from "./library.mjs";
const base = new URL("../public/blogs/consciousness/", import.meta.url);
const read = (name) => fs.readFileSync(new URL(name, import.meta.url), "utf8");
const write = (name, data) => fs.writeFileSync(new URL(name, base), data);
const deck = JSON.parse(read("slides.json"));
const rows = read("story.txt")
  .trim()
  .split(/\r?\n/)
  .map((r) => r.split("|"));
const number = (n) => String(n).padStart(2, "0");
const chap = (n) => chapters.findLast((c) => c.first <= n);
const url = (n) => chap(n).url + "#s" + n;
const esc = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const lang = (s) =>
  esc(s).replace(
    /[\u0900-\u097Fॐ]+(?:[ \t]+[\u0900-\u097Fॐ]+)*/g,
    '<span lang="sa">$&</span>',
  );
const icons = {
  back: "M20 12H4m7-7-7 7 7 7",
  right: "M4 12h16m-7-7 7 7-7 7",
  down: "M12 4v16m-7-7 7 7 7-7",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14",
  save: "M5 21V4Q5 3 6 3H18Q19 3 19 4V21L12 16Z",
  play: "M7 4 20 12 7 20Z",
  close: "M5 5 19 19 M5 19 19 5",
  link: "M10 14a5 5 0 0 0 7 0l3-3a5 5 0 1 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",
  pause: "M8 5v14m8-14v14",
  repeat: "M4 10a8 8 0 1 1 2 8M4 4v6h6",
  list: "M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13",
};
const icon = (name) =>
  `<svg class="ic ${name}" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
const lotus = `<svg aria-hidden="true" class="lotus" viewBox="0 0 66 54" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M33 43Q15 26 33 4Q51 26 33 43ZM33 43Q9 39 12 14Q32 22 33 43ZM33 43Q57 39 54 14Q34 22 33 43ZM33 43Q10 49 2 27L13 29M33 43Q56 49 64 27L53 29M9 49Q33 44 57 49M25 52H41"/><path d="M33 40Q25 28 33 17Q41 28 33 40" fill="currentColor"/><circle cx="20" cy="9" r="1.4"/><circle cx="46" cy="9" r="1.4"/></svg>`;
write(
  "lotus.svg",
  lotus.replace(
    'aria-hidden="true"',
    'xmlns="http://www.w3.org/2000/svg" color="#4c6844"',
  ),
);
const flower = `<svg aria-hidden="true" class="flower" viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="1.5">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 25 25)" d="M25 20Q17 12 25 2Q33 12 25 20Z"/>`).join("")}<circle cx="25" cy="25" r="4" fill="currentColor"/></svg>`;
const quote = (sa, roman, en, ref) =>
  `<figure class="verse"><blockquote lang="sa">${sa}</blockquote><i>${roman}</i><p>${en}</p><figcaption>${ref}</figcaption></figure>`;
const extras = {
  14: `<div class="example"><h4>Is there fire on the hill?</h4>${["Claim · प्रतिज्ञा|There is fire on the hill.", "Reason · हेतु|I see smoke rising there.", "Example · उदाहरण|Where there is smoke there is fire, as in a kitchen hearth.", "Application · उपनय|The plume on this hill is just such smoke.", "Conclusion · निगमन|Therefore the hill has a fire."].map((p, i) => `<details><summary>${i + 1}. ${lang(p.split("|")[0])}</summary><p>${p.split("|")[1]}</p></details>`).join("")}</div>`,
  19:
    quote(
      "बन्धुरात्मात्मनस्तस्य येनात्मैवात्मना जितः ।<br>अनात्मनस्तु शत्रुत्वे वर्तेतात्मैव शत्रुवत् ॥",
      "bandhur ātmātmanas tasya yenātmaivātmanā jitaḥ<br>anātmanas tu śatrutve vartetātmaiva śatruvat",
      "For one who has mastered oneself, the self is a friend. Without that mastery, the self can act like an enemy.",
      "Bhagavad Gītā · 6.6",
    ) +
    `<figure class="bird"><img src="parrot.webp" alt="A green parakeet opens its wings while its feet hold fast to a bamboo perch." loading="lazy"><figcaption>Sant Jñāneśvar · <span lang="mr">ज्ञानेश्वरी</span> · 6.76–79</figcaption></figure><p lang="mr">जैशी ते शुकाचेनि आंगभारें । नळिका भोविन्नली एरी मोहरें । तेणें उडावें परी न पुरे । मनशंका ॥७६॥</p><p>Under the parrot’s own weight the tube turns. It could fly away, but doubt holds it back.</p><p>In his thirteenth-century Marathi commentary, Jñāneśvar lets us see what happens next. The frightened bird grips the perch harder. It believes itself bound, and its very effort to hold on makes escape harder.</p><p>Which of my identities do I hold like that?</p>`,
  21: quote(
    "अहं ब्रह्मास्मि",
    "ahaṃ brahmāsmi",
    "I am Brahman.",
    "Bṛhadāraṇyaka Upaniṣad · 1.4.10",
  ),
  24: quote(
    "आत्मानं रथिनं विद्धि शरीरं रथमेव तु ।<br>बुद्धिं तु सारथिं विद्धि मनः प्रग्रहमेव च ॥",
    "ātmānaṃ rathinaṃ viddhi śarīraṃ ratham eva tu<br>buddhiṃ tu sārathiṃ viddhi manaḥ pragraham eva ca",
    "Think of the self as the rider and the body as the chariot. The intellect is the driver. Manas is the reins.",
    "Kaṭha Upaniṣad · 1.3.3",
  ),
  30: quote(
    "स्थिरसुखमासनम्",
    "sthira-sukham āsanam",
    "The posture is steady and comfortable.",
    "Yoga Sūtra · 2.46",
  ),
  43: quote(
    "त्रयमेकत्र संयमः",
    "trayam ekatra saṃyamaḥ",
    "The three together on one object are saṃyama.",
    "Yoga Sūtra · 3.4",
  ),
  44: quote(
    "तत्त्वमसि",
    "tat tvam asi",
    "You are that.",
    "Chāndogya Upaniṣad · 6.8.7",
  ),
  48: quote(
    "प्रज्ञानं ब्रह्म",
    "prajñānaṃ brahma",
    "Consciousness is Brahman.",
    "Aitareya Upaniṣad · 3.1.3",
  ),
  52: quote(
    "एकं सद् विप्रा बहुधा वदन्ति",
    "ekaṃ sad viprā bahudhā vadanti",
    "What is one, the poets call by many names.",
    "Ṛgveda · 1.164.46 · excerpt",
  ),
  58: `<details class="ai"><summary>What does the last step reveal?</summary><p>The initials are familiar. Here, by AI, I mean <em>Absolute Intelligence</em>. The question behind that play on words is whether wisdom can survive the disappearance of the person who wants to claim it.</p></details>`,
  59: quote(
    "सर्वं खल्विदं ब्रह्म",
    "sarvaṃ khalv idaṃ brahma",
    "All this, indeed, is Brahman.",
    "Chāndogya Upaniṣad · 3.14.1",
  ),
  63: `<h4>From the author’s bookshelf</h4><p>The Ṛgveda, Bhagavad Gītā, Manusmṛti, Māṇḍūkya, Taittirīya, Aitareya and Praśna Upaniṣads, Patañjali’s Yoga Sūtras, Caraka Saṃhitā and Sārtha Śrī Jñāneśvarī appear alongside Vivekananda’s writing on yoga and Osho’s discourses on the Aṣṭāvakra Gītā.</p><p>Other titles include <i>Sapiens</i> and <i>Homo Deus</i> by Yuval Noah Harari, <i>The Selfish Gene</i> by Richard Dawkins, Darwin’s <i>On the Origin of Species</i>, <i>Essentials of Hindutva</i>, <i>Om to Genome</i> and <span lang="mr">योग आणि आयुर्वेद</span>. The speaker notes close with a reflection attributed to Max Müller on studying the history of the inner world.</p><p>For the exact list and original spellings, open the slide below. The page references identify readings used in this edition.</p>`,
};
const explorations = {
  3: [
    "Move the loop through time",
    "Trace",
    [
      "One loop",
      "Trace a circuit. With the paper still, the end lies on the beginning.",
    ],
    [
      "A second moment",
      "Shift the paper. Now the next circuit leaves a separate trace.",
    ],
    [
      "A chain of returns",
      "Each loop repeats the gesture, but no two occupy the same moment.",
    ],
  ],
  8: [
    "What does “observer” mean?",
    "Compare",
    [
      "Witness",
      "Sākṣī names the presence to which a thought or sensation appears.",
    ],
    [
      "Nandi",
      "In Gawandi’s reading, Nandi’s steady gaze makes seeing itself visible.",
    ],
    [
      "Detector",
      "A physical apparatus can leave a record of a measurement without a person watching it.",
    ],
  ],
  16: [
    "Whose child is it?",
    "Change perspective",
    [
      "A stranger",
      "I see a child stumble. What am I moved to do before I know a name?",
    ],
    [
      "A neighbour",
      "Now I know which door to knock on. Belonging can make it easier to help.",
    ],
    [
      "My own",
      "The urgency rises. Did the need change, or did the circle of my concern move?",
    ],
  ],
  26: [
    "Trace the beginning of a reply",
    "Follow",
    ["Sound", "A colleague says, “You’ve changed.” My ear registers a voice."],
    [
      "Interpretation",
      "I hear criticism. Could the speaker have meant admiration?",
    ],
    ["Judgment", "Buddhi weighs what I know against what I have assumed."],
    [
      "Action",
      "I can defend myself, walk away, or ask, “What did you notice?”",
    ],
  ],
  32: [
    "Build the five elements",
    "Explore",
    ["Space", "Śabda · Sound. The first quality in this sequence."],
    ["Air", "Sparśa · Touch joins sound. A breeze brushes the skin."],
    [
      "Fire",
      "Rūpa · Visible form joins sound and touch. The flame has a shape.",
    ],
    ["Water", "Rasa · Taste joins the previous three qualities."],
    [
      "Earth",
      "Gandha · Smell completes the five. Think of the scent of the first rain on soil.",
    ],
  ],
  36: [
    "Follow a single impression",
    "Follow",
    ["Smṛti", "A correction in front of my class stays with me."],
    ["Saṃskāra", "Years later, an unexpected question still puts me on guard."],
    [
      "Kriyā",
      "When I teach, I can repeat that public correction or speak to the student privately.",
    ],
    ["Saṃskṛti", "Repeated acts become the culture of a classroom."],
  ],
  46: [
    "Read the same page five ways",
    "Explore",
    [
      "Kṣipta",
      "My attention races from a word on the page to a dozen errands.",
    ],
    [
      "Mūḍha",
      "My eyes move down the page but the sense of the words never arrives.",
    ],
    [
      "Vikṣipta",
      "I catch a sentence clearly. For a while my attention wanders again.",
    ],
    [
      "Ekāgra",
      "A single question holds my attention through the whole argument.",
    ],
    [
      "Niruddha",
      "The commentary points beyond the example of reading, to the restraint of mental movements.",
    ],
  ],
  50: [
    "Follow the seven centres",
    "Explore",
    ["Mūlādhāra", "Root · The weight and solidity of earth."],
    [
      "Svādhiṣṭhāna",
      "The movement of water. What seemed fixed begins to flow.",
    ],
    ["Maṇipūra", "Fire · The image turns to heat and transformation."],
    [
      "Anāhata",
      "Air · The heart is pictured in the language of movement and sound.",
    ],
    [
      "Viśuddha",
      "Space · At the throat the image opens beyond a visible form.",
    ],
    ["Ājñā", "At the brow, even space recedes in this telling."],
    [
      "Sahasrāra",
      "Crown · The author pictures individual and universal consciousness meeting.",
    ],
  ],
  56: [
    "Read the syllable slowly",
    "Explore",
    [
      "A",
      "Vaiśvānara · In waking I meet a world that seems to stand outside me.",
    ],
    ["U", "Taijasa · In a dream a world appears within."],
    ["M", "Prājña · In deep sleep I can point to no separate dream object."],
    [
      "Silence",
      "The sound has ended. What makes its absence knowable? Let the question stay open.",
    ],
  ],
  61: [
    "Four paths into one day",
    "Explore",
    ["Bhakti", "Devotion · To whom or what can I offer this work?"],
    [
      "Jñāna",
      "Knowledge · Which assumption about myself am I willing to question?",
    ],
    [
      "Rāja",
      "Concentration · What changes when I give one act my undivided attention?",
    ],
    [
      "Kriyā",
      "Action · What small piece of work can I finish for someone today?",
    ],
  ],
};
function exercise(n) {
  if (!explorations[n]) return "";
  const [heading, verb, ...steps] = explorations[n];
  return `<div class="explore" data-explore="${n}"><h4>${heading}</h4>
 <div class="options js" role="group" aria-label="${verb}">${steps.map(([l], i) => `<button data-pick="${i}" aria-pressed="${!i}">${l}</button>`).join("")}</div>
 <div aria-live="polite">${steps.map(([l, t], i) => `<div data-panel="${i}"><b>${l}</b><p>${t}</p></div>`).join("")}</div></div>`;
}
const pictures = {
  2: [5, "Infinity · Loading… A bright point traces an unbroken loop."],
  9: [
    18,
    "Metabolic Cycle · Template Replication · Membrane boundary. 1 Food molecules are absorbed from the environment and picked up by the metabolic cycle. 2 The metabolic cycle makes parts for the membrane. 3 The metabolic cycle uses the molecules to make parts for the replicator. 4 The replicator produces a chemical that is a key component of the membrane. 5 The waste products of the metabolic cycle are released outside of the membrane.",
  ],
  33: [
    1026,
    "An upright hourglass. Sand gathers below as the account of creation unfolds.",
  ],
  40: [
    54,
    "सांख्यसृष्टिचक्र · १ प्रकृति · २ महत् (बुद्धि) · ३ अहंकार · सत्त्व, रजस्, तमस् · ज्ञानेन्द्रिय (५) · नेत्र, श्रोत्र, घ्राण, रसन, त्वक् · कर्मेन्द्रिय (५) · वाक् (वाणी), पाणि (हाथ), पाद (पैर), पायु (गुदा), उपस्थ (लिंग) · उभयात्मक इन्द्रिय · मन · पंचतन्मात्राएँ · शब्द, स्पर्श, रूप, रस, गन्ध · पंचमहाभूत · आकाश, वायु, तेज, जल, पृथ्वी · २५ पुरुष",
  ],
  49: [55, "An inverted hourglass reverses the image of creation on slide 33."],
  50: [
    1030,
    "मानव शरीर में 7 चक्र · सहस्रार चक्र · आज्ञा चक्र · विशुद्धि चक्र · अनाहत चक्र · मणिपुर चक्र · स्वाधिष्ठान चक्र · मूलाधार चक्र",
  ],
  52: [20, "Infinity · Loading… The glowing loop now stands vertically."],
  60: [6, "A blue infinity loop holds a succession of smaller gold loops."],
};
function imageTranscript(d) {
  if (!pictures[d.n]) return "";
  const [shape, txt] = pictures[d.n],
    id = `picture-${d.n}-${shape}`;
  add(d.n, "Original words", txt, "diagram image", id);
  return `<div id="${id}" class="fragment"><small>Illustration · Description and labels</small><br>${lang(txt)}</div>`;
}
const index = [];
function add(n, type, body, alias = "", id = "s" + n) {
  index.push({
    n,
    type,
    body: body.replace(/\s+/g, " ").trim(),
    alias,
    id,
    title: rows[n - 1][0],
    url: chap(n).url + "#" + id,
  });
}
function table(text) {
  const [caption, ...cells] = text.split("\n");
  cells.splice(7, 2, cells[7] + " " + cells[8]);
  let grid = "";
  for (let i = 0; i < cells.length; i += 7)
    grid +=
      "<tr>" +
      cells
        .slice(i, i + 7)
        .map((x, k) =>
          i && k
            ? `<td>${lang(x)}</td>`
            : `<th scope="${i ? "row" : "col"}">${lang(x)}</th>`,
        )
        .join("") +
      "</tr>";
  return `<div tabindex="0" class="gridtable" role="region" aria-label="Original table, scroll horizontally"><table><caption>${lang(caption)}</caption>${grid}</table></div>`;
}
function original(d) {
  const labels = d.items
    .filter((o) => o.text)
    .sort((a, b) => a.rect[1] - b.rect[1] || a.rect[0] - b.rect[0]);
  return labels
    .map((o) => {
      const id = `original-${d.n}-${o.id}`;
      add(d.n, "Original words", o.text, "", id);
      return `<div id="${id}" class="fragment">${d.n === 46 && o.text.startsWith("Five States") ? table(o.text) : lang(o.text).replaceAll("\n", "<br>")}</div>`;
    })
    .join("");
}
const context = `<p class="caution">The original slides associate social groups with states of mind. The commentary on Yoga Sūtra 1.1 describes mental conditions without this ranking. Caste cannot determine a person’s awareness.</p>`;
const plain = (s) => s.replace(/<[^>]+>/g, " ").replaceAll("&amp;", "&");
function scene(d) {
  const n = d.n,
    [title, prose, heading, note, keys] = rows[n - 1],
    extra = (extras[n] || "") + exercise(n);
  const sources = (keys + (n === 31 ? ",memory" : ""))
    .split(",")
    .filter(Boolean)
    .map(
      (k) =>
        `<a href="${library[k][1]}" target="_blank" rel="noopener">${library[k][0]} ↗</a>`,
    )
    .join("");
  add(
    n,
    "Story",
    title + " " + prose.replaceAll("¶", " "),
    `${chap(n).title} ${chap(n).sa} slide ${n} ${n === 1 ? "ko ham koham कोऽहम् Pradeep Gawandi Consciousness" : ""}`,
  );
  if (extra) add(n, "Reading", plain(extra), "", "reading-" + n);
  add(
    n,
    "Context",
    heading + " " + note + " " + plain(sources),
    "",
    "note-" + n,
  );
  if ([45, 46, 61].includes(n))
    add(n, "Context", plain(context), "", "warning-" + n);
  const defs = terms
    .filter((t) => +t[0] === n)
    .map(([_, sa, roman, def, alias], i) => {
      const id = `term-${n}-${i}`;
      add(n, "Glossary", `${sa} · ${roman} — ${def}`, alias, id);
      return `<div id="${id}"><dt><span lang="sa">${sa}</span> · ${roman}</dt><dd>${def}</dd></div>`;
    })
    .join("");
  return `<article class="scene" id="s${n}" data-n="${n}" tabindex="-1">
 <div class="scene-tools"><span class="eyebrow">Passage ${number(n)}</span><span class="rule"></span><button class="tool js" data-copy="${n}" aria-label="Copy passage link">${icon("link")}</button><button class="tool js" data-save="${n}" aria-label="Bookmark passage">${icon("save")}</button></div>
 <h3>${title}</h3>${prose
   .split("¶")
   .map((t) => `<p>${lang(t)}</p>`)
   .join("")}
 ${extra ? `<div class="reading" id="reading-${n}">${extra}</div>` : ""}
 ${[45, 46, 61].includes(n) ? `<div id="warning-${n}">${context}</div>` : ""}
 <details class="annotation" id="note-${n}"><summary>${icon("book")}${heading}</summary><p>${note}</p><div class="sources">${sources}</div></details>
 ${defs ? `<details class="annotation"><summary>${icon("list")}Words in this passage</summary><dl>${defs}</dl></details>` : ""}
 <details class="annotation transcript"><summary>${icon("list")}Original words · Slide ${number(n)}</summary><div>${original(d)}${imageTranscript(d)}</div></details>
 <button class="textbtn js" data-replay="${n}">${icon("play")} Replay slide ${n}</button></article>`;
}
const contents = chapters
  .map(
    (c) =>
      `<a href="${c.url}#chapter"><b>${number(c.no)}</b><span>${c.title}</span><small lang="sa">${c.sa}</small></a>`,
  )
  .join("");
const termLink = (n, sa) =>
  chap(n).url +
  "#term-" +
  n +
  "-" +
  terms.filter((t) => t[0] === n).findIndex((t) => t[1] === sa);
const glossary = terms
  .slice()
  .sort((a, b) => a[2].localeCompare(b[2], "en"))
  .map(
    ([n, sa, roman, def]) =>
      `<a href="${termLink(n, sa)}"><b lang="sa">${sa}</b><span>${roman}<small>${def}</small></span></a>`,
  )
  .join("");
const dialog = (id, name, inside) =>
  `<dialog id="${id}" aria-label="${name}"><div class="dialog-head"><strong>${name}</strong><button data-close class="tool" aria-label="Close">${icon("close")}</button></div>${inside}</dialog>`;
const header = `<a class="skip" href="#chapter">Skip to the story</a>
<header><nav class="top" aria-label="Reader"><a href="/blogs" class="back" aria-label="All blogs">${icon("back")}<span>All blogs</span></a><span class="bar"></span><a class="brand" href="index.html" aria-label="Consciousness home">${lotus}<span>Consciousness</span></a>
<button class="searchbox js" data-open="search" aria-label="Search the journey">${icon("search")}<span>Search the journey…</span><kbd>/</kbd></button>
<a href="#directory" class="chapters" data-open="chapters">${icon("book")}<span>Chapters</span></a><span class="bar js"></span>
<button data-open="saved" class="tool js" aria-label="Bookmarks" title="Bookmarks">${icon("save")}</button>
<button data-open="prefs" class="tool type js" aria-label="Reading settings" title="Reading settings">Aa</button></nav><div id="progress"></div></header>`;
const cover = `<section class="cover"><img fetchpriority="high" alt="A reader in ochre robes sits beneath a banyan above a winding river in the Himalayan foothills." src="landscape.webp" width="1672" height="941">
<div class="hero-text"><div class="invocation"><span lang="sa">कोऽहम्?</span><span class="diamond"></span><i>Who am I?</i></div>
<h1>Consciousness</h1><div class="byline"><span></span>By Pradeep Gawandi</div>
<p>A journey through Indian philosophy, from the vastness of the cosmos to the stillness within.</p>
<div class="hero-actions"><a href="#chapter" class="primary">Begin the journey ${icon("down")}</a><button class="playlink js" data-replay="1"><span>${icon("play")}</span>Play slides</button></div><a id="resume" hidden></a></div></section>`;
const prefs = `<div class="settings"><div>Text size <button data-size="-1" aria-label="Smaller text">A−</button><output id="size"></output><button data-size="1" aria-label="Larger text">A+</button></div>
<label>Plain reading view<input id="simple" type="checkbox"></label><label>Reduce motion<input id="still" type="checkbox"></label><p>Settings, bookmarks and your last passage stay in this browser.</p></div>`;
const modals =
  dialog("prefs", "Reading settings", prefs) +
  dialog("saved", "Your bookmarks", '<div id="marks" class="scroll"></div>') +
  dialog(
    "chapters",
    "Explore the journey",
    `<div class="tabs"><button aria-pressed="true" data-tab="toc">Chapters</button><button aria-pressed="false" data-tab="dictionary">Glossary</button></div><div id="toc" class="menu scroll">${contents}</div><div id="dictionary" class="menu scroll" hidden>${glossary}</div>`,
  ) +
  dialog(
    "search",
    "Search the journey",
    `<div class="query">${icon("search")}<input type="search" id="query" aria-label="Search passages, terms or slides" placeholder="Search English, संस्कृत, or a slide number…" autocomplete="off"></div><div class="filters"><label><input type="checkbox" id="exact"> Exact phrase</label><label><input type="checkbox" id="original"> Original words only</label></div><p id="found" role="status"></p><div class="scroll" id="results"></div>`,
  ) +
  dialog(
    "viewer",
    "Original presentation",
    `<div id="stage" role="img" aria-live="off"></div><div class="viewer-tools">
 <select id="choose" aria-label="Go to slide">${rows.map(([t], i) => `<option value="${i + 1}">${number(i + 1)} · ${t}</option>`).join("")}</select>
 <div class="controls"><button title="Restart slide" class="tool" id="rewind" aria-label="Restart slide">${icon("repeat")}</button><button id="prev" class="tool" aria-label="Previous step">${icon("back")}</button><button id="auto" title="Play or pause" aria-label="Play automatically">${icon("play")}${icon("pause")}</button><button id="next" class="tool" aria-label="Next step">${icon("right")}</button><button class="tool" id="zoom" title="Zoom slide" aria-label="Zoom slide">${icon("search")}</button></div>
 <div id="cue" aria-live="polite"></div><p id="spoken"></p><a id="readslide">Read this passage ${icon("right")}</a></div>`,
  );
const domain = new URL(
  process.env.SITE_ORIGIN || "https://arnvfolio.vercel.app",
).origin;
const root = domain + "/blogs/consciousness/";
for (const c of chapters) {
  const { no, url: page, title, question, sa, first } = c,
    before = chapters[no - 2],
    after = chapters[no];
  const scenes = deck.filter((d) => chap(d.n) === c);
  const fulltitle =
    no === 1 ? "Consciousness · Pradeep Gawandi" : title + " · Consciousness";
  const desc =
    no === 1
      ? "Pradeep Gawandi asks “Who am I?” in nine illustrated chapters on Indian philosophy, consciousness and the self."
      : question + " " + rows[first - 1][1].split("¶")[0].slice(0, 115);
  const article = `<section id="chapter" class="chapter"><div class="chapter-title"><div class="ornament">${flower}</div><div class="eyebrow">Chapter ${number(no)} <span> / 09</span></div>
 <h${no === 1 ? 2 : 1}>${title}</h${no === 1 ? 2 : 1}><div class="sanskrit" lang="sa">${sa}</div>
 <p>${question}</p></div>
 <div class="spread"><aside class="plate js" aria-label="Interactive illustration"><div class="drawing"></div>
 <div class="plate-controls"><button class="tool" data-change="-1" aria-label="Previous illustration">${icon("back")}</button><button class="figlink"><span></span><small></small></button><button class="tool" data-change="1" aria-label="Next illustration">${icon("right")}</button></div></aside>
 <div class="narration">${scenes.map(scene).join("")}</div></div></section>`;
  write(
    page,
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${fulltitle}</title><meta name="description" content="${esc(desc)}"><meta name="author" content="Pradeep Gawandi"><link rel="canonical" href="${root + page}">
<meta property="og:title" content="${fulltitle}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${root}landscape.webp"><meta property="og:type" content="article">
<link rel="icon" href="lotus.svg"><link rel="sitemap" type="application/xml" href="sitemap.xml"><link rel="preload" href="fonts/jaini-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="reader.css"><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: fulltitle, author: { "@type": "Person", name: "Pradeep Gawandi" }, inLanguage: ["en", "sa", "mr"], url: root + page, description: desc, image: root + "landscape.webp" })}</script>
<script src="reader.js" defer></script></head>
<body data-chapter="${no}">${header}<main>${no === 1 ? cover : ""}${article}<nav class="continue" aria-label="Read on">${before ? `<a href="${before.url}#chapter">${icon("back")} ${before.title}</a>` : '<a href="#directory">All chapters</a>'}<a class="primary" href="${after ? after.url + "#chapter" : "index.html"}">${after ? after.title : "Back to the beginning"} ${icon("right")}</a></nav></main>
<footer id="directory"><div class="foot-brand">${lotus} Consciousness</div><p>Original work by Pradeep Gawandi</p><nav class="menu" aria-label="All chapters">${contents}</nav>
<details><summary>Glossary</summary><div class="menu">${glossary}</div></details>
<details><summary>Sources and edition</summary><p>An illustrated adaptation of <i>Journey of Life</i>. The first-person prose expands the presentation and notes. Read the original wording beneath each passage. English renderings of the verses are interpretive. Original spellings, including variants, remain in the transcripts.</p>
<div class="sources">${Object.values(library)
      .map(([t, u]) => `<a href="${u}">${t} ↗</a>`)
      .join("")}</div>
<p>The <a href="https://github.com/EkType/Jaini">Jaini typeface by Ek Type</a> draws its Devanagari forms from Jain Kalpasūtra manuscripts. English text is set in EB Garamond and DM Sans, with Noto Serif Devanagari for extended passages. The landscape and parrot illustrations were generated for this edition.</p></details>
<a class="back" href="/blogs">${icon("back")} All blogs</a></footer>${modals}<div id="toast" role="status"></div></body></html>`,
  );
}
write("search.json", JSON.stringify(index));
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${chapters.map((c) => `<url><loc>${root + c.url}</loc></url>`).join("\n")}</urlset>`,
);
write(
  "cues.json",
  JSON.stringify(
    deck.map(({ n, items, steps, effects }) => ({
      n,
      steps,
      effects: effects.map((e) => ({
        ...e,
        rect: items.find((t) => t.id === e.id).rect,
        words: items.find((t) => t.id === e.id).text,
      })),
      title: rows[n - 1][0],
      url: url(n),
    })),
  ),
);
console.log(rows.length, "passages", index.length, "index entries");
