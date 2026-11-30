(()=>{const root=document.documentElement;const b=document.querySelector('#theme');let saved;try{saved=localStorage.getItem('theme')}catch{}function set(t){root.dataset.theme=t;b.textContent=t==='light'?'☾':'☀';b.setAttribute('aria-label',t==='light'?'Switch to dark mode':'Switch to light mode');try{localStorage.setItem('theme',t)}catch{}}set(saved==='light'?'light':'dark');b.addEventListener('click',()=>set(root.dataset.theme==='light'?'dark':'light'));const menu=document.querySelector('#menu-toggle'),nav=document.querySelector('#site-nav');if(menu&&nav){const close=()=>{nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false')};menu.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open))});nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){close();menu.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.nav'))close()});const mobile=matchMedia('(max-width:1200px)');if(mobile.addEventListener)mobile.addEventListener('change',close);else mobile.addListener(close);root.classList.add('menu-ready')}document.querySelector('#resume')?.addEventListener('click',()=>window.print())})();

/* Lightweight native canvas network, capped density and no third-party assets. */
(()=>{const reduce=matchMedia('(prefers-reduced-motion: reduce)');const compact=matchMedia('(max-width:800px), (pointer:coarse)');const scene=document.createElement('div');scene.className='ambient-scene';scene.setAttribute('aria-hidden','true');const canvas=document.createElement('canvas');scene.append(canvas);document.body.prepend(scene);const ctx=canvas.getContext('2d');if(!ctx)return;let w=0,h=0,dpr=1,nodes=[],frame=0,last=0,light=false;const theme=new MutationObserver(()=>{light=document.documentElement.dataset.theme==='light';if(reduce.matches||compact.matches)draw(0)});theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});light=document.documentElement.dataset.theme==='light';
function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,compact.matches?1:1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const count=Math.min(compact.matches?22:62,Math.max(compact.matches?12:20,Math.round(w*h/23000)));nodes=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.20,vy:(Math.random()-.5)*.20,r:.8+Math.random()*1.15}));draw(0)}
function draw(dt){ctx.clearRect(0,0,w,h);const rgb=light?'8,123,94':'16,201,150';const distance=w<650?108:145;for(let i=0;i<nodes.length;i++){const a=nodes[i];a.x+=a.vx*dt;a.y+=a.vy*dt;if(a.x<0||a.x>w)a.vx*=-1;if(a.y<0||a.y>h)a.vy*=-1;a.x=Math.max(0,Math.min(w,a.x));a.y=Math.max(0,Math.min(h,a.y));for(let k=i+1;k<nodes.length;k++){const b=nodes[k],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<distance){ctx.strokeStyle='rgba('+rgb+','+((1-d/distance)*.14)+')';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}ctx.fillStyle='rgba('+rgb+',.36)';ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);ctx.fill()}}
function tick(now){if(!last||now-last>=16){const dt=last?Math.min((now-last)/16.7,3):1;last=now;draw(dt)}frame=requestAnimationFrame(tick)}
function sync(){cancelAnimationFrame(frame);frame=0;last=0;if(!document.hidden&&!reduce.matches&&!compact.matches)frame=requestAnimationFrame(tick);else draw(0)}
resize();sync();addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);if(reduce.addEventListener)reduce.addEventListener('change',sync);else reduce.addListener(sync);const compactChanged=()=>{resize();sync()};if(compact.addEventListener)compact.addEventListener('change',compactChanged);else compact.addListener(compactChanged);
if(!reduce.matches&&'IntersectionObserver' in window){document.body.classList.add('motion-ready');const els=[...document.querySelectorAll('main .intro,main .card')];const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal-item');io.unobserve(e.target)}})},{threshold:.12});els.forEach((el,i)=>{el.style.setProperty('--reveal-delay',Math.min(i%4*40,120)+'ms');io.observe(el)})}
})();

(()=>{const button=document.querySelector('#resume');const card=button?.closest('.interactive-card');card?.addEventListener('click',e=>{if(!e.target.closest('button,a'))button.click()});})();


/* Fit complete grid rows in the actual viewport. Never paginate a single row. */
(()=>{
 const main=document.querySelector('main#main'),header=document.querySelector('header');
 if(!main||main.classList.contains('identity-main'))return;
 const intro=main.querySelector(':scope > .intro'),journey=main.querySelector('.journey-nav');
 if(!intro||!journey)return;
 const groups=[];
 for(const el of [...main.children]){
  if(el===intro||el===journey||el.classList.contains('resume-print'))continue;
  const grid=el.classList.contains('grid')?el:[...el.children].find(c=>c.classList.contains('grid'));
  groups.push({outer:el,grid:grid||null,nodes:grid?[...grid.children]:[el]});
 }
 if(!groups.length)return;
 const pager=document.createElement('div');pager.className='reader-pager';pager.hidden=true;pager.setAttribute('role','navigation');pager.setAttribute('aria-label','Content pages');
 const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span');
 prev.type=next.type='button';prev.className='btn';next.className='btn primary';prev.textContent='← Previous';next.textContent='View More →';count.className='reader-count';count.setAttribute('aria-live','polite');
 const onward=journey.querySelector('a.primary')?.cloneNode(true);if(onward)onward.hidden=true;
 pager.append(prev,count,next);if(onward)pager.append(onward);main.insertBefore(pager,journey);
 let rows=[],pages=[],current=0,timer=0,active=false,building=false,lastSize='';
 const hide=(node,state)=>node.classList.toggle('reader-hidden',state);
 function revealAll(){for(const g of groups){hide(g.outer,false);g.nodes.forEach(n=>hide(n,false))}}
 function measureRows(){
  rows=[];
  for(const g of groups){
   if(!g.grid){rows.push({group:g,nodes:g.nodes});continue}
   let row=null,lastTop=null;
   for(const node of g.nodes){
    const top=node.getBoundingClientRect().top;
    if(!row||Math.abs(top-lastTop)>3){row={group:g,nodes:[]};rows.push(row);lastTop=top}
    row.nodes.push(node);
   }
  }
 }
 function show(start,end){
  const visible=new Set(rows.slice(start,end).flatMap(r=>r.nodes));
  groups.forEach(g=>{g.nodes.forEach(n=>hide(n,!visible.has(n)));hide(g.outer,!g.nodes.some(n=>visible.has(n)))});
 }
 function fits(){
  const h=header?.getBoundingClientRect().height||0;
  const bar=journey.getBoundingClientRect().height||60;
  const height=window.innerHeight||document.documentElement.clientHeight;
  const padding=parseFloat(getComputedStyle(main).paddingTop)||0;
  const start=main.getBoundingClientRect().top;
  const ends=[intro,...groups.filter(g=>!g.outer.classList.contains('reader-hidden')).map(g=>g.outer)].map(n=>n.getBoundingClientRect().bottom-start);
  return Math.max(padding,...ends)<=Math.max(0,height-h-bar-12)+2;
 }
 function anchored(){let t;try{t=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}return t?rows.findIndex(r=>r.nodes.some(n=>n===t||n.contains(t))||r.group.outer===t):-1}
 function render(index,scroll=false){
  if(!active)return;
  current=Math.max(0,Math.min(index,pages.length-1));const p=pages[current];show(p.start,p.end);
  pager.hidden=false;journey.hidden=true;prev.disabled=current===0;
  next.hidden=current===pages.length-1;if(onward)onward.hidden=!next.hidden;
  count.textContent=(current+1)+' / '+pages.length;next.textContent=current===0?'View More →':'Next →';
  if(scroll){intro.setAttribute('tabindex','-1');intro.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
 }
 function rebuild(first=false){
  if(building)return;building=true;
  const previous=active&&pages[current]?rows[pages[current].start]?.nodes[0]:null;
  main.classList.add('reader-measuring');pager.hidden=true;journey.hidden=false;revealAll();measureRows();
  if(rows.length<2||fits()){active=false;pages=[];current=0;}
  else{
   pages=[];let start=0;
   while(start<rows.length){
    let end=start+1;show(start,end);
    while(end<rows.length){show(start,end+1);if(!fits())break;end++}
    pages.push({start,end});start=end;
   }
   active=pages.length>1;
   if(active){
    const target=first?anchored():previous?rows.findIndex(r=>r.nodes.includes(previous)):0;
    const i=pages.findIndex(p=>target>=p.start&&target<p.end);render(i<0?0:i)
   }else{revealAll();pager.hidden=true;journey.hidden=false}
  }
  main.classList.remove('reader-measuring');building=false;lastSize=innerWidth+'x'+innerHeight;
 }
 prev.addEventListener('click',()=>render(current-1,true));next.addEventListener('click',()=>render(current+1,true));
 window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(lastSize!==innerWidth+'x'+innerHeight)rebuild()},160)},{passive:true});
 window.addEventListener('hashchange',()=>{if(active){const a=anchored(),i=pages.findIndex(p=>a>=p.start&&a<p.end);if(i>=0)render(i,true)}});
 rebuild(true);
 if(document.fonts?.ready)document.fonts.ready.then(()=>rebuild(false));
 window.addEventListener('beforeprint',revealAll);window.addEventListener('afterprint',()=>rebuild(false));
})();
