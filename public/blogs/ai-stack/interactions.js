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
        : "Weights fit within 16 GB. Allow extra space for the runtime and cache.",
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
  watch(["billInput", "billOutput", "billRequests"], () => {
    const input = +$("billInput").value;
    const output = +$("billOutput").value;
    const requests = +$("billRequests").value;
    const inputCost = input * requests / 1e6;
    const outputCost = output * requests * 4 / 1e6;
    set("billInputValue", input.toLocaleString("en-US"));
    set("billOutputValue", output.toLocaleString("en-US"));
    set("billRequestsValue", requests.toLocaleString("en-US"));
    set("billPromptCost", "$" + inputCost.toFixed(2));
    set("billReplyCost", "$" + outputCost.toFixed(2));
    set("billTotal", "Estimated daily cost of $" + (inputCost + outputCost).toFixed(2));
  });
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
  if ($("wageData")) {
    const all = JSON.parse($("wageData").textContent);
    const sample = [[74,562],[100,650],[114,1081]];
    const num = v => v.toLocaleString("en-US",{maximumFractionDigits:2});
    const money = v => (v<0?"−":"")+"$"+num(Math.abs(v));
    function fit(rows) {
      const avg = col => rows.reduce((a,r)=>a+r[col],0)/rows.length;
      const x=avg(0), y=avg(1);
      const w=rows.reduce((a,r)=>a+(r[0]-x)*(r[1]-y),0)/rows.reduce((a,r)=>a+(r[0]-x)**2,0);
      return [w,y-w*x];
    }
    const model=fit(all);
    function plot(id,rows,params,iq) {
      const canvas=$(id), c=canvas.getContext("2d"), H=canvas.height;
      const mini=rows===sample;
      const min=mini?Math.min(0,Math.floor((params[0]*60+params[1])/500)*500):0;
      const max=mini?Math.max(1500,Math.ceil((params[0]*130+params[1])/500)*500):3200;
      const X=x=>94+(x-(mini?60:45))*565/(mini?70:115);
      const Y=y=>H-62-(y-min)*(H-112)/(max-min);
      const line=(x,y,a,b,color,width=2)=>{
        c.beginPath(); c.strokeStyle=color;c.lineWidth=width;
        c.moveTo(x,y);c.lineTo(a,b);c.stroke();
      };
      const dot=(x,y,r,color)=>{
        c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
      };
      c.clearRect(0,0,700,H);
      c.font="23px Arial";c.fillStyle="#eee";c.textAlign="left";
      c.fillText("Monthly pay · 1980 dollars",94,29);
      c.textAlign="right";
      for(let y=min;y<=max;y+=mini?500:1000){
        c.fillText(money(y),84,Y(y)+7);
        line(94,Y(y),679,Y(y),"#404040",1);
      }
      c.textAlign="center";
      for(const x of mini?[74,100,114]:[50,70,90,110,130,145,160])c.fillText(x,X(x),H-34);
      c.fillText("IQ score",375,H-7);
      c.save();c.beginPath();c.rect(94,42,585,H-98);c.clip();
      if(params){
        const [w,b]=params, at=x=>Y(x*w+b);
        const start=mini?60:50,end=mini?130:145;
        line(X(start),at(start),X(end),at(end),"#fff",3);
        if(mini){
          for(const [x,y] of rows){
            line(X(x),Y(y),X(x),at(x),"#ffa766",5);
            dot(X(x),at(x),7,"white");
          }
        }else{
          c.setLineDash([6,5]);
          line(X(145),at(145),X(160),at(160),"#fff");
          line(X(iq),Y(0),X(iq),at(iq),"#ffb976");
          line(94,at(iq),X(iq),at(iq),"#ffb976");
          c.setLineDash([]);
        }
      }
      for(const [x,y] of rows)dot(X(x),Y(y),mini?9:3.6,mini?"#8ecfff":"#90cfff80");
      if(iq)dot(X(iq),Y(iq*params[0]+params[1]),10,"#ffb976");
      c.restore();
    }
    plot("payCloud",all);
    function draw(w,b,fitted=false){
      plot("regressionPlot",sample,[w,b]);
      set("slopeValue",money(w));set("biasValue",money(b));
      const squares=sample.map(([x,y])=>(y-x*w-b)**2);
      const total=squares.reduce((a,b)=>a+b,0);
      const guess=w*100+b;
      set("workerError","y − ŷ = $650 − "+(guess<0?"("+money(guess)+")":money(guess))+" = "+money(650-guess));
      $("payRows").innerHTML="<b>IQ</b><b>Pay</b><b>Guess</b><b>Gap²</b>"+sample.map(([x,y],i)=>
        [x,y,num(w*x+b),num(squares[i])].map(n=>'<span class="'+(i===1?'pay-focus':'')+'">'+n+'</span>').join("")
      ).join("");
      set("lineLoss","Loss = ("+squares.map(num).join(" + ")+") ÷ 3 ≈ "+num(total/3));
      set("fitNote",fitted?"Best fit for these three dots. The line can miss every dot and still have the lowest loss.":"Try to lower the loss. Then press Fit these 3.");
    }
    watch(["slope","bias"],()=>draw(+$("slope").value,+$("bias").value));
    function change(w,b,fitted){
      $("slope").value=w;$("bias").value=b;draw(w,b,fitted);
    }
    $("fitLine").onclick=()=>change(...fit(sample),true);
    $("resetLine").onclick=()=>change(8,100,false);
    watch(["myIQ"],()=>{
      const x=+$("myIQ").value;
      plot("payFit",all,model,x);
      set("iqValue",x);
      set("myGuess","ŷ ≈ "+model[0].toFixed(4)+" × "+x+" + "+num(model[1])+" ≈ "+money(Math.round(model[0]*x+model[1]))+" / month");
      set("iqNote",x>145?"No worker here scored above 145. The dashed line extends the pattern beyond the data, so this guess is less reliable.":"Follow the orange guide up to the line, then left to read the estimate. Individual pay varies widely.");
    });
  }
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
