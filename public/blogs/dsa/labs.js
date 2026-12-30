const $ = (id) => document.getElementById(id),
  lab = $("main").dataset.lab;
const buttons = [...document.querySelectorAll("[data-action]")];
let step = 0,
  blocked = false;
const cells = (a, state = () => "", title = "") =>
  `<div class="strip">${title}</div><div class="cells">${a.map((x, i) => `<span class="${state(i)}">${x}</span>`).join("")}</div>`;
function draw(html, note, done) {
  $("map").innerHTML = html;
  $("note").textContent = note;
  buttons[0].disabled = done;
  if (lab === "index") buttons[1].disabled = done;
}
function render() {
  const input = document.querySelector("input");
  if (input) input.previousElementSibling.value = input.value;
  const option = $("choice")?.selectedIndex;
  if (lab === "search" || lab === "index") {
    const race = lab === "index",
      target = race ? 29 : +input.value;
    const a = [1, 3, 4, 6, 9, 11, 12, 14, 16, 18, 20, 22, 25, 27, 29];
    let lo = 0,
      hi = a.length,
      mid = -1,
      found = false,
      n = 0;
    while (n < step && lo < hi && !found) {
      mid = Math.floor((lo + hi) / 2);
      n++;
      if (a[mid] === target) found = true;
      else if (a[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    let html = "",
      message = found
        ? "Found " + target + " at index " + mid + " in " + n + " comparisons."
        : lo === hi
          ? "The interval is empty. " + target + " is absent."
          : step
            ? "Compared with " +
              a[mid] +
              ". Only indices " +
              lo +
              " through " +
              (hi - 1) +
              " remain."
            : "The first midpoint is 14. Which half can you discard?";
    if (race) {
      $("step").textContent = "Target · 29";
      html = cells(
        a,
        (i) => (i === step - 1 ? "hot" : i < step ? "past" : ""),
        "Linear / " + step + " comparisons",
      );
      if (found)
        message =
          "Binary search found 29 in " +
          n +
          " comparisons. " +
          (step === 15
            ? "Linear search took 15."
            : "The linear scan still has " + (15 - step) + " values to check.");
    }
    html += cells(
      a,
      (i) => (i === mid ? "hot" : found || i < lo || i >= hi ? "past" : ""),
      "Binary / " + n + " comparisons",
    );
    draw(html, message, race ? step === 15 : found || lo === hi);
  } else if (lab === "pairs") {
    const a = [3, 5, 3, 7, 9],
      seen = new Map(),
      budget = +input.value;
    let pair = null;
    for (let i = 0; i < step; i++) {
      let need = budget - a[i];
      if (seen.has(need)) {
        pair = [seen.get(need), i];
        break;
      }
      seen.set(a[i], i);
    }
    draw(
      cells(
        a,
        (i) =>
          pair?.includes(i) || i === step - 1 ? "hot" : i < step ? "past" : "",
        "Item prices",
      ) +
        cells(
          [...seen].map(([p, i]) => p + " → " + i),
          () => "",
          "Price → index",
        ),
      pair
        ? "Found " +
            a[pair[0]] +
            " + " +
            a[pair[1]] +
            " at indices " +
            pair.join(" and ")
        : step === a.length
          ? "No pair fits."
          : "Next price " + a[step] + ". Look for " + (budget - a[step]) + ".",
      !!pair || step === a.length,
    );
  } else if (lab === "stack") {
    const a = [...$("choice").value],
      stack = [],
      match = { "(": ")", "[": "]", "{": "}" };
    let error = "";
    for (let c of a.slice(0, step)) {
      if (match[c]) stack.push(match[c]);
      else if (c !== stack.at(-1)) {
        error = "Expected " + stack.at(-1) + " but found " + c;
        break;
      } else stack.pop();
    }
    draw(
      cells(
        a,
        (i) => (i === step - 1 ? "hot" : i < step ? "past" : ""),
        "Input",
      ) +
        cells(
          stack,
          (i) => (i === stack.length - 1 ? "hot" : ""),
          "Expected closers / top at right",
        ),
      error ||
        (step === a.length
          ? stack.length
            ? "Unfinished. Missing " + stack.slice().reverse().join("")
            : "Balanced. The stack is empty."
          : stack.length
            ? "Next closer must be " + stack.at(-1)
            : "Ready for an opening bracket."),
      !!error || step === a.length,
    );
  } else if (lab === "sort") {
    const a = [
      [5, 2, 4, 1, 6, 3],
      [1, 2, 3, 4, 5, 6],
      [6, 5, 4, 3, 2, 1],
    ][option];
    let moves = 0,
      j = 0,
      key;
    for (let i = 1; i <= step; i++) {
      key = a[i];
      j = i;
      while (j > 0 && a[j - 1] > key) {
        a[j] = a[j - 1];
        j--;
        moves++;
      }
      a[j] = key;
    }
    draw(
      cells(
        a,
        (i) => (i === j ? "hot" : i <= step ? "sorted" : ""),
        "Sorted prefix · " + (step + 1) + " / 6",
      ),
      (step
        ? "Inserted " + key + " at index " + j + ". "
        : "One card is already sorted. ") +
        "Total shifts: " +
        moves,
      step === 5,
    );
  } else if (lab === "graph") {
    const points = {
      A: [32, 94],
      B: [130, 36],
      C: [130, 152],
      D: [260, 36],
      E: [260, 152],
      F: [358, 94],
    };
    const edges = ["AB", "AC", "BD", "CE", "DE", "DF", "EF"].filter(
      (x) => !option || x !== "BD",
    );
    const queue = ["A"],
      parent = { A: null };
    let u;
    for (let i = 0; i < step; i++) {
      u = queue.shift();
      for (let edge of edges)
        if (edge.includes(u)) {
          const v = edge.replace(u, "");
          if (!(v in parent)) {
            parent[v] = u;
            queue.push(v);
          }
        }
    }
    const route = [];
    if (parent.F) for (let v = "F"; v; v = parent[v]) route.unshift(v);
    let svg =
      '<svg viewBox="0 0 390 190" role="img" aria-label="Station network">' +
      edges
        .map(
          ([a, b]) =>
            `<path d="M${points[a]}L${points[b]}" stroke="${route.join("").includes(a + b) ? "var(--coral)" : "var(--line)"}" stroke-width="3"/>`,
        )
        .join("") +
      Object.entries(points)
        .map(
          ([v, [x, y]]) =>
            `<g class="${v in parent ? "active" : ""}"><circle cx="${x}" cy="${y}" r="21" fill="${v in parent ? "var(--ink)" : "var(--bg)"}" stroke="${v === u ? "var(--coral)" : "var(--ink)"}" stroke-width="3"/><text x="${x}" y="${y + 6}">${v}</text></g>`,
        )
        .join("") +
      "</svg>";
    draw(
      svg +
        cells(queue, (i) => (i === 0 ? "hot" : ""), "Queue / front at left"),
      route.length
        ? "Shortest route: " + route.join(" → ")
        : "Next, expand " + queue[0] + ".",
      !!route.length,
    );
  } else {
    const n = +input.value,
      a = [1, 1];
    for (let i = 2; i <= step + 1; i++)
      a.push(blocked && i === 3 ? 0 : a[i - 1] + a[i - 2]);
    const j = a.length - 1;
    buttons[1].textContent = blocked ? "Open step 3" : "Block step 3";
    buttons[1].disabled = n < 3;
    draw(
      cells(
        Array.from({ length: n + 1 }, (_, i) => a[i] ?? "·"),
        (i) => (i === j ? "hot" : i < j ? "sorted" : ""),
        "Ways to reach steps 0 through " + n,
      ),
      (blocked && j === 3
        ? "Step 3 is blocked. "
        : j >= 2
          ? a[j - 2] + " + " + a[j - 1] + " = " + a[j] + ". "
          : "Base cases filled. ") +
        "Step " +
        j +
        " has " +
        a[j] +
        " route(s).",
      j === n,
    );
  }
}
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (i === 0) step++;
      else if (i === buttons.length - 1) {
        step = 0;
        blocked = false;
      } else if (lab === "index") step = 15;
      else {
        blocked = !blocked;
        step = 0;
      }
      render();
    }),
);
document.querySelectorAll("input,select").forEach(
  (el) =>
    (el.oninput = () => {
      step = 0;
      blocked = false;
      render();
    }),
);
render();
