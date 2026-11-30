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

/* Keep the opening introduction and real content visible. Only divide long card lists.
   Buttons sit after content, never on an empty or fixed overlay. */
(()=>{
 const main=document.querySelector('main#main');
 if(!main||main.classList.contains('identity-main')||document.body.classList.contains('compact-page'))return;
 const intro=main.querySelector(':scope > .intro'),journey=main.querySelector('.journey-nav');
 if(!intro||!journey)return;
 const groups=[],units=[];
 for(const el of [...main.children]){
  if(el===intro||el===journey||el.classList.contains('resume-print'))continue;
  const grid=el.classList.contains('grid')?el:[...el.children].find(c=>c.classList.contains('grid'));
  if(grid&&grid.children.length){
   const group={outer:el,nodes:[...grid.children]};groups.push(group);
   for(const node of group.nodes)units.push({node,group});
  }else{
   const group={outer:el,nodes:[el]};groups.push(group);units.push({node:el,group});
  }
 }
 if(units.length<2)return;
 const pager=document.createElement('div');pager.className='reader-pager';pager.hidden=true;pager.setAttribute('role','navigation');pager.setAttribute('aria-label','More content');
 const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span');
 prev.type=next.type='button';prev.className='btn';next.className='btn primary';prev.textContent='← Previous';next.textContent='View More →';count.className='reader-count';count.setAttribute('aria-live','polite');
 pager.append(prev,count,next);main.insertBefore(pager,journey);
 let pages=[],current=0,timer=0,active=false;
 const hide=(node,state)=>node.classList.toggle('reader-hidden',state);
 function show(start,end){
  units.forEach((u,i)=>hide(u.node,i<start||i>=end));
  groups.forEach(g=>hide(g.outer,!g.nodes.some(node=>!node.classList.contains('reader-hidden'))));
 }
 function available(){return Math.max(380,(window.innerHeight||document.documentElement.clientHeight)-(document.querySelector('header')?.getBoundingClientRect().height||0)-24)}
 function contentHeight(){return Math.ceil(journey.getBoundingClientRect().top-main.getBoundingClientRect().top)}
 function anchored(){let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}return target?units.findIndex(u=>u.node===target||u.node.contains(target)||u.group.outer===target):-1}
 function render(index,scroll=false){
  current=Math.max(0,Math.min(index,pages.length-1));const p=pages[current];show(p.start,p.end);
  pager.hidden=!active;journey.hidden=active&&current<pages.length-1;
  prev.disabled=current===0;next.hidden=current===pages.length-1;
  count.textContent='Page '+(current+1)+' of '+pages.length;next.textContent=current===0?'View More →':'Next →';
  if(scroll){intro.setAttribute('tabindex','-1');intro.focus({preventScroll:true});window.scrollTo(0,0)}
 }
 function rebuild(first=false){
  const old=active&&pages[current]?pages[current].start:0;
  main.classList.add('reader-measuring');pager.hidden=true;journey.hidden=false;show(0,units.length);
  if(contentHeight()<=available()){active=false;pages=[];current=0;main.classList.remove('reader-measuring');return}
  pages=[];let start=0;
  while(start<units.length){
   let end=start+1;
   show(start,end);
   // Each view must include at least one complete content card; scrolling remains available.
   while(end<units.length){
    show(start,end+1);
    if(contentHeight()>available())break;
    end++;
   }
   pages.push({start,end});start=end;
  }
  active=pages.length>1;
  if(!active){show(0,units.length);pager.hidden=true;journey.hidden=false}
  else{const target=first?anchored():-1;const found=pages.findIndex(p=>(target>=0?target:old)>=p.start&&(target>=0?target:old)<p.end);render(found<0?0:found)}
  main.classList.remove('reader-measuring');
 }
 prev.addEventListener('click',()=>render(current-1,true));next.addEventListener('click',()=>render(current+1,true));
 window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>rebuild(),200)},{passive:true});
 window.addEventListener('hashchange',()=>{if(active){const a=anchored(),i=pages.findIndex(p=>a>=p.start&&a<p.end);if(i>=0)render(i,true)}});
 rebuild(true);
})();
