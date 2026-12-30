(() => {
  const $ = id => document.getElementById('gh'+id);
  const x = [1, .5];
  // First two rows represent 1 and 7. Eight other digits start with
  // zero connections and a fixed -2 bias. All ten participate in softmax.
  const W = [[.5,1],[1,0],[.5,-2]];
  const V = [[-.5,1.5,.5],[.5,0,-.5],...Array.from({length:8},()=>[0,0,0])];
  const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
  function forward(w,v) {
    const z=w.map(row=>dot(row,x));
    const h=z.map(t=>Math.max(0,t));
    const scores=v.map((row,i)=>dot(row,h)+(i<2?0:-2));
    const total=scores.reduce((s,t)=>s+Math.exp(t),0);
    const probs=scores.map(t=>Math.exp(t)/total);
    return {z,h,scores,probs,p:probs[1],loss:-Math.log(probs[1])};
  }
  const first=forward(W,V);
  const ds=first.probs.map((p,k)=>p-Number(k===1));
  const dh=first.h.map((_,j)=>ds.reduce((s,g,k)=>s+V[k][j]*g,0));
  const dz=dh.map((g,j)=>first.z[j]>0?g:0);
  const grad=(a,b)=>a.map(g=>b.map(t=>t*g));
  const dw=grad(dz,x), dv=grad(ds,first.h);
  const update=(a,g)=>a.map((row,i)=>row.map((w,j)=>w-.2*g[i][j]));
  const nextW=update(W,dw), nextV=update(V,dv);
  const after=forward(nextW,nextV);
  const fmt=n=>String(+n.toFixed(3)).replace('-','−');
  const pct=p=>(100*p).toFixed(1)+'%';
  const stages=[
    ["Forward","Read the top stroke",
      "One square is twice as bright as the other. The arrows tell us how much each counts.",
      'A = 1 × 0.5 + 0.5 × 1 = 1',
      "A adds up the two clues and sends 1 forward."],
    ["Forward","Three ways to read the same ink",
      "B ignores gray. Gray lowers C’s score enough to switch C off.",
      'B = 1 × 1 + 0.5 × 0 = 1\nC = 0.5 − 1 = −0.5 → 0',
      "Only A and B pass a signal on."],
    ["Forward","The model picks 1",
      "The same clues count differently for each digit. Right now, 1 has the higher score.",
      'Digit 1: −0.5 + 1.5 + 0 = 1\nDigit 7: 0.5 + 0 + 0 = 0.5',
      "The label on our picture says 7."],
    ["Loss","How far off are we?",
      "The correct answer gets only 30.3%. Giving 7 a larger share would lower the loss.",
      'Loss = −ln(probability of 7)\n−ln('+fmt(first.p)+') ≈ '+fmt(first.loss),
      "We’ll trace that penalty back through the arrows."],
    ["Backward","Start with the two guesses",
      "A little less support for 1 and a little more for 7 would help.",
      'Digit 1: 0.499 − 0 = +0.499\nDigit 7: 0.303 − 1 = −0.697',
      "A plus sign means turn the score down. A minus sign means turn it up."],
    ["Backward","Both clues point back to A",
      "A stronger signal from A hurts the case for 1 and helps the case for 7.",
      'Via 1: +0.499 × (−0.5) ≈ −0.249\nVia 7: −0.697 × 0.5 ≈ −0.349\nSlope at A ≈ '+fmt(dz[0]),
      "Both effects lower the loss, so we add them."],
    ["Backward","Which weight matters more?",
      "The white pixel is twice as bright. A small change to its weight has twice the effect.",
      'White: '+fmt(dz[0])+' × 1 = '+fmt(dw[0][0])+'\nGray: '+fmt(dz[0])+' × 0.5 ≈ '+fmt(dw[0][1]),
      "C stayed off, so its incoming weights get no push this time."],
    ["Update","Adjust the weights",
      "A stronger signal helps. Increase the white pixel’s weight from 0.5 to about 0.62.",
      '0.5 − 0.2 × ('+fmt(dw[0][0])+') ≈ '+fmt(nextW[0][0]),
      "Use the same guess to work out all the changes, then apply them together."],
    ["Check","Try the same 7 again",
      "The pixels stayed the same. The weights changed.",
      'Probability of 7: '+pct(first.p)+' → '+pct(after.p)+'\nLoss: '+fmt(first.loss)+' → '+fmt(after.loss),
      "7 now has the highest score."]
  ];
  // V[1][0] connects A to 7. A = 1 for this picture.
  function probe(weight){
    const v=V.map(row=>row.slice());
    v[1][0]=weight;
    const state=forward(W,v);
    return {...state,slope:(state.p-1)*state.h[0]};
  }
  const pictureBytes=atob(window.digitLabData.test);
  paintDigit($('Digit'), 7);
  function comparison(id,states){
    $(id).innerHTML=states.map(([label,state])=>
      '<div class="gh-result">'+label+' · P(7) '+pct(state.p)+' · Loss '+fmt(state.loss)+
      '<div><i style="width:'+100*state.p+'%"></i></div></div>'
    ).join('');
  }
  comparison('Compare',[['Guess A',first],['Guess B',probe(3)]]);
  comparison('Results',[['Before',first],['After',after]]);
  // The shared cue has strength 1 in both teaching examples.
  // Only the connection from this clue to 7 changes. The rest stay fixed.
  function practice(weight) {
    const seven = probe(weight);
    const one = forwardForOne(weight);
    return {
      seven: seven.p,
      one: one.probs[0],
      loss: (seven.loss - Math.log(one.probs[0])) / 2,
      slope: (seven.slope + one.p) / 2
    };
  }
  function forwardForOne(weight) {
    // The second example has a higher fixed score for 1.
    const oneWeights = W.map(row => row.slice());
    oneWeights[1][0] = 5 / 3;
    const rows = V.map(row => row.slice());
    rows[1][0] = weight;
    return forward(oneWeights, rows);
  }
  function paintDigit(canvas, digit, marked = false) {
    const context = canvas.getContext("2d");
    for (let i = 0; i < 784; i++) {
      const pair = pictureBytes.charCodeAt(digit * 392 + (i >> 1));
      const level = (i % 2 ? pair & 15 : pair >> 4) * 17;
      context.fillStyle = "rgb(" + [level,level,level].join(",") + ")";
      context.fillRect(i % 28, Math.floor(i / 28), 1, 1);
    }
    if (marked) {
      context.fillStyle = "#ffb374";
      context.fillRect(1, 1, 4, 4);
    }
  }
  paintDigit($("SampleSeven"), 7);
  paintDigit($("SampleOne"), 1);
  const control = $("Weight");
  const startWeight = Number(control.defaultValue);
  const X = w => 58 + (w + 2) * 69;
  const Y = loss => 260 - 102 * loss;
  const line = Array.from({length: 141}, (_, i) => {
    const w = -2 + i / 20;
    return X(w) + "," + Y(practice(w).loss);
  }).join(" ");
  function curve() {
    const w = Number(control.value);
    const current = practice(w);
    // Stop when the next update would round back to the same slider tick.
    const settled = Math.abs(current.slope * 0.2) < Number(control.step) / 2;
    const direction = current.slope < 0 ? "right" : "left";
    const tangent = t => X(t) + "," + Y(current.loss + current.slope * (t - w));
    const tick = (x,y,s) => '<text x="'+x+'" y="'+y+'" fill="#c2ccdc" text-anchor="middle" font-size="19">'+s+'</text>';
    let grid = "";
    for(let i=0;i<=2;i++) grid+='<path d="M58 '+Y(i)+'H541" stroke="#354255"/>'+tick(35,Y(i)+6,i);
    for(let i=-2;i<=5;i++) grid+=tick(X(i),282,i);
    $("Curve").innerHTML = grid+tick(82,30,"Loss")+tick(305,306,"Weight")+
      '<polyline points="'+line+'" fill="none" stroke="#91ccff" stroke-width="4"/>'+
      '<polyline points="'+tangent(Math.max(-2,w-1.2))+' '+tangent(Math.min(5,w+1.2))+'" stroke="#ffa46f" stroke-width="4"/>'+
      '<path d="M'+X(w)+' 260V'+Y(current.loss)+'" stroke="#ddd" stroke-dasharray="4 5"/>'+
      '<circle cx="'+X(w)+'" cy="'+Y(current.loss)+'" r="8" fill="#ffb374" stroke="#101821" stroke-width="2"/>';
    $("Value").textContent = fmt(w);
    $("ReadSeven").textContent = "Chance of 7 on a 7 · "+pct(current.seven);
    $("ReadOne").textContent = "Chance of 1 on a 1 · "+pct(current.one);
    $("Slope").textContent = "Average loss "+fmt(current.loss)+" · Slope "+fmt(current.slope);
    $("Down").disabled = settled;
    $("Down").textContent = settled ? "Near the bottom" : "Step "+direction+(direction==="right"?" →":" ←");
    $("Curve").setAttribute("aria-label", $("Slope").textContent + ". " + $("Down").textContent);
    if (settled) stopDescent();
    $("Run").disabled = settled;
  }
  let descentTimer;
  function stopDescent() {
    clearInterval(descentTimer);
    descentTimer = null;
    $("Run").textContent = "Watch it learn";
  }
  function takeStep() {
    const weight = Number(control.value);
    control.value = weight - .2 * practice(weight).slope;
    curve();
  }
  control.oninput = () => { stopDescent(); curve(); };
  $("Down").onclick = () => { stopDescent(); takeStep(); };
  $("Run").onclick = () => {
    if (descentTimer) return stopDescent();
    $("Run").textContent = "Pause";
    descentTimer = setInterval(takeStep, 80);
  };
  $("Start").onclick = () => {
    stopDescent();
    control.value = startWeight;
    curve();
  };
  curve();

  let marked = true, digit = 7;
  function explain() {
    paintDigit($("Marked"),digit,marked);
    $("Marked").setAttribute("aria-label", "Handwritten "+digit+(marked?" with a corner mark":" without a mark"));
    $("Swap").textContent = digit===7 ? "Switch to 1" : "Switch to 7";
    $("Mark").textContent = marked ? "Hide mark" : "Add mark";
    const shortcut = marked ? 7 : 1;
    $("Interpret").textContent = "Stroke reader picks "+digit+". Mark reader picks "+shortcut+".";
  }
  $("Swap").onclick=()=>{digit=digit===7?1:7;explain();};
  $("Mark").onclick=()=>{marked=!marked;explain();};
  explain();
  let step=0, timer;
  function diagram(){
    const back=step>=4&&step<=6, done=step===8;
    const state=done?after:first;
    const color=back?'#ffad79':step>=7?'#73e1b3':'#92caff';
    const nodes=[[60,123],[60,257],[217,75],[217,190],[217,305],[384,123],[384,257],[515,190]];
    const text=(x,y,t,size=18,fill='#f6f8fc')=>
      '<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'">'+t+'</text>';
    let lines='', labels='';
    function edge(i,j,on,label){
      const [u,v]=nodes[back?j:i], [a,b]=nodes[back?i:j];
      const len=Math.hypot(a-u,b-v), dx=(a-u)/len,dy=(b-v)/len;
      const path='M'+(u+37*dx)+' '+(v+37*dy)+' L'+(a-39*dx)+' '+(b-39*dy);
      lines+='<path d="'+path+'" fill="none" stroke="'+(on?color:'#435165')+'" stroke-width="'+(on?2.6:1.5)+'" marker-end="url(#'+(on?'ghLit':'ghDim')+')"/>';
      if(!on)return;
      lines+='<path class="gh-flow" d="'+path+'" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 23"/>';
      if(label!=null){
        const px=(u+a)/2,py=(v+b)/2;
        labels+='<rect x="'+(px-30)+'" y="'+(py-13)+'" width="60" height="26" rx="5" fill="#101821"/>'+text(px,py+6,label,17,color);
      }
    }
    for(let j=0;j<3;j++){
      for(let i=0;i<2;i++){
        const focus=j===0 && [0,6,7].includes(step);
        edge(i,j+2,focus||step===1||done,focus?fmt(step===6?dw[j][i]:step===7?nextW[j][i]:W[j][i]):null);
      }
      for(let k=0;k<2;k++){
        const focus=step===5&&j===0;
        edge(j+2,k+5,step===2||focus||done,focus?fmt(V[k][j]):null);
      }
    }
    for(let k=0;k<2;k++) edge(k+5,7,[3,4,8].includes(step));
    const marker=(id,c)=>'<marker id="'+id+'" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="'+c+'"/></marker>';
    const names=['White','Gray','A','B','C','Digit 1','Digit 7','Loss'];
    const numbers=[...x,...state.h,...state.scores.slice(0,2),state.loss].map(fmt);
    if(step===0) numbers.fill('?',3);
    if(step===1) numbers.fill('?',5);
    if(step===2) numbers[7]='?';
    if(back){
      numbers.fill('…',2,5);
      numbers[5]='+'+fmt(ds[0]);numbers[6]=fmt(ds[1]);
      if(step>=5)numbers[2]=fmt(dz[0]);
      if(step>=6){numbers[3]=fmt(dz[1]);numbers[4]='0';}
    }
    if(step===7)numbers.fill('…',2);
    let svg='<defs>'+marker('ghLit',color)+marker('ghDim','#435165')+'</defs>';
    ['Inputs',back?'Gradients':'Hidden',back?'Gradients':'Scores','Loss'].forEach((s,i)=>svg+=text([60,217,384,515][i],21,s,17,'#adbbce'));
    svg+=lines+labels;
    nodes.forEach(([cx,cy],i)=>{
      const lit=[[0,1,2],[2,3,4],[5,6],[7],[5,6],[2,5,6],[0,1,2],[0,2],[6,7]][step].includes(i);
      svg+='<circle cx="'+cx+'" cy="'+cy+'" r="35" fill="'+(lit?'#233245':'#161e2a')+'" stroke="'+(lit?color:'#63758d')+'" stroke-width="2"/>';
      svg+=text(cx,cy-7,names[i],15,lit?color:'#b1bfd1')+text(cx,cy+15,numbers[i],18);
    });
    const key=['Arrows show weights','Pixels → hidden layer','Hidden layer → scores','Scores → loss','Loss → score gradients','Arrows show weights','Arrows show weight gradients','Updated weights into A','New values travel forward →'];
    svg+=text(285,361,key[step],17,color);
    $('Diagram').innerHTML=svg;
    $('One').textContent='P(1) '+(step<3?'?':pct(state.probs[0]));
    $('Seven').textContent='P(7) '+(step<3?'?':pct(state.p));
  }
  function pause(){clearInterval(timer);timer=null;$('Play').textContent='Play';}
  function draw(){
    const [pass,title,story,math,hint]=stages[step];
    $('Pass').textContent=pass;
    $('Step').textContent='Step '+(step+1)+' / '+stages.length;
    $('Title').textContent=title;
    $('Story').textContent=story;
    $('Math').textContent=math;
    $('Hint').textContent=hint;
    $('Prev').disabled=!step;
    $('Next').textContent=step===8?'Replay':'Next →';
    if(step===8)pause();
    diagram();
  }
  $('Prev').onclick=()=>{pause();step--;draw();};
  $('Next').onclick=()=>{pause();step=(step+1)%stages.length;draw();};
  $('Reset').onclick=()=>{pause();step=0;draw();};
  $('Play').onclick=()=>{
    if(timer){pause();return;}
    if(step===8){step=0;draw();}
    $('Play').textContent='Pause';
    timer=setInterval(()=>{step++;draw();},8500);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();stopDescent();}});
  draw();
})();
