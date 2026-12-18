// Les chapitres restent des ancres. Les études partagent la page et son défilement.
(()=>{
const root=document.documentElement;
const $=s=>document.querySelector(s);
const chapters={top:'Accueil',adn:'Notre ADN',simulations:'Exemples',poles:'Pôles',operations:'Opérations',methode:'Méthode'};
const cases=new Map();
const originalTitle=document.title;
const compact=matchMedia('(max-width:760px)');
const quiet=()=>root.dataset.motion==='soft'||matchMedia('(prefers-reduced-motion:reduce)').matches;
const exit='<button class="exit">Fermer　×</button>';
$('#hd .r').insertAdjacentHTML('beforeend','<button id="menuKey" aria-haspopup="dialog" aria-controls="index" aria-expanded="false">Menu</button>');
document.body.insertAdjacentHTML('beforeend',`
<dialog class="screen" id="index" aria-label="Sommaire">${exit}
${Object.entries(chapters).map(([id,label],i)=>`<a class="cond" href="#${id}"><small>0${i+1}</small>${label}</a>`).join('')}
</dialog>
<dialog class="screen" id="project" aria-labelledby="studyTitle">${exit}
<img alt=""><div class="caption"><small>Étude du studio · Marque fictive</small><h2 class="cond" id="studyTitle"></h2><p></p></div>
</dialog>`);
const menu=$('#index'),key=$('#menuKey'),project=$('#project'),photo=$('#project img');
let generation=0,animations=[],source,returning=false;
function reset(){
 generation++;
 animations.forEach(a=>a.cancel());
 animations=[];
 $('#curtain')?.remove();
 return generation;
}
function motion(el,frames,duration,delay=0){
 if(quiet()||!el.animate)return Promise.resolve();
 const rate=compact.matches ? .62 : 1;
 const a=el.animate(frames,{duration:duration*rate,delay:delay*rate,easing:'cubic-bezier(.68,0,.18,1)',fill:'both'});
 animations.push(a);
 return a.finished.catch(()=>{});
}
function show(d){
 d.showModal();
 window.lenis?.stop();
 key.setAttribute('aria-expanded',menu.open);
}
function close(d){
 d.close();
 key.setAttribute('aria-expanded',menu.open);
 window.lenis?.start();
}
key.onclick=()=>{
 reset();
 show(menu);
 motion(menu,[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],370);
 menu.querySelectorAll('a').forEach((a,i)=>motion(a,[{opacity:0,transform:'translateY(35%)'},{opacity:1,transform:'none'}],340,100+i*36));
};
async function dismiss(){
 const token=reset();
 await motion(menu,[{clipPath:'inset(0)'},{clipPath:'inset(0 0 100%)'}],270);
 if(token===generation)close(menu);
}
menu.querySelector('button').onclick=dismiss;
menu.oncancel=e=>{e.preventDefault();dismiss()};
function position(y){
 if(window.lenis)window.lenis.scrollTo(y,{immediate:true,force:true});
 else scrollTo(0,y);
}
function enter(id,y){
 const el=document.getElementById(id);
 position(y??(scrollY+el.getBoundingClientRect().top));
 el.tabIndex=-1;
 el.focus({preventScroll:true});
 $('#hd').classList.remove('hide');
}
async function chapter(id,y){
 const token=reset();
 if(menu.open)close(menu);
 if(project.open)close(project);
 document.title=originalTitle;
 if(quiet()){enter(id,y);return}
 const veil=document.createElement('div');
 veil.id='curtain';
 veil.setAttribute('aria-hidden','true');
 veil.className=['top','simulations'].includes(id)?'cond':'cut';
 veil.innerHTML='<b>N</b><b>M</b><b>D</b>';
 document.body.append(veil);
 const sweep=out=>Promise.all([...veil.children].map((b,i)=>motion(b,
 [{transform:out?'none':'translateY(101%)'},{transform:out?'translateY(-101%)':'none'}],245,i*32)));
 await sweep(false);
 if(token!==generation)return;
 enter(id,y);
 if(id==='adn')motion($('.nmd-dna-visual'),[{transform:'scale(1.65) rotate(-8deg)'},{transform:'none'}],900);
 await sweep(true);
 if(token===generation)veil.remove();
}
function push(hash,extra={}){
 // Un fragment sans cible empêche le navigateur de déplacer le décor pendant le retour.
 history.replaceState({...history.state,y:scrollY},'',extra.study?'#portfolio':location.href);
 history.pushState(extra,'',hash);
}
history.scrollRestoration='manual';
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
 const id=a.hash.slice(1);
 if(!Object.hasOwn(chapters,id))return;
 e.preventDefault();
 if(location.hash!==a.hash)push(a.hash);
 chapter(id);
});
function frame(){
 const r=source.getBoundingClientRect();
 if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)
  return {...full,opacity:0};
 return {transformOrigin:'0 0',transform:`translate(${r.x}px,${r.y}px) scale(${r.width/innerWidth},${r.height/innerHeight})`};
}
const full={transformOrigin:'0 0',transform:'none'};
function study(article,index){
 reset();
 source=article.querySelector('.site');
 const image=article.querySelectorAll('img')[index]||article.querySelector('img');
 if(image.closest('.bp:not(.hero),figure.mat'))source=image;
 photo.src=image.currentSrc||image.src;
 photo.alt=image.alt;
 const title=article.querySelector('.case-meta b').textContent;
 $('#studyTitle').textContent=title;
 document.title=title+' · NMD Studio';
 $('#project p').textContent=article.querySelector('.case-meta span').textContent;
 if(!project.open)show(project);
 motion(photo,[frame(),full],570);
 motion($('#project .caption'),[{opacity:0,transform:'translateY(5%)'},{opacity:1,transform:'none'}],420,240);
}
async function collapse(y){
 const token=reset();
 if(y!=null)position(y);
 motion($('#project .caption'),[{opacity:1},{opacity:0}],160);
 motion(project.querySelector('.exit'),[{opacity:1},{opacity:0}],110);
 await motion(photo,[full,frame()],440);
 if(token!==generation)return;
 close(project);
 if(y!=null)position(y);
 document.title=originalTitle;
 source.closest('.case').querySelector('.expand').focus({preventScroll:true});
}
function back(){
 if(returning)return;
 if(history.state?.study){returning=true;history.back()}
 else{
 history.replaceState({y:scrollY},'','#simulations');
 collapse();
 }
}
project.querySelector('button').onclick=back;
project.oncancel=e=>{e.preventDefault();back()};
document.querySelectorAll('.case').forEach(article=>{
 const hash='#projet-'+article.dataset.case;
 cases.set(hash,article);
 const button=document.createElement('button');
 button.className='expand';
 button.textContent='Explorer';
 button.setAttribute('aria-label','Explorer '+article.querySelector('.case-meta b').textContent);
 article.querySelector('.case-meta').append(button);
 article.onclick=e=>{
  if(e.target.closest('button:not(.expand),a,input')||!e.target.closest('.expand,.site'))return;
  const images=[...article.querySelectorAll('img')];
  let image=e.target.closest('.bp,figure')?.querySelector('img')||e.target;
  // Le calque supérieur peut être transparent au moment du clic.
  if(article.dataset.case==='rivage')
   image=article.querySelector(getComputedStyle(article.querySelector('.dusk')).opacity>.5?'.dusk img':'.day img');
  if(article.dataset.case==='zephyr')
   image=article.querySelector(getComputedStyle(article.querySelector('.arch')).opacity>.5?'.arch':'.patio');
  const index=Math.max(0,images.indexOf(image));
  push(hash,{study:true,index,y:scrollY});
  study(article,index);
 };
});
function route(initial=false){
 returning=false;
 const article=cases.get(location.hash),state=history.state;
 if(menu.open)close(menu);
 if(article){
  position(state?.y??(scrollY+article.getBoundingClientRect().top));
  study(article,state?.index);
 }else if(project.open)collapse(state?.y);
 else{
  const id=location.hash==='#portfolio'?'simulations':location.hash.slice(1)||'top';
  if(Object.hasOwn(chapters,id)){
   if(initial)enter(id,state?.y);
   else chapter(id,state?.y);
  }
 }
}
addEventListener('popstate',()=>route());
if(location.hash)addEventListener('load',()=>requestAnimationFrame(()=>route(true)),{once:true});
const links=document.querySelectorAll('#index a,#hd nav a');
let active;
function highlight(){
 const current=Object.keys(chapters).filter(id=>document.getElementById(id).getBoundingClientRect().top<innerHeight*.45).pop();
 if(current===active)return;
 active=current;
 links.forEach(a=>a.hash==='#'+active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',highlight,{passive:true});
highlight();
})();
