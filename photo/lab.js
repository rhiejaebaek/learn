/* 사진 실험실 공통 엔진 (촬영·보정 두 페이지가 같이 씀)
   1) 가상 장면: 깊이가 다른 층(하늘, 산, 나무, 땅, 주인공, 공, 앞 풀)을 그려서
      "빛의 양"(선형 값, 1보다 클 수 있음)으로 합성. 층마다 초점 흐림, 공은 움직임 흐림.
   2) 색 도우미: sRGB ↔ 선형, 히스토그램.
   3) 레슨 엔진: 예측(객관식) → 해 보기(목표 달성) → 외우기. 진행·기록 자동 저장. */
(function(){
const PL = window.PL = {};
const $ = PL.$ = id => document.getElementById(id);
PL.esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = PL.clamp = (x,a,b) => x<a?a:x>b?b:x;

/* ---------- 색 ---------- */
// sRGB 0..255 → 선형 0..1
const DEC = new Float32Array(256);
for (let i=0;i<256;i++){ const c=i/255; DEC[i] = c<=0.04045 ? c/12.92 : Math.pow((c+0.055)/1.055,2.4); }
PL.DEC = DEC;
// 선형 → sRGB (0..1 바깥도 계산: 보정에서 1을 넘는 "되살릴 수 있는" 밝기를 다루려고)
PL.enc = x => x<=0 ? 0 : x<=0.0031308 ? 12.92*x : 1.055*Math.pow(x,1/2.4)-0.055;
PL.dec = c => c<=0 ? 0 : c<=0.04045 ? c/12.92 : Math.pow((c+0.055)/1.055,2.4);
// 빠른 변환표: 선형 0..1 → 0..255
const ENC_N = 4096, ENC = new Uint8ClampedArray(ENC_N+1);
for (let i=0;i<=ENC_N;i++) ENC[i] = Math.round(PL.enc(i/ENC_N)*255);
PL.to8 = x => x<=0 ? 0 : x>=1 ? 255 : ENC[(x*ENC_N+.5)|0];

// 무작위 정규분포 수 표 (노이즈용)
const GN = 1<<16, GAUSS = new Float32Array(GN);
for (let i=0;i<GN;i+=2){ const u=Math.random()||1e-9, v=Math.random(); const r=Math.sqrt(-2*Math.log(u)); GAUSS[i]=r*Math.cos(2*Math.PI*v); GAUSS[i+1]=r*Math.sin(2*Math.PI*v); }
PL.GAUSS = GAUSS; PL.GN = GN;

/* ---------- 흐림 (상자 흐림, 가로/세로 따로) ---------- */
function blurH(src, dst, w, h, r){
  // src, dst: RGBA Float32, 가로로 반지름 r(소수 가능) 평균
  const ri = Math.floor(r), fr = r - ri, n = 2*r+1;
  for (let y=0;y<h;y++){
    const row = y*w*4;
    for (let c=0;c<4;c++){
      let acc = 0;
      const at = x => src[row + clamp(x,0,w-1)*4 + c];
      for (let k=-ri;k<=ri;k++) acc += at(k);
      acc += fr*(at(-ri-1)+at(ri+1));
      for (let x=0;x<w;x++){
        dst[row+x*4+c] = acc/n;
        acc += (1-fr)*at(x+ri+1) + fr*at(x+ri+2) - (1-fr)*at(x-ri) - fr*at(x-ri-1);
      }
    }
  }
}
function transpose(src, dst, w, h){ for (let y=0;y<h;y++) for (let x=0;x<w;x++){ const a=(y*w+x)*4, b=(x*h+y)*4; dst[b]=src[a];dst[b+1]=src[a+1];dst[b+2]=src[a+2];dst[b+3]=src[a+3]; } }
PL.blur = function(data, w, h, rx, ry){
  // 두 번 겹쳐 돌려서 둥그스름하게
  let a = data, b = new Float32Array(data.length);
  if (rx>0.3){ const q=rx/1.6; blurH(a,b,w,h,q); blurH(b,a,w,h,q); }
  if (ry>0.3){ const t=new Float32Array(data.length); transpose(a,t,w,h); const q=ry/1.6; blurH(t,b,h,w,q); blurH(b,t,h,w,q); transpose(t,a,h,w); }
  return a;
};
PL.motion = function(data, w, h, len){
  // 가로로 len 픽셀만큼 끌린 자국 (셔터가 열린 동안 공이 지나간 길)
  if (len < 0.6) return data;
  const b = new Float32Array(data.length);
  blurH(data, b, w, h, len/2);
  return b;
};

/* ---------- 가상 장면 ---------- */
const W = PL.W = 480, H = PL.H = 320;
const cv = document.createElement('canvas'); cv.width=W; cv.height=H;
const g = cv.getContext('2d', {willReadFrequently:true});

const PAL = {
  day:   {skyTop:'#4f86d0', skyLow:'#cfe2f4', mtn:'#8ea6c4', mtn2:'#6f8db0', tree:'#3e6a3a', tree2:'#2f5530', ground:'#7fa653', ground2:'#6b9445', near:'#5c8a3a', coat:'#e9b423', skin:'#e2b38f', pants:'#34404f', hair:'#3a2a20', grass:'#3d6e2c', flower:'#e2588f', ball:'#d63a2f'},
  snow:  {skyTop:'#5a8fd4', skyLow:'#d8e7f5', mtn:'#e9eef4', mtn2:'#cfd9e6', tree:'#2c4a34', tree2:'#22392a', ground:'#f3f5f8', ground2:'#e9edf2', near:'#f6f7f9', coat:'#e9b423', skin:'#e2b38f', pants:'#34404f', hair:'#3a2a20', grass:'#8a9aa0', flower:'#e2588f', ball:'#d63a2f'},
  night: {skyTop:'#0b1730', skyLow:'#2a3a5e', mtn:'#26324a', mtn2:'#1c2639', tree:'#1d3322', tree2:'#16281b', ground:'#3a5230', ground2:'#30462a', near:'#2b4224', coat:'#e9b423', skin:'#e2b38f', pants:'#34404f', hair:'#3a2a20', grass:'#2a4a20', flower:'#c24a78', ball:'#d63a2f'},
};
PAL.backlit = Object.assign({}, PAL.day, {skyTop:'#e9a46a', skyLow:'#fde7b8', mtn:'#d7b49a', mtn2:'#b99a86'});
PAL.indoor = PAL.day;
PAL.flat = PAL.day;

// 장면별 빛의 세기 (층마다 곱해지는 값). 1 = 해가 비추는 곳.
const LIGHT = {
  day:    {sky:1.6, sun:80, mtn:1.0, tree:0.85, ground:1.0, subj:1.0, card:1.0, ball:1.0, near:0.75},
  snow:   {sky:1.6, sun:80, mtn:1.0, tree:0.85, ground:1.0, subj:1.0, card:1.0, ball:1.0, near:0.9},
  backlit:{sky:5.5, sun:150, mtn:2.2, tree:0.10, ground:0.16, subj:0.12, card:0.12, ball:0.14, near:0.08},
  night:  {sky:0.018, sun:0.05, mtn:0.0075, tree:0.006, ground:0.0068, subj:0.0075, card:0.0075, ball:0.0075, near:0.006},
  indoor: {sky:0.06, sun:60, mtn:0.03, tree:0.025, ground:0.03, subj:0.03, card:0.03, ball:0.03, near:0.025},
  flat:   {sky:1.0, sun:4, mtn:0.9, tree:0.8, ground:0.85, subj:0.9, card:0.9, ball:0.9, near:0.8},
};

// 장면 속 위치들 (레슨 목표 검사에 씀)
const REG = PL.REG = {
  face:[160,124,22,24], coat:[150,160,40,40], sky:[0,10,480,60], card:[300,214,22,22], white:[326,214,22,22],
  snow:[396,236,84,30], ball:[350,258,40,24], tree:[0,165,120,22],
};
PL.HEAD = [171,134];

function shapeLayers(pal, scene){
  // 각 층: [깊이(m), 빛 이름, 그리는 함수]
  const L = [];
  L.push([1e9,'sky', ()=>{ const gr=g.createLinearGradient(0,0,0,200); gr.addColorStop(0,pal.skyTop); gr.addColorStop(1,pal.skyLow); g.fillStyle=gr; g.fillRect(0,0,W,210); }]);
  L.push([1e9,'sun', ()=>{ g.fillStyle='#fff6e0'; g.beginPath(); if (scene==='backlit') g.arc(262,168,13,0,7); else if (scene==='night') { g.fillStyle='#eef2ff'; g.arc(400,52,9,0,7); } else g.arc(402,54,10,0,7); g.fill(); }]);
  L.push([3000,'mtn', ()=>{ g.fillStyle=pal.mtn; g.beginPath(); g.moveTo(0,170); [[40,140],[90,120],[140,148],[200,112],[260,150],[320,126],[380,104],[440,138],[480,128],[480,200],[0,200]].forEach(p=>g.lineTo(p[0],p[1])); g.fill();
    g.fillStyle=pal.mtn2; g.beginPath(); g.moveTo(0,186); [[60,162],[130,178],[210,158],[290,180],[360,160],[430,176],[480,166],[480,205],[0,205]].forEach(p=>g.lineTo(p[0],p[1])); g.fill(); }]);
  L.push([60,'tree', ()=>{ for (let i=0;i<14;i++){ const x=i*36+(i%3)*7-6, h=26+((i*37)%17); g.fillStyle=i%2?pal.tree:pal.tree2; g.beginPath(); g.ellipse(x,196-h*.55,15+(i%3)*3,h*.62,0,0,7); g.fill(); g.fillRect(x-2,190,4,10); } g.fillStyle=pal.tree2; g.fillRect(0,192,W,8); }]);
  // 땅: 멀리 → 가까이 띠
  L.push([40,'ground', ()=>{ g.fillStyle=pal.ground2; g.fillRect(0,198,W,36); }]);
  L.push([9,'ground', ()=>{ g.fillStyle=pal.ground; g.fillRect(0,232,W,40); }]);
  L.push([4,'ground', ()=>{ const gr=g.createLinearGradient(0,270,0,320); gr.addColorStop(0,pal.ground); gr.addColorStop(1,pal.near); g.fillStyle=gr; g.fillRect(0,270,W,22); }]);
  L.push([2.6,'ground', ()=>{ g.fillStyle=pal.near; g.fillRect(0,290,W,30); }]);
  // 회색 카드 + 흰 카드 (스탠드)
  L.push([4.2,'card', ()=>{ g.fillStyle='#3b3b3b'; g.fillRect(334,236,4,48); g.fillStyle='#2a2a2a'; g.fillRect(296,210,56,30); g.fillStyle='#777777'; g.fillRect(300,214,22,22); g.fillStyle='#f2f2f2'; g.fillRect(326,214,22,22); }]);
  // 주인공 (노란 우비)
  L.push([4,'subj', ()=>{ const x=171;
    g.fillStyle=pal.pants; g.fillRect(x-14,230,11,52); g.fillRect(x+3,230,11,52);
    g.fillStyle=pal.coat; g.beginPath(); g.moveTo(x-26,236); g.quadraticCurveTo(x-24,160,x,154); g.quadraticCurveTo(x+24,160,x+26,236); g.closePath(); g.fill();
    g.fillStyle=pal.skin; g.beginPath(); g.ellipse(x,136,13,15,0,0,7); g.fill();
    g.fillStyle=pal.coat; g.beginPath(); g.arc(x,131,17,Math.PI*1.02,Math.PI*1.98); g.lineTo(x+17,140); g.lineTo(x+13,140); g.arc(x,133,13,0,Math.PI,true); g.lineTo(x-17,140); g.closePath(); g.fill();
    g.fillStyle='#2b2b2b'; g.fillRect(x-6,134,3,3); g.fillRect(x+3,134,3,3); }]);
  // 굴러가는 공
  L.push([4,'ball', ()=>{ g.fillStyle=pal.ball; g.beginPath(); g.arc(370,270,12,0,7); g.fill(); g.fillStyle='#f4f1ea'; g.beginPath(); g.arc(365,265,3.5,0,7); g.fill(); }, 'move']);
  // 앞 풀과 꽃
  L.push([1.4,'near', ()=>{ g.fillStyle=pal.grass; for (let i=0;i<22;i++){ const x=i<11? i*9 : W-(i-11)*10, h=26+((i*29)%30); g.beginPath(); g.moveTo(x-3,320); g.quadraticCurveTo(x+2,320-h*.6,x+6+(i%3)*2,320-h); g.quadraticCurveTo(x+4,320-h*.5,x+4,320); g.fill(); }
    g.fillStyle=pal.flower; g.beginPath(); g.arc(58,282,7,0,7); g.fill(); g.fillStyle='#f6d860'; g.beginPath(); g.arc(58,282,2.5,0,7); g.fill(); }]);
  return L;
}

const cache = {};
PL.scene = function(scene){
  if (cache[scene]) return cache[scene];
  const pal = PAL[scene] || PAL.day, li = LIGHT[scene] || LIGHT.day;
  const layers = shapeLayers(pal, scene).map(([depth,lname,draw,move]) => {
    g.clearRect(0,0,W,H); draw();
    const d = g.getImageData(0,0,W,H).data, f = new Float32Array(W*H*4), k = li[lname];
    for (let i=0;i<d.length;i+=4){ const a=d[i+3]/255; if (!a) continue; f[i]=DEC[d[i]]*a*k; f[i+1]=DEC[d[i+1]]*a*k; f[i+2]=DEC[d[i+2]]*a*k; f[i+3]=a; }
    return {depth, data:f, move:!!move, blurCache:{}};
  });
  return cache[scene] = {scene, layers};
};

// 초점 흐림 크기 (픽셀, 지름). 85mm 렌즈, 풀프레임(가로 36mm) 기준.
PL.coc = function(N, depth, focus, f=85){
  const s=focus*1000, d=depth*1000, c=(f*f/(N*(s-f)))*Math.abs(d-s)/d;
  return c*W/36;
};

/* 장면 → 빛의 양(선형 RGB, Float32 길이 W*H*3)
   o: {scene, N, focus(m), t(초), speed(px/s), illum:[r,g,b], haze} */
PL.radiance = function(o){
  const sc = PL.scene(o.scene), out = new Float32Array(W*H*3);
  const il = o.illum || [1,1,1];
  for (const L of sc.layers){
    let data = L.data;
    const c = o.N ? PL.coc(o.N, L.depth, o.focus||4) : 0, r = Math.min(30, c/2);
    const key = r.toFixed(1);
    if (r>0.4){ data = L.blurCache[key] || (L.blurCache[key] = PL.blur(Float32Array.from(L.data), W, H, r, r)); }
    if (L.move && o.t && o.speed) data = PL.motion(data, W, H, Math.min(400, o.speed*o.t));
    for (let p=0,i=0;p<out.length;p+=3,i+=4){
      const a=data[i+3]; if (!a) continue;
      const k=1-a;
      out[p]=out[p]*k+data[i]*il[0]; out[p+1]=out[p+1]*k+data[i+1]*il[1]; out[p+2]=out[p+2]*k+data[i+2]*il[2];
    }
    // 오래된 흐림 캐시 정리
    const ks=Object.keys(L.blurCache); if (ks.length>12) delete L.blurCache[ks[0]];
  }
  if (o.haze){ const hz=o.haze, m=0.22; for (let p=0;p<out.length;p++) out[p]=out[p]*(1-hz)+m*hz; }
  return out;
};

// 색온도(K) → 그 빛의 RGB (선형, 초록=1로 맞춤). 흑체 근사.
PL.kelvinRGB = function(K){
  const t = K/100; let r,gg,b;
  r = t<=66 ? 255 : 329.698727446*Math.pow(t-60,-0.1332047592);
  gg = t<=66 ? 99.4708025861*Math.log(t)-161.1195681661 : 288.1221695283*Math.pow(t-60,-0.0755148492);
  b = t>=66 ? 255 : t<=19 ? 0 : 138.5177312231*Math.log(t-10)-305.0447927307;
  const R=PL.dec(clamp(r,0,255)/255), G=PL.dec(clamp(gg,0,255)/255), B=PL.dec(clamp(b,0,255)/255);
  return [R/G, 1, B/G];
};

/* ---------- 측정 ---------- */
// 8비트 RGBA에서 영역 평균 (0..1 sRGB)
PL.regionMean = function(px, rect){
  const [x0,y0,w,h]=rect; let r=0,gg=0,b=0,n=0;
  for (let y=y0;y<y0+h;y++) for (let x=x0;x<x0+w;x++){ const i=(y*W+x)*4; r+=px[i]; gg+=px[i+1]; b+=px[i+2]; n++; }
  return [r/n/255, gg/n/255, b/n/255];
};
PL.luma = (r,g2,b) => 0.2126*r+0.7152*g2+0.0722*b;
// 히스토그램: 64칸, 밝기 + RGB. 잘린 비율(어느 채널이든 254 이상 / 모든 채널 1 이하)
PL.histogram = function(px){
  const B=64, hl=new Uint32Array(B), hr=new Uint32Array(B), hg=new Uint32Array(B), hb=new Uint32Array(B);
  let hi=0, lo=0, n=px.length/4, sum=0, sum2=0;
  for (let i=0;i<px.length;i+=4){
    const r=px[i], gg=px[i+1], b=px[i+2], l=(0.2126*r+0.7152*gg+0.0722*b);
    hl[l>>2]++; hr[r>>2]++; hg[gg>>2]++; hb[b>>2]++;
    if (r>=254||gg>=254||b>=254) hi++;
    if (r<=1&&gg<=1&&b<=1) lo++;
    sum+=l; sum2+=l*l;
  }
  const mean=sum/n/255, sd=Math.sqrt(Math.max(0,sum2/n-(sum/n)**2))/255;
  return {hl,hr,hg,hb,hi:hi/n,lo:lo/n,mean,sd,n};
};
PL.drawHist = function(canvas, h){
  const dpr=Math.min(2,window.devicePixelRatio||1), w=canvas.clientWidth||300, hh=canvas.clientHeight||54;
  if (canvas.width!==Math.round(w*dpr)){ canvas.width=Math.round(w*dpr); canvas.height=Math.round(hh*dpr); }
  const c=canvas.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,w,hh);
  const cs=getComputedStyle(document.documentElement), ink=cs.getPropertyValue('--ink').trim()||'#888', bad=cs.getPropertyValue('--bad').trim()||'#d33';
  const B=h.hl.length, max=Math.max(1,...Array.from(h.hl).slice(1,B-1), ...Array.from(h.hr).slice(1,B-1).map(v=>v*.6));
  const bw=w/B;
  const draw=(arr,col,alpha)=>{ c.globalAlpha=alpha; c.fillStyle=col; for (let i=0;i<B;i++){ const v=Math.min(1,arr[i]/max); c.fillRect(i*bw,hh-v*(hh-4),bw+.5,v*(hh-4)); } };
  c.globalCompositeOperation='source-over';
  draw(h.hr,'#e5484d',.35); draw(h.hg,'#30a46c',.35); draw(h.hb,'#3e63dd',.35);
  draw(h.hl,ink,.55); c.globalAlpha=1;
  // 양 끝 잘림 표시
  if (h.hi>0.005){ c.fillStyle=bad; c.fillRect(w-3,0,3,hh); }
  if (h.lo>0.01){ c.fillStyle=bad; c.fillRect(0,0,3,hh); }
};

/* ---------- 레슨 엔진 ---------- */
/* cfg: {lsKey, lessons:[{id,n,lv,title,one,steps:[...]}], lab:{apply(set), get(), state(), restore(s)}, onRender} */
PL.engine = function(cfg){
  const LS = cfg.lsKey, lessons = cfg.lessons, lab = cfg.lab;
  const LV = {1:'입문',2:'기본',3:'심화'};
  let L = {id:null, step:0, done:false}, progress = {}, events = [], tab = 'lesson', tries = 0, booted = false, saveT = null;
  const LES = id => lessons.find(l=>l.id===id);
  const plain = s => String(s).replace(/<[^>]+>/g,'');

  function record(ev){ if(!booted) return; ev.at=new Date().toISOString(); ev.v=1; events.push(ev); if(events.length>600) events=events.slice(-400); save(); }
  function save(){ clearTimeout(saveT); saveT=setTimeout(()=>{ const snap={progress:JSON.stringify(progress), events:JSON.stringify(events.slice(-400)), L:JSON.stringify(L), lab:JSON.stringify(lab.state()), savedAt:new Date().toISOString()}; try{ localStorage.setItem(LS, JSON.stringify(snap)); $('saveInfo').textContent='이 브라우저에 저장됨'; }catch(e){ $('saveInfo').textContent='저장할 곳이 없어요 (사생활 보호 창?)'; } },300); }
  function load(){ try{ const d=JSON.parse(localStorage.getItem(LS)||'null'); if(!d) return; progress=JSON.parse(d.progress||'{}'); events=JSON.parse(d.events||'[]'); const l=JSON.parse(d.L||'null'); if (l&&LES(l.id)) L=l; if (d.lab) lab.restore(JSON.parse(d.lab)); }catch(e){} }

  function step(){ const les=LES(L.id); return les && les.steps[L.step]; }
  function enter(){ const st=step(); tries=0; L.answered=null; L.ok=false; if (st && st.set) lab.apply(st.set); }
  function start(id){ const les=LES(id); if(!les) return; L={id, step:0, done:false}; enter(); record({kind:'lesson-start', lesson:id}); tab='lesson'; render(); }
  function next(){ const les=LES(L.id); L.step++; if (L.step>=les.steps.length){ L.done=true; progress[les.id]={done:true, at:new Date().toISOString()}; record({kind:'lesson-done', lesson:les.id}); } else enter(); render(); if (innerWidth<=980) $('side').scrollIntoView({behavior:'smooth', block:'start'}); }
  function answer(i){ const st=step(); if (L.answered!=null) return; L.answered=i; record({kind:'predict', lesson:L.id, step:L.step, q:plain(st.q), chose:plain(st.c[i]), correct:i===st.a, answer:plain(st.c[st.a])}); render(); }
  function check(){
    const st=step(); if (!st || !st.goal || L.ok) return;
    tries++;
    let ok=false; try{ ok=st.check(lab.get()); }catch(e){ console.warn(e); }
    if (ok){ L.ok=true; record({kind:'goal', lesson:L.id, step:L.step, goal:plain(st.goal), tries, state:lab.state()}); renderPane(); renderChips(); }
    else save();
  }

  function renderChips(){
    const el=$('chips'); if(!el) return;
    el.innerHTML = lessons.map(l=>`<button class="chip ${progress[l.id]?.done?'done':''} ${L.id===l.id?'cur':''}" data-go="${l.id}"><span class="n">${progress[l.id]?.done?'✓':l.n}</span>${PL.esc(l.title)} <span class="lvl">${LV[l.lv]}</span></button>`).join('');
  }
  function renderPane(){
    const p=$('pane'); let h='';
    document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on', b.dataset.tab===tab));
    if (tab==='lesson'){
      const les=LES(L.id);
      if (!les){
        h=`<div class="lesson"><div class="kicker">시작하기</div><h2>${PL.esc(cfg.welcomeTitle)}</h2><p class="say">${cfg.welcome}</p><div class="row"><button class="btn go" data-go="${lessons[0].id}">레슨 1부터</button></div><p class="note">위 번호를 눌러 아무 레슨으로나 바로 가도 돼요. 아는 건 건너뛰어요.</p></div>`;
      } else if (L.done){
        const nx=lessons[lessons.indexOf(les)+1];
        h=`<div class="lesson"><div class="kicker">레슨 ${les.n} 완료</div><h2>${PL.esc(les.title)}</h2><div class="key"><small>외우기</small>${les.one}</div>${les.after?`<p class="note">${les.after}</p>`:''}<div class="row">${nx?`<button class="btn go" data-go="${nx.id}">다음: ${PL.esc(nx.title)}</button>`:`<span class="done-note">마지막 레슨이에요.</span>`}<button class="btn" data-go="${les.id}">다시 하기</button></div></div>`;
      } else {
        const st=step();
        h=`<div class="lesson"><div class="kicker">레슨 ${les.n}<span class="lvTag">${LV[les.lv]}</span></div><h2>${PL.esc(les.title)}</h2><div class="steps">${les.steps.map((_,i)=>`<i class="${i<L.step?'d':i===L.step?'c':''}"></i>`).join('')}</div>`;
        if (st.say) h+=`<p class="say">${st.say}</p><div class="row"><button class="btn go" data-next>다음</button></div>`;
        else if (st.q){
          h+=`<p class="q">${st.q}</p>`+st.c.map((c,i)=>{ const cls=L.answered==null?'':i===st.a?'right':i===L.answered?'wrong':''; return `<button class="choice ${cls}" data-ans="${i}" ${L.answered!=null?'disabled':''}><span class="k">${'ABCD'[i]}</span>${c}</button>`; }).join('');
          if (L.answered!=null){ const ok=L.answered===st.a; h+=`<div class="why ${ok?'':'no'}"><b>${ok?'맞아요.':'아니에요.'}</b> ${st.why}</div><div class="row"><button class="btn go" data-next>다음</button></div>`; }
        } else if (st.goal){
          h+=`<div class="goal ${L.ok?'ok':''}"><span class="tg">${L.ok?'해냈어요 ✓':'해 보기'}</span>${st.goal}</div>`;
          if (L.ok){ if (st.done) h+=`<div class="why">${st.done}</div>`; h+=`<div class="row"><button class="btn go" data-next>다음</button></div>`; }
          else h+=`<p class="hint">${st.hint||''}</p><div class="row"><button class="btn" data-skip>건너뛰기</button></div>`;
        } else if (st.key){
          h+=`<div class="key"><small>외우기</small>${st.key}</div><div class="row"><button class="btn go" data-next>레슨 끝내기</button></div>`;
        }
        h+='</div>';
      }
    } else if (tab==='cards'){
      h=`<div class="cheat"><p class="note" style="margin-top:0">레슨마다 한 줄씩. 이것만 기억해도 돼요.</p><table>${lessons.map(l=>`<tr><td><b>${PL.esc(l.title)}</b><br><span class="an">${LV[l.lv]} · <a href="#${l.id}" data-go="${l.id}">레슨 ${l.n}</a></span></td><td>${l.one}</td></tr>`).join('')}</table></div>`;
    } else {
      const pr=events.filter(e=>e.kind==='predict'), ok=pr.filter(e=>e.correct).length, gl=events.filter(e=>e.kind==='goal');
      const bad=pr.filter(e=>!e.correct).slice(-10).reverse();
      h=`<div class="stat"><div><b>${Object.values(progress).filter(x=>x.done).length}/${lessons.length}</b><span>레슨 완료</span></div><div><b>${pr.length?Math.round(ok/pr.length*100):0}%</b><span>예측 적중 (${ok}/${pr.length})</span></div><div><b>${gl.length}</b><span>해낸 목표</span></div></div>
      <p class="q" style="font-size:15px">최근 틀린 예측</p>${bad.length?`<ul class="logList">${bad.map(e=>`<li>${PL.esc(e.q)}<br><span class="m">고른 답: ${PL.esc(e.chose)} · 정답: ${PL.esc(e.answer)} · ${e.at.slice(0,10)}</span></li>`).join('')}</ul>`:'<p class="note">아직 없어요.</p>'}
      <div class="row"><button class="btn go" data-copy>기록 복사 (Claude에게 주기)</button><span class="hint" id="copyMsg"></span></div><p class="note">예측, 목표 달성(몇 번 만에 했는지), 레슨 시작·완료가 시간과 함께 남아요.</p>`;
    }
    p.innerHTML=h;
  }
  function render(){ renderChips(); renderPane(); if (cfg.onRender) cfg.onRender(); save(); }

  document.addEventListener('click', e=>{
    const t=e.target.closest('[data-go],[data-next],[data-ans],[data-skip],[data-copy],[data-tab]'); if(!t) return;
    if (t.dataset.go){ e.preventDefault(); if (location.hash==='#'+t.dataset.go) start(t.dataset.go); else location.hash=t.dataset.go; }
    else if (t.hasAttribute('data-next')) next();
    else if (t.dataset.ans!=null) answer(+t.dataset.ans);
    else if (t.hasAttribute('data-skip')){ record({kind:'skip', lesson:L.id, step:L.step}); next(); }
    else if (t.dataset.tab){ tab=t.dataset.tab; renderPane(); }
    else if (t.hasAttribute('data-copy')){ const txt=JSON.stringify({page:LS, progress, events:events.slice(-300)},null,1); (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>$('copyMsg').textContent='복사했어요').catch(()=>$('copyMsg').textContent='복사가 막혔어요'); }
  });

  load();
  const fromHash=()=>{ const h=decodeURIComponent((location.hash||'').slice(1)); if (LES(h) && (L.id!==h || L.done)) start(h); };
  if (L.id && !L.done) { const st=step(); if (st && st.set) lab.apply(st.set); }
  booted=true; fromHash(); window.addEventListener('hashchange', fromHash);
  render();
  return {check, record, render};
};
})();
