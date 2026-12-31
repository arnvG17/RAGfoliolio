(() => {
  const el = id => document.getElementById(id);
  const fmt = n => n.toFixed(2);
  const percent = n => (n * 100).toFixed(1) + "%";
  const vector = row => "[" + row.map(fmt).join(", ") + "]";

  function choices(id, change) {
    const buttons = [...el(id).querySelectorAll("button")];
    buttons.forEach((button, index) => {
      button.onclick = () => {
        buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
        change(index);
      };
    });
  }

  choices("guess", index => {
    el("guess-result").textContent = (index === 2 ? "Correct. " : "The page continues with “ Post”. ") +
      "The model gave the observed token (ID 3962) only 4%. Its loss is −ln(0.04) ≈ 3.22. Giving it more probability would lower that loss.";
  });

  const tokens = [
    ["|", 91, [0.3, -0.4, 0.1, 0.2]],
    ["View", 860, [0.8, 0.2, -0.6, 0.1]],
    ["ing", 287, [-0.5, 0.6, 0.2, 0.9]],
    ["␣Single", 11579, [0.4, -0.1, -0.3, 0.7]],
    ["␣Post", 3962, [0.7, 0.4, -0.2, -0.3]],
  ];
  el("lookup").innerHTML = tokens.map(([word, id]) =>
    `<button>${word}<small>${id}</small></button>`).join("");
  choices("lookup", index => {
    const [, id, row] = tokens[index];
    el("embedding").innerHTML = `<strong>Row ${id}</strong> ${vector(row)}`;
  });
  el("lookup").children[1].click();

  function showOffset() {
    const fraction = el("distance").valueAsNumber / 100;
    el("move-line").style.transform = `scale(${fraction})`;
    el("move-dot").style.setProperty("--x", 4 + fraction);
    el("move-dot").style.setProperty("--y", 1 + 2 * fraction);
    const result = vector([4 + fraction, 1 + 2 * fraction]);
    el("analogy").textContent = `[4, 1] + ${fmt(fraction)} × [1, 2] = ${result}` +
      (fraction === 1 ? " · jumped" : "");
  }
  el("distance").oninput = showOffset;
  showOffset();

  const replies = [
    "One possible continuation is “User: And what about subtraction?” The base model has continued the transcript by writing another question.",
    "Assistant: “2 × 2 is also 4. You have two groups of two.” The model has taken the assistant’s turn and answered the follow-up.",
  ];
  choices("behavior", index => { el("response").textContent = replies[index]; });
  el("behavior").firstElementChild.click();
  choices("attempts", index => {
    el("reward").textContent = [
      "Reward 0. Three apples at $2.60 plus $4 for oranges gives $11.80. The fruits have different prices.",
      "Reward 1. Three apples at $3 plus $4 for oranges gives exactly $13.",
      "Reward 0. The $9 pays for all three apples. At $9 each the total would be $31.",
    ][index];
  });

  // Row vectors multiply matrices stored in input × output order.
  const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const project = (x, weights) => weights[0].map((_, j) =>
    x.reduce((sum, value, i) => sum + value * weights[i][j], 0));
  function normalize(row) {
    const center = el("norm").value === "LayerNorm"
      ? row.reduce((sum, v) => sum + v, 0) / row.length : 0;
    const centered = row.map(v => v - center);
    const divisor = Math.sqrt(dot(centered, centered) / row.length + 1e-5);
    return centered.map(v => v / divisor);
  }
  function softmax(scores) {
    const peak = Math.max(...scores);
    const exp = scores.map(v => Math.exp(v - peak));
    const total = exp.reduce((sum, v) => sum + v, 0);
    return exp.map(v => v / total);
  }

  const embeddings = {river: [1, 0, 0.1], savings: [0, 1, 0.1], bank: [0.1, 0.1, 1]};
  const Wq = [[0, 0.2], [0, -0.2], [1, 0]];
  const Wk = [[1, 0.4], [1, -0.4], [0, 0]];
  const Wv = [[1, 0], [0, 1], [0, 0]];
  const Wo = [[0.8, 0, 0], [0, 0.8, 0]];
  const up = [[1, 0, -1, 0], [0, 1, 0, -1], [0.1, 0.1, 0, 0]];
  const down = [[0.5, 0, 0], [0, 0.5, 0], [0, 0.2, 0], [0.2, 0, 0]];
  const endings = ["eroded", "closed", "changed"];
  const initialHead = () => [[0.8, -0.2, 0], [-0.2, 0.8, 0], [0.1, 0.1, 0.2]];
  let head = initialHead();
  let updates = 0;
  let context = 0;
  let stage = 0;
  const stages = ["Embedding", "Normalize", "Q, K, V", "Attention", "Projection", "MLP", "Output"];

  function compute() {
    const first = context === 0 ? "river" : "savings";
    const input = [embeddings[first], embeddings.bank];
    const X = input.map(normalize);
    const Q = X.map(x => project(x, Wq));
    const K = X.map(x => project(x, Wk));
    const V = X.map(x => project(x, Wv));
    const scores = Q.map((q, i) => K.map((k, j) =>
      j > i ? -Infinity : dot(q, k) / Math.sqrt(k.length)));
    const weights = scores.map(softmax);
    const mix = project(weights[1], V);
    const delta = el("mute").checked ? [0, 0, 0] : project(mix, Wo);
    const residual = add(input[1], delta);
    const norm = normalize(residual);
    const hidden = project(norm, up).map(v => Math.max(0, v));
    const mlp = project(hidden, down);
    const final = normalize(add(residual, mlp));
    const logits = head.map(row => dot(final, row));
    return {first, input, X, Q, K, V, scores, weights, mix, delta, residual,
      norm, hidden, mlp, final, logits, probs: softmax(logits)};
  }

  function strip(label, values) {
    return `<div class="strip"><span>${label}</span><div>${values.map(v =>
      `<i class="${v < 0 ? "negative" : ""}" style="--amount:${Math.min(70, 8 + Math.abs(v) * 30)}%">${fmt(v)}</i>`
    ).join("")}</div></div>`;
  }
  function bars(probs, labels = endings) {
    return probs.map((p, i) => `<div class="prob"><span>${labels[i]}</span>
      <div><i style="width:${percent(p)}"></i></div><span>${percent(p)}</span></div>`).join("");
  }
  // Each target competes with one alternative whose logit stays at zero.
  let replyScores;
  function renderReply() {
    const probs = replyScores.map(score => softmax([score, 0])[0]);
    const loss = -probs.reduce((sum, p) => sum + Math.log(p), 0) / probs.length;
    el("sft-bars").innerHTML = bars(probs, ["4", "⟨end⟩"]);
    el("sft-result").textContent = `Mean loss over the two assistant tokens · ${loss.toFixed(4)}`;
  }
  el("sft-train").onclick = () => {
    replyScores = replyScores.map(score => score + (1 - softmax([score, 0])[0]) / 2);
    renderReply();
  };
  el("sft-reset").onclick = () => {
    replyScores = [-0.6, -1.2];
    renderReply();
  };
  el("sft-reset").click();
  function matrices(items) {
    return '<details><summary>Inspect weights</summary>' + items.map(([name, rows]) =>
      `<div class="weights"><b>${name}</b><code>${rows.map(vector).join("<br>")}</code></div>`
    ).join("") + "</details>";
  }

  el("route").innerHTML = stages.map(name => `<button>${name}</button>`).join("");
  function render() {
    const t = compute();
    const name = el("norm").value;
    const pages = [
      ["Two tokens, two rows", "Swap the first word. The starting row for “bank” stays the same. Blue cells are positive and coral cells are negative.",
        strip(t.first, t.input[0]) + strip("bank", t.input[1])],
      [name + " before attention", "Rescale each row separately. Here the learned scale is one and bias is zero. Compare the two normalization choices below.",
        strip(t.first, t.X[0]) + strip("bank", t.X[1])],
      ["Create queries, keys and values", "Multiply each three-number row by a 3 × 2 matrix. The query for “bank” will be compared with both keys.",
        strip("Q · bank", t.Q[1]) + t.K.map((key, i) =>
          strip("K · " + (i ? "bank" : t.first), key) + strip("V · " + (i ? "bank" : t.first), t.V[i])).join("") +
          matrices([["WQ", Wq], ["WK", Wk], ["WV", Wv]])],
      ["How much comes from each word?", "Read across each row. The first word can only see itself. For “bank”, the two scaled dot products are " +
        t.scores[1].map(fmt).join(" and ") + ". Softmax turns them into the shares below.",
        `<table><thead><tr><th>Query ↓</th><th>${t.first}</th><th>bank</th></tr></thead>
        <tbody><tr><th>${t.first}</th><td>100%</td><td>Masked</td></tr>
        <tr><th>bank</th>${t.weights[1].map(w => `<td style="--amount:${w * 65}%">${percent(w)}</td>`).join("")}</tr></tbody></table>` +
        strip("Weighted V", t.mix) +
        `<details><summary>Work through the products</summary>
        <p class="calculation">For “bank”, divide each query–key dot product by √2. Values here are rounded.</p>
        ${t.K.map((key, i) => `<p class="calculation">${i ? "bank" : t.first} ·
          (${fmt(t.Q[1][0])} × ${fmt(key[0])} + ${fmt(t.Q[1][1])} × ${fmt(key[1])}) / √2 ≈ ${fmt(t.scores[1][i])}</p>`).join("")}
        <p class="calculation">Softmax → ${vector(t.weights[1])}</p>
        <p class="calculation">${fmt(t.weights[1][0])} × ${vector(t.V[0])} + ${fmt(t.weights[1][1])} × ${vector(t.V[1])} ≈ ${vector(t.mix)}</p>
        </details>`],
      ["Add context to “bank”", el("mute").checked
        ? "Attention is bypassed. The update is zero, so only the original embedding passes through."
        : "The attention head returns two numbers. The output projection turns them into three so we can add the update to the original embedding.",
        strip("Original", t.input[1]) + strip("Update", t.delta) + strip("Sum", t.residual) + matrices([["WO", Wo]])],
      ["Transform the features at one position", "Normalize again. Expand from three to four coordinates, use ReLU to zero negative values, then project down to three and add the residual.",
        strip(name, t.norm) + strip("After ReLU", t.hidden) + strip("MLP update", t.mlp) + strip("Sum", add(t.residual, t.mlp)) +
        matrices([["Up", up], ["Down", down]])],
      ["Which ending is most likely?", "Normalize the sum, then take its dot product with each output row. Softmax converts the three logits to the probabilities below.",
        strip("Final vector", t.final) + strip("Logits", t.logits) + bars(t.probs) +
        matrices(endings.map((word, i) => [word, [head[i]]]))],
    ];
    const [title, copy, figure] = pages[stage];
    el("view").innerHTML = `<h3>${title}</h3><p>${copy}</p>${figure}`;
    [...el("route").children].forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === stage)));
    el("prev").disabled = stage === 0;
    el("next").disabled = stage === stages.length - 1;
    el("position").textContent = (stage + 1) + " / " + stages.length;
    const best = t.probs.indexOf(Math.max(...t.probs));
    el("prediction").textContent = `Top prediction · ${t.first} bank → ${endings[best]} (${percent(t.probs[best])})`;
    el("training-prompt").textContent = `The training text reads “${t.first} bank ${endings[context]}”. The target is “${endings[context]}”.`;
    el("loss-bars").innerHTML = bars(t.probs);
    el("loss-readout").textContent = `Steps ${updates} · Loss ${(-Math.log(t.probs[context])).toFixed(4)} · Target row ${vector(head[context])}`;
  }
  choices("contexts", index => { context = index; render(); });
  choices("route", index => { stage = index; render(); });
  el("next").onclick = () => { stage++; render(); };
  el("prev").onclick = () => { stage--; render(); };
  el("norm").onchange = el("mute").onchange = render;
  el("train").onclick = () => {
    const {probs, final} = compute();
    head = head.map((row, i) => row.map((weight, j) =>
      weight - 0.15 * (probs[i] - Number(i === context)) * final[j]));
    updates++;
    render();
  };
  el("reset-head").onclick = () => { head = initialHead(); updates = 0; render(); };
  render();
})();
