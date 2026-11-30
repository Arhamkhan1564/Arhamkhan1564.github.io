(()=>{const root=document.documentElement;const b=document.querySelector('#theme');let saved;try{saved=localStorage.getItem('theme')}catch{}function set(t){root.dataset.theme=t;b.textContent=t==='light'?'☾':'☀';b.setAttribute('aria-label',t==='light'?'Switch to dark mode':'Switch to light mode');try{localStorage.setItem('theme',t)}catch{}}set(saved==='light'?'light':'dark');b.addEventListener('click',()=>set(root.dataset.theme==='light'?'dark':'light'));document.querySelector('#resume')?.addEventListener('click',()=>window.print())})();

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



/* Stable screen measurement: browser address bar movement must not turn pages. */
const portfolioViewport=(()=>{
 const probe=document.createElement('div');probe.className='viewport-probe';probe.setAttribute('aria-hidden','true');document.body.append(probe);
 const mobile=matchMedia('(max-width:800px), (max-width:950px) and (pointer:coarse)');
 return {mobile,height:()=>mobile.matches?Math.round(probe.getBoundingClientRect().height||document.documentElement.clientHeight||innerHeight):innerHeight,key:()=>document.documentElement.clientWidth+'x'+Math.round(mobile.matches?probe.getBoundingClientRect().height||innerHeight:innerHeight)};
})();
/* Paginate only genuine overflow. The initial heading is never a content unit. */
(()=>{
 const main=document.querySelector('main#main'),header=document.querySelector('header');
 if(!main||main.classList.contains('identity-main'))return;
 const intro=main.querySelector(':scope > .intro');if(!intro)return;
 const onward={url:main.dataset.nextUrl||'index.html',label:main.dataset.nextLabel||'Home'};
 const direct=main.querySelector('.section-next');
 const groups=[];
 for(const el of [...main.children]){
  if(el===intro||el.classList.contains('resume-print'))continue;
  const grid=el.classList.contains('grid')?el:[...el.children].find(c=>c.classList.contains('grid'));
  if(grid&&grid.children.length)groups.push({outer:el,grid,nodes:[...grid.children]});
  else if(el.classList.contains('card')||el.querySelector('.card'))groups.push({outer:el,grid:null,nodes:[el]});
 }
 if(!groups.length)return;
 const pager=document.createElement('div');pager.className='reader-pager';pager.hidden=true;pager.setAttribute('role','navigation');pager.setAttribute('aria-label','Content pages');
 const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span'),endLink=document.createElement('a');
 endLink.className='btn primary';endLink.href=onward.url;endLink.textContent='Next: '+onward.label+' →';endLink.hidden=true;
 prev.type=next.type='button';prev.className='btn';next.className='btn primary';prev.textContent='← Previous';next.textContent='View More →';count.className='reader-count';count.setAttribute('aria-live','polite');
 pager.append(prev,count,next,endLink);main.append(pager);
 let rows=[],pages=[],current=0,active=false,timer=0,building=false,lastSize='';
 const hide=(node,state)=>node.classList.toggle('reader-hidden',state);
 function revealAll(){groups.forEach(g=>{hide(g.outer,false);g.nodes.forEach(n=>hide(n,false))})}
 function measureRows(){
  rows=[];
  for(const g of groups){
   if(!g.grid){rows.push({group:g,nodes:g.nodes});continue}
   // Grid tracks determine the number of cards per row, independent of text heights.
   const tracks=getComputedStyle(g.grid).gridTemplateColumns.trim().split(/\s+/).filter(Boolean);
   const cols=Math.max(1,tracks[0]==='none'?1:tracks.length);
   for(let i=0;i<g.nodes.length;i+=cols)rows.push({group:g,nodes:g.nodes.slice(i,i+cols)});
  }
 }
 function show(start,end){
  const visible=new Set(rows.slice(start,end).flatMap(r=>r.nodes));
  groups.forEach(g=>{g.nodes.forEach(n=>hide(n,!visible.has(n)));hide(g.outer,!g.nodes.some(n=>visible.has(n)))});
 }
 function fits(reserve=0){
  const top=main.getBoundingClientRect().top,headerHeight=header?.getBoundingClientRect().height||0;
  const bottom=Math.max(intro.getBoundingClientRect().bottom,...groups.filter(g=>!g.outer.classList.contains('reader-hidden')).map(g=>g.outer.getBoundingClientRect().bottom));
  return bottom-top<=Math.max(0,portfolioViewport.height()-headerHeight-reserve-64)+3;
 }
 function anchor(){let t;try{t=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}return t?rows.findIndex(r=>r.nodes.some(n=>n===t||n.contains(t))||r.group.outer===t):-1}
 function render(i,scroll=false){
  if(!active)return;current=Math.max(0,Math.min(i,pages.length-1));const page=pages[current];
  show(page.start,page.end);pager.hidden=false;
  prev.disabled=current===0;
  const last=current===pages.length-1;
  next.hidden=last;endLink.hidden=true;next.disabled=false;
  if(direct)direct.hidden=true;
  next.textContent=current===0?'View More →':'Next →';count.textContent=(current+1)+' / '+pages.length;
  if(scroll){intro.setAttribute('tabindex','-1');intro.focus({preventScroll:true});window.scrollTo(0,0)}
 }
 function rebuild(first=false){
  if(building)return;building=true;
  const prior=active&&pages[current]?rows[pages[current].start]?.nodes[0]:null;
  main.classList.add('reader-measuring');pager.hidden=true;if(direct)direct.hidden=false;revealAll();measureRows();
  if(rows.length<2||fits(direct&&!direct.hidden?65:0)){active=false;pages=[];current=0;revealAll()}
  else{
   pages=[];let start=0;
   while(start<rows.length){
    let end=start+1;show(start,end);
    // A complete row always stays visible, even on a very short screen.
    while(end<rows.length){show(start,end+1);if(!fits(70))break;end++}
    pages.push({start,end});start=end;
   }
   active=pages.length>1;
   if(!active)revealAll();
   else{const target=first?anchor():prior?rows.findIndex(r=>r.nodes.includes(prior)):0;const i=pages.findIndex(p=>target>=p.start&&target<p.end);render(i<0?0:i)}
  }
  main.classList.remove('reader-measuring');building=false;lastSize=portfolioViewport.key();
 }
 prev.addEventListener('click',()=>render(current-1,true));next.addEventListener('click',()=>{if(active&&current<pages.length-1)render(current+1,true)});
 window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(lastSize!==portfolioViewport.key())rebuild(false)},180)},{passive:true});
 window.addEventListener('hashchange',()=>{if(active){const a=anchor(),i=pages.findIndex(p=>a>=p.start&&a<p.end);if(i>=0)render(i,true)}});
 rebuild(true);
 if(document.fonts?.ready)document.fonts.ready.then(()=>rebuild(false));
 window.addEventListener('beforeprint',revealAll);window.addEventListener('afterprint',()=>rebuild(false));
})();

/* Home on phones: first view always has the name, role and portrait.
   The rest becomes a second view only when it cannot fit in the first. */
(()=>{
 const main=document.querySelector('main.identity-main'),hero=main?.querySelector('.identity-hero'),copy=hero?.querySelector('.identity-copy'),visual=hero?.querySelector('.identity-visual'),bottom=main?.querySelector('.identity-bottom');
 if(!main||!hero||!copy||!visual||!bottom)return;
 const first=[copy.querySelector('.identity-kicker'),copy.querySelector('h1'),copy.querySelector('.identity-role'),visual].filter(Boolean);
 const second=[copy.querySelector('.identity-lead'),copy.querySelector('.identity-bio'),copy.querySelector('.identity-actions'),copy.querySelector('.identity-social'),bottom].filter(Boolean);
 if(!first.length||!second.length)return;
 const pager=document.createElement('div');pager.className='reader-pager phone-home-pager';pager.hidden=true;pager.setAttribute('role','navigation');pager.setAttribute('aria-label','Home pages');
 const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span'),end=document.createElement('a');
 prev.type=next.type='button';prev.className='btn';next.className=end.className='btn primary';prev.textContent='← Previous';next.textContent='View More →';end.textContent='Next: About →';end.href='about.html';count.className='reader-count';count.setAttribute('aria-live','polite');pager.append(prev,count,next,end);main.append(pager);
 let current=0,active=false,timer=0,lastSize='';
 const toggle=(nodes,hide)=>nodes.forEach(n=>n.classList.toggle('reader-hidden',hide));
 function reveal(){toggle(first,false);toggle(second,false);pager.hidden=true}
 function display(i,scroll=false){current=i;toggle(first,i!==0);toggle(second,i!==1);pager.hidden=false;prev.disabled=i===0;next.hidden=i===1;end.hidden=true;count.textContent=(i+1)+' / 2';if(scroll)window.scrollTo(0,0)}
 function rebuild(){reveal();const wasActive=active;active=false;if(portfolioViewport.mobile.matches){
 const top=main.getBoundingClientRect().top,extent=Math.max(hero.getBoundingClientRect().bottom,bottom.getBoundingClientRect().bottom)-top;
 const headerHeight=document.querySelector('header')?.getBoundingClientRect().height||0;
 if(extent>portfolioViewport.height()-headerHeight-76){active=true;display(wasActive?current:0)}
 }lastSize=portfolioViewport.key()}
 prev.addEventListener('click',()=>{if(active)display(0,true)});next.addEventListener('click',()=>{if(active)display(1,true)});
 window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(lastSize!==portfolioViewport.key())rebuild()},180)},{passive:true});
 window.addEventListener('beforeprint',reveal);window.addEventListener('afterprint',rebuild);
 rebuild();if(document.fonts?.ready)document.fonts.ready.then(rebuild);
})();

/* Keep the selected mobile tab in view without moving the document vertically. */
(()=>{
 const nav=document.querySelector('#site-nav');if(!nav)return;
 const compact=matchMedia('(max-width:1200px)'),key='portfolioTabStripScroll';
 function sync(){
  if(!compact.matches)return;
  const active=nav.querySelector('[aria-current="page"]');
  if(!active)return;
  let saved=0;try{saved=Number(sessionStorage.getItem(key))||0}catch{}
  nav.scrollLeft=saved;
  const viewport=nav.getBoundingClientRect(),item=active.getBoundingClientRect();
  if(item.left<viewport.left+3)nav.scrollLeft+=item.left-viewport.left-8;
  else if(item.right>viewport.right-3)nav.scrollLeft+=item.right-viewport.right+8;
 }
 nav.addEventListener('click',e=>{if(e.target.closest('a')){try{sessionStorage.setItem(key,String(nav.scrollLeft))}catch{}}});
 window.addEventListener('pageshow',sync);
 window.addEventListener('resize',sync,{passive:true});
 sync();
})();

/* Move the original theme control, not a duplicate, into the mobile dock. */
(()=>{
 const theme=document.getElementById('theme'),dock=document.querySelector('.floating-controls'),headerNav=document.querySelector('header .nav');
 if(!theme||!dock||!headerNav)return;
 const mobile=matchMedia('(max-width:800px), (max-width:950px) and (pointer:coarse)');
 function place(){const parent=mobile.matches?dock:headerNav;if(theme.parentElement!==parent)parent.append(theme)}
 place();if(mobile.addEventListener)mobile.addEventListener('change',place);else mobile.addListener(place);
})();
