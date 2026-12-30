(() => {
  const guess = document.getElementById("deliveryGuess");
  function showError() {
    const minutes = Number(guess.value);
    const error = Math.abs(minutes - 30);
    document.getElementById("deliveryMinutes").textContent = minutes;
    document.getElementById("absoluteMiss").textContent = "|30 − " + minutes + "| = " + error;
    document.getElementById("squaredMiss").textContent = error + "² = " + error ** 2;
  }
  guess.addEventListener("input", showError);
  showError();

  // Hours are centered at 3. The true trend is quadratic. The four
  // equally likely samples differ only in the middle observation.
  const hours = [-2, -1, 0, 1, 2];
  const samples = [-8, -4, 4, 8];
  const truth = x => 78 + 8 * x - 4 * x * x;
  const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
  function fit(kind, offset) {
    // For the symmetric five x values, mean(x²) = 2. Project the
    // center point's offset onto the constant and quadratic terms.
    if (kind === "line") return x => 70 + 8 * x + offset / 5;
    if (kind === "curve") return x => truth(x) + offset * (17 - 5 * x * x) / 35;
    return x => {
      const left = Math.min(1, Math.floor(x));
      const score = t => truth(t) + (t === 0 ? offset : 0);
      return score(left) + (x - left) * (score(left + 1) - score(left));
    };
  }
  const descriptions = {
    line: "All four guesses are low. Changing the group barely moves the line.",
    curve: "The average lands on 78. The four guesses stay closer together than when we join the dots.",
    dots: "The four guesses average 78. Each follows its own student’s score exactly."
  };
  const buttons = document.querySelectorAll("#fitStudy button[data-fit]");
  const plot = document.getElementById("practicePlot");
  const X = x => 304 + 119 * x;
  const Y = y => 274 - (y - 40) * 4.7;
  const format = n => Number(n.toFixed(2)).toString();
  function path(fn, style) {
    const points = Array.from({length: 81}, (_, i) => {
      const x = i / 20 - 2;
      return X(x) + "," + Y(fn(x));
    });
    return '<polyline class="' + style + '" points="' + points.join(" ") + '"/>';
  }
  function showFit(kind) {
    buttons.forEach(button => button.setAttribute("aria-pressed", button.dataset.fit === kind));
    const fits = samples.map(offset => fit(kind, offset));
    const guesses = fits.map(fn => fn(0));
    const average = mean(guesses);
    const variance = mean(guesses.map(n => (n - average) ** 2));
    let chart = '<text x="53" y="25">Quiz points</text>';
    for (let y = 40; y <= 90; y += 10) {
      chart += '<path d="M45 ' + Y(y) + 'H560" stroke="var(--track)"/>';
      chart += '<text x="8" y="' + (Y(y) + 6) + '">' + y + '</text>';
    }
    for (const h of hours) {
      chart += '<text text-anchor="middle" x="' + X(h) + '" y="299">' + (h + 3) + '</text>';
    }
    chart += '<text x="304" y="326" text-anchor="middle">Hours of practice</text>';
    chart += '<path d="M304 34V274" stroke="var(--line)"/>';
    for (const fn of fits) chart += path(fn, "fit-line");
    chart += path(truth, "true-line");
    for (const h of hours) {
      const offsets = h === 0 ? samples : [0];
      for (const error of offsets) {
        chart += '<circle cx="' + X(h) + '" cy="' + Y(truth(h) + error) + '" r="5" fill="var(--ink)"/>';
      }
    }
    for (const n of new Set(guesses)) {
      chart += '<circle cx="304" cy="' + Y(n) + '" r="6" fill="var(--blue)" stroke="var(--bg)" stroke-width="2"/>';
    }
    plot.innerHTML = chart;
    const rows = [
      ["Guesses at 3 hours", guesses.map(format).join(" · ")],
      ["Average guess", format(average)],
      ["Bias", format(average - truth(0)) + " points"],
      ["Variance", format(variance) + " points²"]
    ];
    document.getElementById("fitNumbers").innerHTML = rows.map(([name, value]) =>
      "<div><span>" + name + "</span><b>" + value + "</b></div>"
    ).join("");
    document.getElementById("fitExplanation").textContent = descriptions[kind];
  }
  for (const button of buttons) button.addEventListener("click", () => showFit(button.dataset.fit));
  showFit("line");
})();
