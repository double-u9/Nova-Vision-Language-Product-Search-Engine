(()=>{
const $=s=>document.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TYPES=['dress','shirt','tee'];
const COLORS=[['red','#e0433a'],['blue','#2f5bd8'],['black','#1f1f22'],['white','#f7f6f2'],['green','#2f8f5b'],['yellow','#f0b72f']];
const PATS=['plain','striped','dotted'];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const gauss=()=>{let u=rnd()||1e-9,v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)};
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function vec(t,c,p,noise){const v=new Array(16).fill(0);if(t!=null)v[t]=1;if(c!=null)v[3+c]=.9;if(p!=null)v[9+p]=.6;if(noise)for(let i=12;i<16;i++)v[i]=noise[i-12];return norm(v)}
function pos(t,c,p){
  const a=-Math.PI/2+t*2.0944, R=.27, ca=a+(c-2.5)*.62, r=.15+.035*p;
  return [.5+Math.cos(a)*R+Math.cos(ca)*r+gauss()*.022, .52+Math.sin(a)*R*.95+Math.sin(ca)*r*.9+gauss()*.022];
}
const items=[];
for(let i=0;i<240;i++){const t=Math.floor(rnd()*3),c=Math.floor(rnd()*6),p=Math.floor(rnd()*3);const nz=[gauss()*.15,gauss()*.15,gauss()*.15,gauss()*.15];
  items.push({t,c,p,v:vec(t,c,p,nz),xy:pos(t,c,p),ph:rnd()*6.28,z:.4+rnd()*.6,sh:(rnd()-.5)*.28,sw:6+Math.floor(rnd()*5)})}
items.forEach(it=>{it.nb=items.filter(o=>o!==it&&o.t===it.t).map(o=>[Math.hypot(o.xy[0]-it.xy[0],o.xy[1]-it.xy[1]),o]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(x=>x[1])});
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=x=>Math.round(k>0?x+(255-x)*k:x*(1+k));return 'rgb('+f(r)+','+f(g)+','+f(b)+')'}
const name=it=>COLORS[it.c][0]+(it.p?' '+PATS[it.p]:'')+' '+TYPES[it.t];

/* garment drawing */
const SH=['M38 10 46 10Q50 16 54 10L62 10 64 32 58 40 82 90 18 90 42 40 36 32Z','M32 16 44 12 50 20 56 12 68 16 84 30 90 70 80 72 72 42 72 88 28 88 28 42 20 72 10 70 16 30Z','M30 18 42 14Q50 22 58 14L70 18 86 32 76 42 70 38 70 86 30 86 30 38 24 42 14 32Z'];
let gid=0;
function garment(it){
  const id='g'+(gid++),col=it.sh?shade(COLORS[it.c][1],it.c===3?Math.min(0,it.sh*.4):it.sh):COLORS[it.c][1],sw=it.sw||8,light=it.c===3||it.c===5,ink=light?'rgba(0,0,0,.55)':'rgba(255,255,255,.75)';
  let pat='';
  if(it.p===1)pat='<pattern id="'+id+'" width="'+sw+'" height="'+sw+'" patternUnits="userSpaceOnUse"><rect width="'+sw+'" height="'+sw+'" fill="'+col+'"/><rect width="'+sw+'" height="'+(sw*.38).toFixed(1)+'" fill="'+ink+'"/></pattern>';
  if(it.p===2)pat='<pattern id="'+id+'" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="'+col+'"/><circle cx="4.5" cy="4.5" r="1.8" fill="'+ink+'"/></pattern>';
  const fill=it.p?'url(#'+id+')':col;
  const extra=it.t===1?'<path d="M44 12 50 26 56 12M50 26V86" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/>':'';
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+(pat?'<defs>'+pat+'</defs>':'')+'<path d="'+SH[it.t]+'" fill="'+fill+'" stroke="rgba(0,0,0,.35)" stroke-width="1.2" stroke-linejoin="round"/>'+extra+'</svg>';
}

/* hero sky */
const sky=$('#sky');
if(sky){
  const g=sky.getContext('2d');let W=0,H=0,dpr=1,mx=-1,my=-1,tm=0,hover=null;
  const fit=()=>{dpr=Math.min(2,devicePixelRatio||1);W=sky.clientWidth;H=sky.clientHeight;sky.width=W*dpr;sky.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)};
  fit();addEventListener('resize',fit);
  const host=sky.parentElement;
  host.addEventListener('pointermove',e=>{const r=sky.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
  host.addEventListener('pointerleave',()=>{mx=my=-1});
  let visible=true;new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(sky);
  function frame(t){
    if(visible){
    tm=reduce?0:t/1000;g.clearRect(0,0,W,H);
    const wide=W>900,S=wide?Math.min(W*.5,H*1.0):Math.min(W*.95,H*.38),cx=wide?W*.75:W*.52,cy=wide?H*.5:H*.18,rot=tm*.025,fade=wide?1:.55;
    const pts=items.map(it=>{const x=(it.xy[0]-.5),y=(it.xy[1]-.5),cr=Math.cos(rot),sr=Math.sin(rot);
      const px=cx+(x*cr-y*sr)*S+Math.sin(tm*.6+it.ph)*4*it.z,py=cy+(x*sr+y*cr)*S*.8+Math.cos(tm*.5+it.ph)*4*it.z;
      return [px,py,it]});
    let near=[];
    if(mx>=0){near=pts.map(p=>[Math.hypot(p[0]-mx,p[1]-my),p]).sort((a,b)=>a[0]-b[0]).slice(0,4)}
    g.lineWidth=1;
    near.forEach(([d,p],i)=>{g.strokeStyle='rgba(75,43,255,'+(.55-i*.1)+')';g.beginPath();g.moveTo(mx,my);g.lineTo(p[0],p[1]);g.stroke()});
    const at=new Map(pts.map(p=>[p[2],p]));g.strokeStyle='rgba(18,18,18,.08)';g.lineWidth=1;g.beginPath();pts.forEach(([x,y,it])=>it.nb.forEach(o=>{const q=at.get(o);g.moveTo(x,y);g.lineTo(q[0],q[1])}));g.stroke();
    pts.forEach(([x,y,it])=>{const r=2+it.z*3.2;g.beginPath();g.arc(x,y,r,0,6.2832);g.fillStyle=COLORS[it.c][1];g.globalAlpha=(.35+it.z*.55)*fade*(wide?Math.min(1,Math.max(.12,(x-W*.5)/(W*.12))):1);g.fill();if(it.c===3){g.strokeStyle='rgba(0,0,0,.35)';g.stroke()}});
    g.globalAlpha=1;
    if(near.length){const p=near[0][1];g.beginPath();g.arc(p[0],p[1],11,0,6.2832);g.strokeStyle='#ff5a36';g.lineWidth=2;g.stroke();
      g.font='12px Mono, monospace';const label=name(p[2]);const tw=g.measureText(label).width;const lx=Math.min(W-tw-18,p[0]+16),ly=p[1]-14;
      g.fillStyle='rgba(18,18,18,.9)';g.fillRect(lx-6,ly-14,tw+12,20);g.fillStyle='#f4f3ef';g.fillText(label,lx,ly)}
    }
    if(!reduce||mx>=0)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if(reduce)host.addEventListener('pointermove',()=>requestAnimationFrame(frame));
}

/* lab */
const state={t:0,c:1,p:null,ref:1,a:.5};
const REFS=[{t:2,c:0,p:0},{t:1,c:0,p:1},{t:0,c:2,p:2},{t:1,c:3,p:0},{t:2,c:4,p:1},{t:0,c:5,p:0}].map(r=>({...r,v:vec(r.t,r.c,r.p),xy:null}));
function chipGroup(el,list,key,dotc){
  list.forEach((lab,i)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.setAttribute('aria-pressed',state[key]===i);
    b.innerHTML=(dotc?'<i style="background:'+dotc[i]+'"></i>':'')+lab;
    b.addEventListener('click',()=>{state[key]=state[key]===i?null:i;[...el.children].forEach((x,j)=>x.setAttribute('aria-pressed',state[key]===j));update()});el.appendChild(b)});
}
chipGroup($('#cColor'),COLORS.map(c=>c[0]),'c',COLORS.map(c=>c[1]));
chipGroup($('#cPat'),PATS,'p');
chipGroup($('#cType'),TYPES,'t');
REFS.forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.className='ref';b.setAttribute('role','radio');b.setAttribute('aria-checked',state.ref===i);b.setAttribute('aria-label',name(r));b.tabIndex=state.ref===i?0:-1;b.innerHTML=garment(r);
  b.addEventListener('click',()=>{state.ref=i;[...$('#refs').children].forEach((x,j)=>{x.setAttribute('aria-checked',j===i);x.tabIndex=j===i?0:-1});update()});
  b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const n=(state.ref+d+6)%6;$('#refs').children[n].click();$('#refs').children[n].focus()});
  $('#refs').appendChild(b)});
// reference image position: its nearest catalog point
REFS.forEach(r=>{let best=null,bs=-9;items.forEach(it=>{const s=dot(it.v,r.v);if(s>bs){bs=s;best=it}});r.xy=best.xy});
const rng=$('#alpha'),autoB=$('#auto');let auto=false;
rng.addEventListener('input',()=>{state.a=rng.value/100;if(auto){auto=false;autoB.setAttribute('aria-pressed','false');$('#autoNote').hidden=true}update()});
autoB.addEventListener('click',()=>{auto=!auto;autoB.setAttribute('aria-pressed',auto);$('#autoNote').hidden=!auto;update()});

const map=$('#map'),mg=map.getContext('2d');let MW=0,MH=0;
function mfit(){const d=Math.min(2,devicePixelRatio||1);MW=map.clientWidth;MH=map.clientHeight;map.width=MW*d;map.height=MH*d;mg.setTransform(d,0,0,d,0,0)}
let cur=null,target=null,anim=0;
function centroid(v,k){const sc=items.map(it=>[dot(it.v,v),it]).sort((a,b)=>b[0]-a[0]).slice(0,k);let sx=0,sy=0,sw=0;sc.forEach(([s,it])=>{const w=Math.pow(Math.max(s,0),8);sx+=it.xy[0]*w;sy+=it.xy[1]*w;sw+=w});return sw?[sx/sw,sy/sw]:[.5,.5]}
function update(){
  const has=state.t!=null||state.c!=null||state.p!=null;
  if(auto){const n=[state.t,state.c,state.p].filter(x=>x!=null).length;state.a=Math.min(.7,Math.max(.3,.3+n/20));rng.value=Math.round(state.a*100)}
  const tv=has?vec(state.t,state.c,state.p):null, iv=REFS[state.ref].v, a=has?state.a:0;
  const q=norm(iv.map((x,i)=>a*(tv?tv[i]:0)+(1-a)*x));
  $('#aOut').textContent=state.a.toFixed(2);
  $('#said').textContent=has?'“'+[state.c!=null?COLORS[state.c][0]:'',state.p!=null?PATS[state.p]:'',state.t!=null?TYPES[state.t]:'item'].filter(Boolean).join(' ')+'”':'(no words: image only)';
  const seen={},top=items.map(it=>[dot(it.v,q),it]).sort((x,y)=>y[0]-x[0]).filter(([s,it])=>{const k=it.t+'-'+it.c+'-'+it.p;seen[k]=(seen[k]||0)+1;return seen[k]<=2}).slice(0,5);
  $('#results').innerHTML=top.map(([s,it])=>'<li>'+garment(it)+'<p>'+name(it)+'<span class="sc">cos '+s.toFixed(3)+'</span></p></li>').join('');
  target={tp:tv?centroid(tv,8):null,ip:REFS[state.ref].xy,qp:centroid(q,5),top:top.map(x=>x[1])};
  if(!cur||reduce){cur=JSON.parse(JSON.stringify({tp:target.tp,ip:target.ip,qp:target.qp}));draw();return}
  const from={tp:cur.tp||target.tp,ip:cur.ip,qp:cur.qp},t0=performance.now();cancelAnimationFrame(anim);
  const step=n=>{const k=Math.min(1,(n-t0)/450),e=1-Math.pow(1-k,3),L=(a,b)=>a&&b?[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e]:b;
    cur={tp:L(from.tp,target.tp),ip:L(from.ip,target.ip),qp:L(from.qp,target.qp)};draw();if(k<1)anim=requestAnimationFrame(step)};
  anim=requestAnimationFrame(step);
}
function draw(){
  if(!MW)mfit();const g=mg,P=xy=>[xy[0]*MW*.92+MW*.04,xy[1]*MH*.92+MH*.03];
  g.clearRect(0,0,MW,MH);
  g.font='12px Mono, monospace';g.fillStyle='#9a978e';
  [[.5,.03],[.95,.93],[.05,.93]].forEach((c,i)=>{const p=P(c);g.textAlign=['center','right','left'][i];g.fillText(['dresses','shirts','tees'][i],p[0],p[1])});
  const topSet=new Set(target.top);
  items.forEach(it=>{const p=P(it.xy);g.beginPath();g.arc(p[0],p[1],topSet.has(it)?6:3.2,0,6.2832);g.fillStyle=COLORS[it.c][1];g.globalAlpha=topSet.has(it)?1:.5;g.fill();if(it.c===3||topSet.has(it)){g.strokeStyle=topSet.has(it)?'#121212':'rgba(0,0,0,.3)';g.lineWidth=topSet.has(it)?1.5:1;g.stroke()}});
  g.globalAlpha=1;
  const q=P(cur.qp);
  target.top.forEach(it=>{const p=P(it.xy);g.strokeStyle='rgba(18,18,18,.35)';g.lineWidth=1;g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(p[0],p[1]);g.stroke()});
  const ip=P(cur.ip);g.setLineDash([4,4]);g.strokeStyle='rgba(18,18,18,.4)';
  if(cur.tp){const tp=P(cur.tp);g.beginPath();g.moveTo(tp[0],tp[1]);g.lineTo(ip[0],ip[1]);g.stroke()}
  g.setLineDash([]);
  const mark=(p,c,l,dy)=>{g.beginPath();g.arc(p[0],p[1],9,0,6.2832);g.fillStyle=c;g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();g.font='600 12px SG, sans-serif';const w=g.measureText(l).width+10,x=Math.max(4,Math.min(MW-w-4,p[0]-w/2)),y=p[1]+dy;g.fillStyle='rgba(255,255,255,.9)';g.fillRect(x,y-13,w,18);g.fillStyle=c==='#121212'?'#121212':c;g.textAlign='left';g.fillText(l,x+5,y)};
  if(cur.tp)mark(P(cur.tp),'#4b2bff','text',-16);
  mark(ip,'#ff5a36','image',-16);
  mark(q,'#121212','blend',26);
}
addEventListener('resize',()=>{mfit();if(cur)draw()});
mfit();update();

/* copy */
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>{const t=b.parentElement.querySelector('code').textContent.split('\n').filter(l=>!l.startsWith('#')).join('\n');navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1400)})}));
})();
