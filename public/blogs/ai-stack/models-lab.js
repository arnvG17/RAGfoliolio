(() => {
const $ = id => document.getElementById(id);
const softmax = scores => {
  const a = scores.map(x=>Math.exp(x-Math.max(...scores)));
  return a.map(x=>x/a.reduce((s,y)=>s+y,0));
};
const pct = x => (100*x).toFixed(1)+'%';
const fixed = x => x.toFixed(2);
const target = [.6,.3,.1];
let weights, steps;
function train(n){
  if(!n){ weights=[0,0,0]; steps=0; }
  for(let i=0;i<n;i++){
    const p=softmax(weights);
    weights=weights.map((x,j)=>x+target[j]-p[j]);
    steps++;
  }
  draw();
}
function draw(){
  const t=+$('temp').value, p=softmax(weights), sampled=softmax(weights.map(x=>x/t));
  $('tempVal').textContent=t.toFixed(1);
  $('bars').innerHTML=['bank','flow','water'].map((word,i)=>
    `<div class="score">${word} · logit ${fixed(weights[i])}<b>${pct(sampled[i])}</b></div><div class="meter"><i style="width:${pct(sampled[i])}"></i><u style="left:${pct(target[i])}"></u></div>`).join('');
  $('loss').textContent='Steps '+steps+' · Mean loss '+(-target.reduce((s,y,i)=>s+y*Math.log(p[i]),0)).toFixed(4)+' nats';
}
$('step').onclick=()=>train(1);
$('many').onclick=()=>train(20);
$('reset').onclick=()=>{ $('temp').value=1; train(0); };
$('temp').oninput=draw;
train(0);

const words=['We','sat','on','the','river'], X=[[-1,0],[2,0],[0,1],[0,-1],[1,1]];
let pos=4;
function choose(group,index){
  [...$(group).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
}
function attention(){
  const a=+$('q').value;
  $('qval').textContent=fixed(a);
  choose('words',pos);
  const Q=X.map(([x,y])=>[a*x,y]);
  const A=Q.map(([u,v],i)=>softmax(X.slice(0,i+1).map(([x,y])=>(u*x+v*y)/Math.sqrt(2))));
  $('heat').innerHTML='<span></span>'+words.map(w=>'<b>'+w+'</b>').join('')+A.map((row,i)=>
    '<b>'+words[i]+'</b>'+words.map((w,j)=>j>i?'<span>–</span>':`<span style="background:color-mix(in srgb,var(--blue) ${row[j]*55}%,var(--bg));${pos===i?'box-shadow:inset 0 -3px var(--coral)':''}">${Math.round(row[j]*100)}%</span>`).join('')).join('');
  const result=[1,0].map(k=>A[pos].reduce((s,w,j)=>s+w*X[j][k],0));
  $('math').innerHTML=`x × W<sub>Q</sub> = [${X[pos]}] × [[${a},0],[0,1]]<br>Q = [${Q[pos]}] · K = [${X[pos]}] · V = [${[...X[pos]].reverse()}]<br>Head output = [${result.map(fixed)}]`;
}
words.forEach((word,i)=>{
  const b=document.createElement('button'); b.textContent=word;
  b.onclick=()=>{pos=i;attention()}; $('words').append(b);
});
$('q').oninput=attention;
attention();

let llama=true, part=1, total;
function inventory(){
  const d=llama?4096:768, layers=llama?32:12, f=llama?14336:3072, kv=llama?1024:768;
  const parts=[
    ['Embeddings',llama?128256*d:(50257+1024)*d,llama?'128,256 × 4,096 token table. Rotary position information is applied to queries and keys.':'50,257 token rows and 1,024 learned position rows, each 768 wide.'],
    ['Attention',layers*(2*d*d+2*d*kv+(llama?0:4*d)),`Per block, Q and output each use ${d} × ${d}. K and V each use ${d} × ${kv}. ${llama?'32 query heads share 8 KV heads.':'GPT-2 packs Q, K and V together and includes biases.'}`],
    ['Feed-forward',layers*(llama?3*d*f:2*d*f+f+d),`${llama?'Gate and up projections each use':'One expansion uses'} ${d} × ${f}. The down projection uses ${f} × ${d}.`],
    ['Normalization',(2*layers+1)*d*(llama?1:2),'Two per block plus one final normalization. '+(llama?'RMSNorm learns scales.':'LayerNorm learns scales and offsets.')],
    ['Output',llama?128256*d:0,llama?'4,096 × 128,256 maps the final vector to vocabulary logits.':'Shares the token table. Zero additional parameters.']
  ];
  total=parts.reduce((s,p)=>s+p[1],0);
  choose('models',+llama);
  $('summary').textContent=layers+' blocks · width '+d+' · '+total.toLocaleString('en-US')+' parameters';
  if(!$('parts').children.length) parts.forEach((p,i)=>{
    const b=document.createElement('button'); b.onclick=()=>{part=i;inventory()}; $('parts').append(b);
  });
  parts.forEach(([label,count],i)=>{
    $('parts').children[i].innerHTML=`${label}<b>${pct(count/total)}</b><div class="meter"><i style="width:${100*count/total}%"></i></div>`;
  });
  choose('parts',part);
  $('detail').textContent=parts[part][1].toLocaleString('en-US')+' parameters. '+parts[part][2];
  $('length').max=llama?131072:1024;
  memory();
}
function memory(){
  const n=+$('length').value, b=+$('batch').value, size=llama?2*32*8*128*2:2*12*12*64*2;
  const cache=n*b*size, model=total*2;
  $('lengthVal').textContent=n.toLocaleString('en-US');
  $('batchVal').textContent=b;
  $('next').disabled=$('double').disabled=n>=+$('length').max;
  $('cost').innerHTML=(llama?'Llama 3.1 8B':'GPT-2 small')+' · 2 × '+(llama?'32 layers × 8 heads × 128':'12 layers × 12 heads × 64')+' × 2 bytes = '+size/1024+' KiB per token<br>'+fixed(model/2**30)+' GiB weights + '+fixed(cache/2**20)+' MiB cache';
  $('mem').innerHTML='<i style="width:'+100*model/(model+cache)+'%"></i>';
}
[...$('models').children].forEach((btn,i)=>btn.onclick=()=>{llama=!!i;$('length').value=Math.min(+$('length').value,llama?131072:1024);inventory()});
$('length').oninput=$('batch').oninput=memory;
function change(n){$('length').value=n;memory()}
$('next').onclick=()=>change(+$('length').value+1);
$('double').onclick=()=>change(+$('length').value*2);
$('clear').onclick=()=>change(128);
inventory();
})();
