const $ = (id) => document.getElementById(id);
const lab = $("main").dataset.lab;
const buttons = [...document.querySelectorAll("main button")];
const value = (id) => Number($(id).value);
const fmt = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const box = (name, content, state = "") =>
  `<div class="unit ${state}"><small>${name}</small><b>${content}</b></div>`;
const flow = (...nodes) =>
  '<div class="flow">' +
  nodes.join('<span aria-hidden="true">→</span>') +
  "</div>";
const show = (html, note) => {
  $("map").innerHTML = html;
  $("note").textContent = note;
};
let step = 0,
  online = [true, true, true],
  stock = 12,
  cached = null,
  clock = 0,
  expires = 0,
  owner = "",
  results = {},
  backlog = 0,
  elapsed = 0,
  orders = 0;
const traces = [
  [
    "Browser",
    "Choose A12",
    "The browser sends a request to hold seat A12. The seat map only showed what was available when it loaded.",
  ],
  [
    "Gateway",
    "Route request",
    "The gateway picks a healthy API server. Any server can handle this request because the hold lives in shared storage.",
  ],
  [
    "Booking API",
    "Check seat",
    "The API asks the database to claim A12 if it is still available. A cached seat count cannot decide who wins.",
  ],
  [
    "Inventory",
    "A12 held",
    "One conditional update commits. A competing buyer will find the seat held and receive a conflict.",
  ],
  [
    "Order",
    "Confirmed",
    "After checkout succeeds, the service records the order and a pending ticket event together. The buyer can see the confirmation now.",
  ],
  [
    "Delivery",
    "Ticket sent",
    "A worker processes the event and sends the ticket. A slow mail provider no longer delays checkout.",
  ],
];
function trace() {
  const coords = [
    [88, 54],
    [322, 54],
    [322, 166],
    [88, 166],
    [88, 278],
    [322, 278],
  ];
  const wire = [
    "M165 54 H242",
    "M322 86 V131",
    "M245 166 H168",
    "M88 198 V243",
    "M165 278 H242",
  ];
  $("step").textContent = String(step + 1).padStart(2, "0") + " / 06";
  buttons[0].textContent = step === 5 ? "Replay ↺" : "Next step →";
  const svg = `<svg viewBox="0 0 410 332" role="img" aria-label="Booking flow, current step: ${traces[step][0]}"><defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
${wire.map((d, i) => `<path d="${d}" marker-end="url(#tip)" fill="none" stroke="${step > i ? "var(--coral)" : "var(--line)"}" stroke-width="2" stroke-dasharray="${step > i ? "none" : "4 3"}"/>`).join("")}
${coords.map(([x, y], i) => `<g transform="translate(${x} ${y})" class="${i === step ? "active" : ""}"><rect x="-76" y="-31" width="152" height="62"/><text y="-4">${traces[i][0]}</text><text y="16" class="caption">${i <= step ? traces[i][1] : "0" + (i + 1) + " / waiting"}</text></g>`).join("")}</svg>`;
  show(svg, traces[step][2]);
}
function render(action = -1) {
  document
    .querySelectorAll("input")
    .forEach(
      (input) =>
        (input.previousElementSibling.value = fmt(Number(input.value))),
    );
  if (lab === "index") {
    if (action === 0) step = (step + 1) % 6;
    trace();
    return;
  }
  if (lab === "traffic") {
    const reads = value("fans") * 4,
      rate = reads / value("windowSize"),
      busy = (rate * value("latency")) / 1000;
    show(
      flow(
        box("Total reads", fmt(reads)),
        box("Reads / s", fmt(rate)),
        box("In flight", fmt(busy), "highlight"),
      ) +
        '<div class="gauge"><i style="width:' +
        Math.min(100, rate / 60) +
        '%"></i></div><small>Demand against a 6,000 reads/s example limit</small>',
      rate > 6000
        ? fmt(rate - 6000) +
            " extra reads arrive every second. Without admission control, work piles up."
        : fmt(6000 - rate) +
            " reads/s of spare capacity at this average rate. A shorter burst could still exceed it.",
    );
    return;
  }
  if (lab === "routing") {
    if (action >= 0) online[action] = !online[action];
    const n = online.filter(Boolean).length,
      rate = value("rate"),
      load = n ? rate / n : 0;
    buttons
      .slice(0, 3)
      .forEach(
        (b, i) => (b.textContent = (online[i] ? "Stop " : "Start ") + "ABC"[i]),
      );
    show(
      '<div class="source">Balancer · ' +
        fmt(rate) +
        ' reads/s</div><div class="branches">' +
        online
          .map((on, i) =>
            box(
              "Server " + "ABC"[i],
              on ? fmt(load) + "/s" : "Offline",
              !on ? "offline" : load > 500 ? "alert" : "highlight",
            ),
          )
          .join("") +
        "</div>",
      !n
        ? "No healthy servers. Reject or queue incoming work."
        : load > 500
          ? fmt(rate - n * 500) +
            " reads per second exceed capacity. The busiest server can only finish 500."
          : "Each active server has " +
            fmt(500 - load) +
            " reads/s of spare capacity.",
    );
    return;
  }
  if (lab === "cache") {
    let note = "Read the count to fill the empty cache.";
    if (action === 0) {
      if (cached === null) {
        cached = stock;
        expires = clock + 30;
        note = "Miss. Read the database and cache the result for 30 seconds.";
      } else
        note =
          "Hit. The browser sees " +
          cached +
          " seats." +
          (cached !== stock
            ? " This cached value is stale."
            : " The count matches the database.");
    }
    if (action === 1) {
      stock--;
      note =
        "Sale committed. The database changed, but the cache was left alone.";
    }
    if (action === 2) {
      clock += 30;
      cached = null;
      note =
        "Time advanced. No cached value is valid now. The next read will miss.";
    }
    if (action === 3) {
      cached = null;
      note = "Entry removed. The next read will fetch the current count.";
    }
    buttons[1].disabled = stock === 0;
    show(
      flow(
        box("Clock", clock + " s"),
        box(
          "Cache",
          cached ?? "Empty",
          cached !== null && cached !== stock ? "alert" : "",
        ),
        box("Database", stock, "highlight"),
      ) +
        "<small>Cache lifetime left · " +
        (cached === null ? 0 : expires - clock) +
        " seconds</small>",
      note,
    );
    return;
  }
  if (lab === "storage") {
    const names = ["Mira", "Dev"];
    if (action >= 0) {
      const who = names[action];
      const wins = !owner || $("mode").value === "blind";
      results[who] = wins ? "Held" : "Conflict";
      if (wins) owner = who;
    }
    const done = Object.keys(results).length;
    names.forEach((name, i) => (buttons[i].disabled = !!results[name]));
    const duplicate = results.Mira === "Held" && results.Dev === "Held";
    show(
      flow(
        box("Mira", results.Mira || "Available"),
        box("A12 owner", owner || "None", duplicate ? "alert" : "highlight"),
        box("Dev", results.Dev || "Available"),
      ),
      duplicate
        ? "Both received success. The last writer replaced the first buyer’s hold."
        : done === 2
          ? "Only " +
            owner +
            " got a hold. The second update matched zero rows."
          : done
            ? owner + " holds A12. Let the other buyer try now."
            : "Both buyers read “available”. Choose who writes first.",
    );
    return;
  }
  if (lab === "queues") {
    if (action === 2) {
      $("jobs").value = 0;
      render();
      return;
    }
    const seconds = [10, 60][action] || 0,
      rate = value("jobs"),
      capacity = value("workers") * 5;
    backlog = Math.max(0, backlog + (rate - capacity) * seconds);
    elapsed += seconds;
    show(
      flow(
        box("Arrivals", rate + "/s"),
        box("Waiting", fmt(backlog), backlog ? "alert" : "highlight"),
        box("Capacity", capacity + "/s"),
      ) +
        '<div class="queue">' +
        Array.from(
          { length: Math.min(60, Math.ceil(backlog / 10)) },
          () => "<i></i>",
        ).join("") +
        "</div><small>Each block represents up to 10 jobs · first 600 shown</small>",
      "At " +
        elapsed +
        " s • " +
        (rate > capacity
          ? "Backlog grows by " + (rate - capacity) + " jobs/s."
          : !backlog
            ? "No backlog."
            : capacity === rate
              ? "Backlog stays constant."
              : "Allow " +
                fmt(backlog / (capacity - rate)) +
                " seconds to drain at this rate."),
    );
    return;
  }
  if (lab === "retries") {
    if (action === 0 || action === 2) orders++;
    buttons[0].disabled = orders > 0;
    buttons[1].disabled = buttons[2].disabled = !orders;
    buttons[2].disabled = orders >= 2 || !orders;
    show(
      flow(
        box(
          "Browser",
          action === 0
            ? "Timeout"
            : action === 1
              ? "B17"
              : action === 2
                ? "B18"
                : "Ready",
        ),
        box("Orders", orders, orders === 2 ? "alert" : "highlight"),
        box("Tickets left", 2 - orders),
      ),
      [
        "B17 committed, but the browser never received its ID. Choose a retry strategy.",
        "Original key found. Replay B17 without changing inventory. Any additional order still exists.",
        "A new key created B18. The customer now owns two tickets.",
      ][action] || "The customer wants one general admission ticket.",
    );
  }
}
buttons.forEach(
  (button, i) =>
    (button.onclick = () => {
      if (i === buttons.length - 1) {
        step = 0;
        online = [true, true, true];
        stock = 12;
        cached = null;
        clock = expires = backlog = elapsed = orders = 0;
        owner = "";
        results = {};
        document
          .querySelectorAll("input")
          .forEach((el) => (el.value = el.defaultValue));
        if ($("mode")) $("mode").selectedIndex = 0;
        render();
      } else render(i);
    }),
);
document
  .querySelectorAll("input")
  .forEach((input) => (input.oninput = () => render()));
if ($("mode"))
  $("mode").onchange = () => {
    owner = "";
    results = {};
    render();
  };
render();
