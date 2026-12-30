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
    ['Forward','Start with the top stroke',
      'Each blue arrow carries one pixel times its weight.',
      'A = 1 × 0.5 + 0.5 × 1 = 1',
      'A sends 1 to the next layer.'],
    ['Forward','Same pixels, different patterns',
      'B ignores gray. C counts gray against the pattern.',
      'B = 1 × 1 + 0.5 × 0 = 1\nC = 0.5 − 1 = −0.5 → 0',
      'ReLU turns C off. Only A and B send a positive signal.'],
    ['Forward','Which score wins?',
      'Each digit combines A, B and C with its own weights.',
      'Digit 1: −0.5 + 1.5 + 0 = 1\nDigit 7: 0.5 + 0 + 0 = 0.5',
      'A sends 1. Its weight into 7 is the slider from the loss graph, here set to 0.5.'],
    ['Loss','Check the label',
      'Softmax gives the correct digit, 7, just '+pct(first.p)+'.',
      'Loss = −ln(probability of 7)\n−ln('+fmt(first.p)+') ≈ '+fmt(first.loss),
      'This is cross-entropy. The natural log makes the penalty grow sharply when the right answer gets very little probability.'],
    ['Backward','Find the slope for each score',
      'For this loss with softmax, subtract the target from the probability. The target is 1 for 7 and 0 for every other digit.',
      'Digit 1: 0.499 − 0 = +0.499\nDigit 7: 0.303 − 1 = −0.697',
      'Lower the score for 1. Raise the score for 7.'],
    ['Backward','Trace both paths back to A',
      'Multiply each slope by the weight on its arrow. Add the effects.',
      'Via 1: +0.499 × (−0.5) ≈ −0.249\nVia 7: −0.697 × 0.5 ≈ −0.349\nSlope at A ≈ '+fmt(dz[0]),
      'The eight other paths have zero weight here. A stronger signal from A would lower the loss.'],
    ['Backward','Reach the pixel weights',
      'A is active, so its slope passes through ReLU. Multiply by each pixel’s brightness.',
      'White: '+fmt(dz[0])+' × 1 = '+fmt(dw[0][0])+'\nGray: '+fmt(dz[0])+' × 0.5 ≈ '+fmt(dw[0][1]),
      'The white pixel has twice the effect. C is off, so its incoming weights get zero gradient.'],
    ['Update','Take one step',
      'Subtract 0.2 times each slope. Here’s the white pixel’s weight into A.',
      '0.5 − 0.2 × ('+fmt(dw[0][0])+') ≈ '+fmt(nextW[0][0]),
      'The slope was negative, so the weight goes up. All weights use slopes from the same guess.'],
    ['Check','Run the same picture again',
      'The pixels stayed the same. The weights changed.',
      'Probability of 7: '+pct(first.p)+' → '+pct(after.p)+'\nLoss: '+fmt(first.loss)+' → '+fmt(after.loss),
      'This time 7 wins.']
  ];
  // V[1][0] connects A to 7. A = 1 for this picture.
  function probe(weight){
    const v=V.map(row=>row.slice());
    v[1][0]=weight;
    const state=forward(W,v);
    return {...state,slope:(state.p-1)*state.h[0]};
  }
  const image=atob(window.digitLabData.test);
  const c=$('Digit').getContext('2d');
  for(let i=0;i<784;i++){
    const packed=image.charCodeAt(7*392+(i>>1));
    const n=(i%2?packed&15:packed>>4)*17;
    c.fillStyle='rgb('+[n,n,n].join(',')+')';
    c.fillRect(i%28,Math.floor(i/28),1,1);
  }
  function comparison(id,states){
    $(id).innerHTML=states.map(([label,state])=>
      '<div class="gh-result">'+label+' · P(7) '+pct(state.p)+' · Loss '+fmt(state.loss)+
      '<div><i style="width:'+100*state.p+'%"></i></div></div>'
    ).join('');
  }
  comparison('Compare',[['Guess A',first],['Guess B',probe(3)]]);
  comparison('Results',[['Before',first],['After',after]]);
  const control=$('Weight');
  function curve(){
    const w=Number(control.value), a=probe(w);
    const X=t=>58+(t+2)*69, Y=t=>260-61*t;
    const dx=w>4.99?-.01:.01;
    const delta=probe(w+dx).loss-a.loss;
    const point=t=>X(t)+','+Y(probe(t).loss);
    const path=Array.from({length:141},(_,i)=>point(-2+i/20)).join(' ');
    const tangent=t=>X(t)+','+Y(a.loss+a.slope*(t-w));
    const tick=(x,y,s)=>'<text x="'+x+'" y="'+y+'" fill="#c2ccdc" text-anchor="middle" font-size="18">'+s+'</text>';
    let grid='';
    for(let i=0;i<=3;i++)grid+='<path d="M58 '+Y(i)+'H541" stroke="#354255"/>'+tick(35,Y(i)+6,i);
    for(let i=-2;i<=5;i++)grid+=tick(X(i),282,i);
    $('Curve').innerHTML=grid+tick(82,31,'Loss')+tick(305,306,'Weight')+
      '<polyline points="'+path+'" fill="none" stroke="#91ccff" stroke-width="4"/>'+
      '<polyline points="'+tangent(Math.max(-2,w-1.3))+' '+tangent(Math.min(5,w+1.3))+'" stroke="#ffa46f" stroke-width="4"/>'+
      '<path d="M'+X(w)+' 260V'+Y(a.loss)+'" stroke="#ddd" stroke-dasharray="4 5"/>'+
      '<circle cx="'+X(w)+'" cy="'+Y(a.loss)+'" r="8" fill="#ffb374" stroke="#101821" stroke-width="2"/>';
    $('Value').textContent=fmt(w);
    $('Slope').innerHTML='P(7) '+pct(a.p)+' · Loss '+fmt(a.loss)+'<br>Δ loss ÷ Δ weight<br>'+delta.toFixed(5)+' ÷ '+dx+' ≈ '+fmt(delta/dx)+'<br>Slope here: '+fmt(a.slope);
    $('Down').disabled=w>=5;
  }
  control.oninput=curve;
  $('Down').onclick=()=>{const w=Number(control.value);control.value=w-.2*probe(w).slope;curve();};
  $('Start').onclick=()=>{control.value=.5;curve();};
  curve();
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
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  draw();
})();
