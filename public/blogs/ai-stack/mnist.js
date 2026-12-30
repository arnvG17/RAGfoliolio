(() => {
  const $ = id => document.getElementById(id);
  const data = window.digitLabData;
  const bytes = s => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
  function samples(encoded) {
    const raw = bytes(encoded);
    return Array.from({length: raw.length / 392}, (_, i) =>
      Float32Array.from({length: 784}, (_, k) => {
        const pair = raw[i * 392 + (k >> 1)];
        return (k % 2 ? pair & 15 : pair >> 4) / 15;
      }));
  }
  const train = samples(data.train), test = samples(data.test);
  const trained = data.weights.map(([scale, s]) =>
    Float32Array.from(new Int8Array(bytes(s).buffer), n => n * scale));
  let net = trained, input = test[7], selected = 0, auto = true;
  const sum = a => a.reduce((v, x) => v + x, 0);
  const winner = a => a.indexOf(Math.max(...a));
  function forward(x) {
    const [w, b, out, bias] = net;
    const raw = b.slice(), logits = bias.slice();
    for (let i = 0; i < 784; i++) if (x[i])
      for (let j = 0; j < 32; j++) raw[j] += x[i] * w[i * 32 + j];
    const h = raw.map(v => Math.max(0, v));
    for (let j = 0; j < 32; j++)
      for (let k = 0; k < 10; k++) logits[k] += h[j] * out[j * 10 + k];
    const max = Math.max(...logits);
    const weights = logits.map(v => Math.exp(v - max));
    const total = sum(weights);
    return {raw, h, logits, p: weights.map(v => v / total)};
  }

  const pad = $('inkPad'), pen = pad.getContext('2d');
  const off = document.createElement('canvas');
  off.width = off.height = 28;
  const ctx = off.getContext('2d', {willReadFrequently: true});
  const grid = $('pixelMap').getContext('2d');
  const cells = [];
  function heat(canvas, values, color = true) {
    const c = canvas.getContext('2d'), img = c.createImageData(28, 28);
    const scale = color ? 255 / Math.max(.01, ...values.map(Math.abs)) : 255;
    values.forEach((v, i) => {
      const l = Math.abs(v) * scale;
      img.data.set(!color ? [l,l,l,255] : v > 0 ? [l,l*.56,l*.23,255] : [l*.3,l*.68,l,255], i*4);
    });
    c.putImageData(img, 0, 0);
  }
  function tile(parent, callback) {
    const btn = document.createElement('button');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 28;
    btn.append(canvas, document.createElement('span'));
    btn.onclick = callback;
    $(parent).append(btn);
    return btn;
  }
  for (let j = 0; j < 32; j++) {
    cells.push(tile('patternBank', () => { selected = j; auto = false; render(); }));
  }
  let maps, spot = null;
  $('pixelMap').style.cursor = 'crosshair';
  $('pixelMap').onpointerdown = e => {
    const box = $('pixelMap').getBoundingClientRect();
    const pos = n => Math.min(27, Math.max(0, Math.floor(n * 28)));
    spot = pos((e.clientY - box.top) / box.height) * 28 + pos((e.clientX - box.left) / box.width);
    render();
  };
  function refreshMaps() {
    maps = cells.map((btn, j) => {
      const values = Float32Array.from({length:784}, (_, i) => net[0][32*i+j]);
      heat(btn.firstChild, values);
      return values;
    });
  }
  function bars(id) {
    return Array.from({length:10}, (_, digit) => {
      const el = document.createElement('div');
      el.className = 'dl-row';
      el.innerHTML = '<b>'+digit+'</b><span></span><div><i></i></div><strong></strong>';
      $(id).append(el);
      return (score, p, best) => {
        el.children[1].textContent = score == null ? '—' : score.toFixed(2);
        el.querySelector('i').style.width = 100*p+'%';
        el.lastChild.textContent = score == null ? '—' : p > 0 && p < .001 ? '<0.1%' : (100*p).toFixed(1)+'%';
        el.classList.toggle('dl-best', best);
      };
    });
  }
  const digits = bars('digitBars'), votes = bars('voteBars');
  function render() {
    const {raw,h,logits,p} = forward(input);
    const active = input.some(v => v > 0);
    const best = winner(p);
    if (auto) selected = winner(h);
    grid.fillStyle = '#101010'; grid.fillRect(0,0,280,280);
    input.forEach((v,i) => {
      grid.fillStyle = 'hsl(0 0% '+(v*96+4)+'%)';
      grid.fillRect(i%28*10,Math.floor(i/28)*10,9,9);
    });
    $('digitGuess').textContent = active ?
      'Guess  '+best+'  ·  '+(100*p[best]).toFixed(1)+'%  ·  '+(net===trained?'Trained model':'Practice model') :
      'Draw a digit to begin';
    if (spot === null) {
      $('pixelRead').textContent = input.filter(v => v > 0).length+' of 784 pixels contain ink. Tap a pixel to see its contribution.';
    } else {
      grid.strokeStyle = '#ffbd44';
      grid.lineWidth = 2;
      grid.strokeRect(spot % 28 * 10 + 1, Math.floor(spot / 28) * 10 + 1, 8, 8);
      const w = maps[selected][spot], x = input[spot];
      $('pixelRead').textContent = 'Pixel '+(spot+1)+' · Brightness '+x.toFixed(2)+' × weight '+w.toFixed(2)+' = '+(w*x).toFixed(3)+' toward neuron '+(selected+1)+'.';
    }
    const high = Math.max(.01,...h);
    cells.forEach((btn,j) => {
      btn.setAttribute('aria-pressed', j===selected);
      btn.setAttribute('aria-label','Neuron '+(j+1)+', response '+(active?h[j].toFixed(2):'unavailable'));
      btn.lastChild.style.width = (active?100*h[j]/high:0)+'%';
    });
    const j = selected, bias = net[1][j];
    heat($('overlap'),input.map((v,i)=>v*maps[j][i]));
    $('neuronMath').textContent = active ?
      'Neuron '+(j+1)+' · Ink × weights, summed: '+(raw[j]-bias).toFixed(2)+
      ' · Bias: '+bias.toFixed(2)+' · Total: '+raw[j].toFixed(2)+' → ReLU: '+h[j].toFixed(2) :
      'Draw to see the overlap between your ink and this pattern.';
    $('digitLink').textContent = active ? 'Each digit combines those 32 clues into a score.' : '';
    digits.forEach((row,d) => row(active?logits[d]:null,active?p[d]:0,active&&d===best));
  }
  // Scale the longest side to 20 pixels, then align the center of mass.
  function readPad() {
    ctx.clearRect(0,0,28,28);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(pad,0,0,28,28);
    const rgba = ctx.getImageData(0,0,28,28).data;
    let x0=28,y0=28,x1=0,y1=0,sx=0,sy=0,m=0;
    for(let i=0;i<784;i++){
      const a=rgba[i*4+3], x=i%28, y=Math.floor(i/28);
      if(a<5) continue;
      x0=Math.min(x,x0); x1=Math.max(x,x1);
      y0=Math.min(y,y0); y1=Math.max(y,y1);
      sx+=(x+.5)*a; sy+=(y+.5)*a; m+=a;
    }
    if(!m) return;
    const scale=20/Math.max(1+x1-x0,1+y1-y0);
    ctx.clearRect(0,0,28,28);
    ctx.drawImage(pad,14-scale*sx/m,14-scale*sy/m,28*scale,28*scale);
    const pixels=ctx.getImageData(0,0,28,28).data;
    input=Float32Array.from({length:784},(_,i)=>pixels[4*i+3]/255);
    render();
  }
  let example=true, pointer=null, last, sampleIndex=7;
  function showSample(i) {
    input=test[i]; example=true; auto=true; spot=null;
    heat(off,input,false);
    pen.clearRect(0,0,280,280);
    pen.drawImage(off,0,0,280,280);
    render();
  }
  function clear() {
    pen.clearRect(0,0,280,280);
    example=false; input=new Float32Array(784); auto=true; spot=null;
    render();
  }
  $('eraseInk').onclick=clear;
  $('nextDigit').onclick=()=>showSample(sampleIndex=(sampleIndex+1)%test.length);
  function stroke(e){
    if(pointer!==e.pointerId) return;
    const rect=pad.getBoundingClientRect();
    const pos=[(e.clientX-rect.left)*280/rect.width,(e.clientY-rect.top)*280/rect.height];
    pen.strokeStyle='white'; pen.lineWidth=26; pen.lineCap='round';
    pen.beginPath(); pen.moveTo(...(last||pos)); pen.lineTo(...pos); pen.stroke();
    last=pos; readPad();
  }
  pad.onpointerdown=e=>{
    if(pointer!==null || e.button!==0) return;
    if(example) clear();
    pointer=e.pointerId; last=null; pad.setPointerCapture(pointer); stroke(e);
  };
  pad.onpointermove=stroke;
  pad.onlostpointercapture=()=>{pointer=null;};
  function softmaxDemo(){
    const z=Number($('boostSeven').value), weight=Math.exp(z), total=weight+9;
    $('boostLabel').textContent=z.toFixed(2);
    votes.forEach((row,k)=>row(k===7?z:0,(k===7?weight:1)/total,k===7));
    $('voteMath').textContent='7 gets '+weight.toFixed(2)+' ÷ '+total.toFixed(2)+' = '+(100*weight/total).toFixed(1)+'%';
  }
  $('boostSeven').oninput=softmaxDemo;
  $('tieVotes').onclick=()=>{$('boostSeven').value=0;softmaxDemo();};
  $('halfVotes').onclick=()=>{$('boostSeven').value=Math.log(9);softmaxDemo();};

  // Images are interleaved by label, 0 through 9, in both sample sets.
  let batches=0, timer=null;
  const thumbnails=Array.from({length:10},(_,i)=>{
    const btn=tile('testDigits',()=>{
      showSample(i);
      pad.scrollIntoView({block:'center'});
    });
    heat(btn.firstChild,test[i],false);
    return btn;
  });
  function evaluate(){
    let count=0,loss=0;
    test.forEach((x,i)=>{
      const {p}=forward(x), guess=winner(p), y=i%10;
      if(guess===y) count++;
      loss-=Math.log(Math.max(1e-12,p[y]));
      if(i<10){
        const btn=thumbnails[i];
        btn.classList.toggle('dl-error',guess!==y);
        btn.lastChild.textContent=guess;
        btn.setAttribute('aria-label','Inspect digit '+y+', predicted '+guess);
      }
    });
    $('trainStats').textContent='Accuracy '+(100*count/test.length).toFixed(1)+'% · Loss '+(loss/test.length).toFixed(3);
    $('runState').textContent=net===trained?'Trained model':'Practice model · '+batches+' batches';
    refreshMaps(); render();
  }
  function stop(){
    clearInterval(timer);timer=null;
    $('trainNet').textContent='Train';
    $('oneBatch').disabled=false;
  }
  function reset(){
    stop();
    batches=0;
    net=trained.map((layer,k)=>Float32Array.from(layer,()=> k%2 ? 0 : (Math.random()-.5)*(k===0 ? .16 : .7)));
    evaluate();
  }
  function batch(){
    const grad=net.map(a=>new Float32Array(a.length));
    for(let n=0;n<20;n++){
      const i=Math.floor(Math.random()*train.length), x=train[i];
      const {h,p}=forward(x);
      p[i%10]-=1;
      for(let k=0;k<10;k++) grad[3][k]+=p[k];
      for(let j=0;j<32;j++){
        if(!h[j]) continue;
        let delta=0;
        for(let k=0;k<10;k++){
          grad[2][j*10+k]+=p[k]*h[j];
          delta+=net[2][j*10+k]*p[k];
        }
        grad[1][j]+=delta;
        for(let a=0;a<784;a++) if(x[a]) grad[0][a*32+j]+=delta*x[a];
      }
    }
    net.forEach((layer,k)=>{
      for(let i=0;i<layer.length;i++) layer[i]-=.12*grad[k][i]/20;
    });
    batches++;
  }
  $('freshNet').onclick=reset;
  $('restoreNet').onclick=()=>{stop();net=trained;evaluate();};
  $('oneBatch').onclick=()=>{if(net===trained)reset();batch();evaluate();};
  $('trainNet').onclick=()=>{
    if(timer!==null){stop();return;}
    if(net===trained)reset();
    $('trainNet').textContent='Pause';
    $('oneBatch').disabled=true;
    timer=setInterval(()=>{
      for(let i=0;i<4;i++)batch();
      evaluate();
      if(batches>=1000)stop();
    },100);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  softmaxDemo(); evaluate(); showSample(7);
})();
