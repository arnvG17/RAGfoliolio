function initInteractions() {
  const $ = (id) => document.getElementById(id),
    set = (id, v) => {
      if ($(id)) $(id).textContent = v;
    };
  function watch(ids, fn) {
    if (ids.every((id) => $(id))) {
      ids.forEach((id) => $(id).addEventListener("input", fn));
      fn();
    }
  }
  watch(["power", "hours", "pue"], () => {
    const p = +$("power").value,
      h = +$("hours").value,
      e = +$("pue").value / 100;
    set("powerValue", p + " kW");
    set("hoursValue", h + " hours");
    set("pueValue", e.toFixed(2));
    set("itEnergy", (p * h).toLocaleString() + " kWh");
    set(
      "facilityEnergy",
      (p * h * e).toLocaleString(undefined, { maximumFractionDigits: 1 }) +
        " kWh",
    );
  });
  watch(["param", "bits"], () => {
    let p = +$("param").value,
      b = [4, 8, 16, 32][+$("bits").value],
      w = (p * b) / 8;
    set("paramValue", p + "B");
    set("bitsValue", b + "-bit");
    set("weightSize", w.toFixed(w % 1 ? 2 : 0) + " GB");
    $("weightMeter").style.width = Math.min((w / 16) * 100, 100) + "%";
    set(
      "weightNote",
      w > 16
        ? "Weights alone exceed 16 GB."
        : "Weights alone fit within 16 GB; runtime overhead may not.",
    );
  });
  if ($("trainStep")) {
    let w = 0.2,
      n = 0;
    const draw = () => {
      const pred = 2 * w,
        err = pred - 1;
      set("trainWeight", w.toFixed(4));
      set("trainPred", pred.toFixed(4));
      set("trainLoss", ((err * err) / 2).toFixed(6));
      set("trainGrad", (2 * err).toFixed(4));
      set("rateValue", (+$("rate").value / 100).toFixed(2));
      set("steps", n);
    };
    $("trainStep").onclick = () => {
      w -= (+$("rate").value / 100) * 2 * (2 * w - 1);
      n++;
      draw();
    };
    $("trainReset").onclick = () => {
      w = 0.2;
      n = 0;
      draw();
    };
    $("rate").oninput = draw;
    draw();
  }
  if ($("kvNext")) {
    const tokens = [
      "The",
      "cat",
      "sat",
      "on",
      "the",
      "mat",
      ".",
      "It",
      "was",
      "warm",
      ".",
    ];
    let n = 5;
    const draw = () => {
      $("kvTokens").replaceChildren(
        ...tokens.slice(0, n).map((t, i) => {
          const e = document.createElement("span");
          e.className = "token" + (i === n - 1 && n > 5 ? " new" : "");
          e.textContent = t;
          return e;
        }),
      );
      set("kvCount", n);
      set("kvPairs", n * 28);
      $("kvNext").disabled = n === tokens.length;
    };
    $("kvNext").onclick = () => {
      if (n < tokens.length) n++;
      draw();
    };
    $("kvReset").onclick = () => {
      n = 5;
      draw();
    };
    draw();
  }
  const points = [
    [0.7, 1.4],
    [1.4, 2.8],
    [2.1, 2.5],
    [3.0, 4.1],
    [3.6, 4.4],
    [4.3, 4.9],
    [5.1, 6.6],
    [5.8, 6.0],
    [6.5, 7.5],
    [7.4, 8.0],
    [8.2, 9.2],
    [9.1, 9.6],
  ];
  function frame(canvas, maxX = 10, maxY = 11) {
    const c = canvas.getContext("2d"),
      W = canvas.width,
      H = canvas.height,
      left = 45,
      right = W - 22,
      top = 18,
      bottom = H - 37;
    const X = (x) => left + (x / maxX) * (right - left),
      Y = (y) => bottom - (y / maxY) * (bottom - top);
    c.clearRect(0, 0, W, H);
    c.strokeStyle = "#3e3e3e";
    c.fillStyle = "#aaa";
    c.font = "13px Arial";
    c.lineWidth = 1;
    for (let i = 0; i <= maxX; i += 2) {
      c.beginPath();
      c.moveTo(X(i), top);
      c.lineTo(X(i), bottom);
      c.stroke();
      c.fillText(i, X(i) - 4, bottom + 18);
    }
    for (let i = 0; i <= maxY; i += 2) {
      c.beginPath();
      c.moveTo(left, Y(i));
      c.lineTo(right, Y(i));
      c.stroke();
      c.fillText(i, left - 22, Y(i) + 4);
    }
    c.strokeStyle = "#b6b6b6";
    c.beginPath();
    c.moveTo(left, top);
    c.lineTo(left, bottom);
    c.lineTo(right, bottom);
    c.stroke();
    c.fillStyle = "#ccc";
    c.fillText("x", right - 7, bottom + 31);
    c.fillText("y", 15, top + 1);
    return { c, X, Y, left, right, top, bottom };
  }
  watch(["slope", "bias"], () => {
    let w = +$("slope").value / 100,
      b = +$("bias").value / 100;
    const f = frame($("regressionPlot"));
    const { c, X, Y, left, right, top, bottom } = f;
    c.save();
    c.beginPath();
    c.rect(left, top, right - left, bottom - top);
    c.clip();
    c.strokeStyle = "#888";
    c.setLineDash([5, 5]);
    points.forEach(([x, y]) => {
      c.beginPath();
      c.moveTo(X(x), Y(y));
      c.lineTo(X(x), Y(w * x + b));
      c.stroke();
    });
    c.setLineDash([]);
    c.strokeStyle = "#f5f5f5";
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(X(0), Y(b));
    c.lineTo(X(10), Y(w * 10 + b));
    c.stroke();
    c.fillStyle = "#bbb";
    points.forEach(([x, y]) => {
      c.beginPath();
      c.arc(X(x), Y(y), 5, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();
    set("slopeValue", w.toFixed(2));
    set("biasValue", b.toFixed(2));
    set(
      "lineEquation",
      "y = " +
        w.toFixed(2) +
        "x " +
        (b < 0 ? "− " : "+ ") +
        Math.abs(b).toFixed(2),
    );
    set(
      "lineLoss",
      (
        points.reduce((s, [x, y]) => s + (w * x + b - y) ** 2, 0) /
        points.length
      ).toFixed(3),
    );
  });
  if ($("fitLine")) {
    $("fitLine").onclick = () => {
      const n = points.length,
        mx = points.reduce((s, p) => s + p[0], 0) / n,
        my = points.reduce((s, p) => s + p[1], 0) / n,
        w =
          points.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) /
          points.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
      $("slope").value = Math.round(w * 100);
      $("bias").value = Math.round((my - w * mx) * 100);
      $("slope").dispatchEvent(new Event("input"));
    };
    $("resetLine").onclick = () => {
      $("slope").value = 80;
      $("bias").value = 100;
      $("slope").dispatchEvent(new Event("input"));
    };
  }
  const classData = [
    [0.8, 1.3, 0],
    [2, 2.2, 0],
    [1.5, 3.1, 0],
    [3.8, 1.1, 0],
    [2.9, 2.8, 0],
    [4.3, 1.7, 0],
    [4.2, 4.4, 1],
    [5.1, 2.9, 1],
    [6.2, 4.1, 1],
    [7.4, 5.3, 1],
    [4.9, 6.2, 1],
    [3.8, 6, 1],
  ];
  watch(["boundary"], () => {
    const b = +$("boundary").value / 10;
    const { c, X, Y, left, right, top, bottom } = frame($("classPlot"), 10, 10);
    c.save();
    c.beginPath();
    c.rect(left, top, right - left, bottom - top);
    c.clip();
    c.strokeStyle = "#dfdfdf";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(X(0), Y(b));
    c.lineTo(X(b), Y(0));
    c.stroke();
    classData.forEach(([x, y, k]) => {
      c.fillStyle = k ? "#efefed" : "#818181";
      c.beginPath();
      if (k) c.rect(X(x) - 5, Y(y) - 5, 10, 10);
      else c.arc(X(x), Y(y), 5, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();
    set("boundaryValue", b.toFixed(1));
    set(
      "classAcc",
      Math.round(
        (100 * classData.filter(([x, y, k]) => +(x + y >= b) === k).length) /
          classData.length,
      ) + "%",
    );
  });
  watch(["logit"], () => {
    const z = +$("logit").value / 10,
      exp = [z, 0.5, -0.5].map(Math.exp),
      sum = exp.reduce((a, b) => a + b, 0);
    set("logitValue", z.toFixed(1));
    ["A", "B", "C"].forEach((v, i) => {
      const p = (100 * exp[i]) / sum;
      $("p" + v).style.width = p + "%";
      set("p" + v + "V", p.toFixed(1) + "%");
    });
  });
  if ($("traceNext")) {
    const trace = [
      ["USER", "What is 17 × 23?"],
      [
        "ASSISTANT → TOOL CALL",
        '{"name":"calculator","arguments":{"a":17,"b":23,"operation":"multiply"}}',
      ],
      [
        "HARNESS",
        "Validate tool and arguments, confirm permission, execute the calculator.",
      ],
      ["TOOL RESULT", '{"result":391}'],
      ["ASSISTANT", "17 × 23 = 391."],
    ];
    let n = 0;
    const draw = () => {
      set("traceRole", trace[n][0]);
      set("traceBody", trace[n][1]);
      set("traceCount", n + 1);
      $("traceNext").disabled = n === trace.length - 1;
    };
    $("traceNext").onclick = () => {
      if (n < trace.length - 1) n++;
      draw();
    };
    $("traceReset").onclick = () => {
      n = 0;
      draw();
    };
    draw();
  }
  watch(["positions"], () => {
    let n = +$("positions").value;
    set("positionsValue", n.toLocaleString());
    set("kvSize", ((n * 56) / 1024).toFixed(2) + " MiB");
    $("usageBar").style.width = (n / 4096) * 100 + "%";
  });
}
initInteractions();
