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
/* Progressive enhancement: retain all original content and paginate only if needed. */
(()=>{
const main=document.querySelector('main#main'),header=document.querySelector('header'),footer=document.querySelector('footer');
if(!main||!header)return;
const units=[],parents=[],hero=main.querySelector('.identity-hero');
const isPrint=el=>el.classList.contains('resume-print');
const add=nodes=>{if(nodes.length)units.push(nodes)};
for(const el of [...main.children]){
 if(isPrint(el))continue;
 if(el===hero){
  const copy=el.querySelector('.identity-copy'),visual=el.querySelector('.identity-visual');
  if(copy){
   const items=[...copy.children];add(items.slice(0,4));
   for(const child of items.slice(4))add([child]);
   parents.push(copy);
  }
  if(visual)add([visual]);
  parents.push(el);continue;
 }
 if(el.classList.contains('grid')){
  for(const child of [...el.children])add([child]);parents.push(el);continue;
 }
 const grid=[...el.children].find(x=>x.classList.contains('grid'));
 if(grid){
  for(const child of [...grid.children])add([child]);parents.push(grid,el);continue;
 }
 add([el]);
}
if(units.length<2)return;
const pager=document.createElement('div');pager.className='reader-pager';pager.setAttribute('role','navigation');pager.setAttribute('aria-label','Content pages');
const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span');
prev.type=next.type='button';prev.className='btn';next.className='btn primary';prev.textContent='← Previous';next.textContent='View More →';count.className='reader-count';count.setAttribute('aria-live','polite');pager.append(prev,count,next);main.append(pager);
const all=units.flat(),hidden='reader-hidden';let pages=[],current=0,active=false,resizeTimer=0,building=false;
function show(start,end){
 for(let i=0;i<units.length;i++)for(const node of units[i])node.classList.toggle(hidden,i<start||i>=end);
 for(const parent of parents){parent.classList.toggle(hidden,!all.some(node=>parent.contains(node)&&!node.classList.contains(hidden)))}
 if(hero){const copy=hero.querySelector('.identity-copy'),visual=hero.querySelector('.identity-visual');hero.classList.toggle('reader-single',!!(copy?.classList.contains(hidden)||visual?.classList.contains(hidden)))}
}
function height(){return Math.ceil(main.getBoundingClientRect().height+header.getBoundingClientRect().height+(footer?.getBoundingClientRect().height||0))}
function limit(){return Math.floor(window.innerHeight||document.documentElement.clientHeight)}
function targetUnit(){const hash=location.hash.slice(1);if(!hash)return -1;let target;try{target=document.getElementById(decodeURIComponent(hash))}catch{return -1}return target?units.findIndex(nodes=>nodes.some(n=>n===target||n.contains(target))):-1}
function display(i,move=false){
 if(!active||!pages.length)return;
 current=Math.max(0,Math.min(i,pages.length-1));
 const page=pages[current];show(page.start,page.end);
 prev.disabled=current===0;next.disabled=current===pages.length-1;
 next.textContent=current===0?'View More →':current===pages.length-1?'Next →':'Next →';
 count.textContent='Page '+(current+1)+' of '+pages.length;
 main.classList.toggle('reader-content-overflow',height()>limit()+4);
 if(move){main.setAttribute('tabindex','-1');main.focus({preventScroll:true});window.scrollTo(0,0)}
}
function rebuild(useHash=false){
 if(building)return;building=true;
 const old=active&&pages[current]?pages[current].start:0;
 const target=useHash?targetUnit():-1;
 main.classList.add('reader-measuring');main.classList.remove('reader-active','reader-content-overflow');show(0,units.length);
 if(height()<=limit()+3){active=false;pages=[];current=0;main.classList.remove('reader-measuring');building=false;return}
 main.classList.add('reader-active');active=true;
 count.textContent='Page 1 of '+units.length;next.textContent='View More →';prev.disabled=false;next.disabled=false;
 pages=[];let start=0;
 while(start<units.length){
  let best=start+1;
  for(let end=start+1;end<=units.length;end++){
   show(start,end);
   if(height()<=limit()+3){best=end}else if(end>start+1)break;
  }
  pages.push({start,end:best});start=best;
 }
 if(pages.length===1){active=false;main.classList.remove('reader-active');show(0,units.length)}
 else{const index=pages.findIndex(p=>(target>=0?target:old)>=p.start&&(target>=0?target:old)<p.end);display(index<0?0:index)}
 main.classList.remove('reader-measuring');building=false;
}
prev.addEventListener('click',()=>display(current-1,true));next.addEventListener('click',()=>display(current+1,true));
function schedule(){clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>rebuild(false),160)}
window.addEventListener('resize',schedule,{passive:true});
window.addEventListener('hashchange',()=>{if(active){const unit=targetUnit();const i=pages.findIndex(p=>unit>=p.start&&unit<p.end);if(i>=0)display(i,true)}});
rebuild(true);
if(document.fonts?.ready)document.fonts.ready.then(()=>rebuild(true));
})();
