// Les chapitres restent des ancres. Les études partagent la page et son défilement.
(()=>{
const root=document.documentElement;
const $=s=>document.querySelector(s);
const chapters={top:'Accueil',simulations:'Expériences',pourquoi:'Studio',adn:'Notre ADN',poles:'Expertises',operations:'Opérations',methode:'Méthode',end:'Contact'};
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
<div class="story" data-lenis-prevent>
  <div class="stage"></div>
  <div class="distance" aria-hidden="true"></div>
</div>
<div class="credits"><b id="studyTitle"></b><small>Concept fictif</small></div>
<div class="transport">
  <button type="button" class="prev" aria-label="Étape précédente"><svg viewBox="0 0 24 24"><path d="M21 12H3M11 4L3 12L11 20"/></svg></button>
  <div class="track">
    <div><output></output><span class="hint">Défiler pour explorer</span></div>
    <input type="range" min="0" max="1000" value="0" aria-label="Progression de l’expérience" data-lenis-prevent>
  </div>
  <button type="button" class="next"><span></span><svg viewBox="0 0 24 24"><path d="M3 12H21M13 4L21 12L13 20"/></svg></button>
</div>
<img class="bridge" alt="">
</dialog>`);
const menu=$('#index'),key=$('#menuKey'),project=$('#project'),photo=$('.bridge');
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
 if(project.open){unmount();close(project);}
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
 history.replaceState({...history.state,y:scrollY},'',extra.study?(extra.hero?'#top':'#portfolio'):location.href);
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
// Chaque histoire conserve le rendu d’origine. La molette, le doigt, la piste
// et les touches de direction pilotent la même progression normalisée.
const stories={
 oued:[[0,'Esquisse'],[.54,'Structure'],[1,'Matière']],
 rivage:[[0,'Après-midi'],[.405,'Visite'],[.55,'La villa'],[1,'Crépuscule']],
 braise:[[0,'Le feu'],[.353,'Poulpe'],[.647,'Agneau'],[1,'La table']],
 zephyr:[[0,'Le seuil'],[.26,'Sous l’arche'],[.67,'Le patio'],[1,'La suite']]
};
const story=$('.story'),stage=$('.stage'),range=$('.track input');
const prev=$('.transport .prev'),next=$('.transport .next');
let current,steps,progress=0,activeStep=-1,flight=0;
function followingStep(){
 // Un point de visite reste dans le même chapitre quel que soit le cadrage.
 if(current.dataset.case==='rivage'&&progress>=.3&&progress<.46)return steps[2];
 return steps.find(([x])=>x>progress+.012);
}
function render(p){
 progress=Math.max(0,Math.min(1,p));
 if(!current)return;
 stage.style.setProperty('--p',progress);
 window.NMDcases[current.dataset.case](progress);
 range.value=Math.round(progress*1000);
 range.style.setProperty('--played',progress*100+'%');
 prev.disabled=progress<=.001;
 const index=steps.reduce((n,[x],i)=>Math.abs(progress-x)<Math.abs(progress-steps[n][0])?i:n,0);
 const following=followingStep();
 const text=following?following[1]:'Projet suivant';
 if(next.querySelector('span').textContent!==text)next.querySelector('span').textContent=text;
 next.setAttribute('aria-label',following?'Aller à l’étape '+following[1]:'Projet suivant');
 if(index!==activeStep){
  activeStep=index;
  $('.track output').textContent='0'+(index+1)+' / 0'+steps.length+'　'+steps[index][1];
  range.setAttribute('aria-valuetext',steps[index][1]);
 }
}
function scrollDistance(){return Math.max(1,story.scrollHeight-story.clientHeight)}
function stop(){cancelAnimationFrame(flight);flight=0}
function syncMotion(){
 story.classList.toggle('stepped',quiet());
}
new MutationObserver(syncMotion).observe(root,{attributes:true,attributeFilter:['data-motion']});
syncMotion();
function seek(p,tween=false){
 stop();
 if(quiet()){render(p);return}
 const from=progress,start=performance.now();
 function frame(t){
  const u=tween&&!quiet()?Math.min(1,(t-start)/(compact.matches?560:820)):1;
  const x=from+(p-from)*u*u*(3-2*u);
  story.scrollTop=x*scrollDistance();
  render(x);
  flight=u<1?requestAnimationFrame(frame):0;
 }
 frame(start);
}
story.addEventListener('scroll',()=>{if(!flight&&project.open&&!quiet())render(story.scrollTop/scrollDistance())},{passive:true});
for(const event of ['pointerdown','wheel','touchstart'])story.addEventListener(event,stop,{passive:true});
range.oninput=()=>seek(+range.value/1000);
prev.onclick=()=>seek([...steps].reverse().find(([x])=>x<progress-.012)?.[0]??0,true);
next.onclick=()=>{
 const to=followingStep();
 if(to)return seek(to[0],true);
 const list=[...cases.values()],article=list[(list.indexOf(current)+1)%list.length];
 history.replaceState({...history.state,hero:false},'','#projet-'+article.dataset.case);
 study(article,false,true);
};
// Le navigateur peut recentrer une cible au focus dans le conteneur sticky.
stage.addEventListener('focusin',()=>{
 if(!flight&&project.open&&!quiet())story.scrollTop=progress*scrollDistance();
});
project.onkeydown=e=>{
 if(e.target===range||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 const btn={ArrowLeft:prev,ArrowRight:next,ArrowDown:next,ArrowUp:prev,PageUp:prev,PageDown:next}[e.key];
 if(btn){e.preventDefault();btn.click()}
};
function unmount(){
 stop();
 if(!current)return;
 stage.querySelectorAll('details').forEach(el=>el.open=false);
 const sound=stage.querySelector('.sound[aria-pressed=true]');
 if(sound)sound.click();
 current.querySelector('.frame').append(stage.firstElementChild);
 current=null;
}
function frame(){
 const r=source.getBoundingClientRect();
 if(r.bottom<0||r.top>innerHeight)return {...full,opacity:0};
 return {transformOrigin:'0 0',transform:'translate('+r.left+'px,'+r.top+'px) scale('+r.width/innerWidth+','+r.height/innerHeight+')'};
}
const full={transformOrigin:'0 0',transform:'none'};
let trigger;
function study(article,fromHero=false,cycling=false){
 reset();
 unmount();
 current=article;
 const id=article.dataset.case,first=article.querySelector('.cover');
 if(!cycling){
  trigger=fromHero?$('#featured'):first;
  source=fromHero?$('#top'):first;
 }
 const title=first.getAttribute('aria-label').split(' · ')[0];
 $('#studyTitle').textContent=title;
 document.title=title+' · NMD Studio';
 project.dataset.scene=id;
 steps=stories[id];
 activeStep=-1;
 stage.append(article.querySelector('.site'));
 $('.distance').style.height=(steps.length-1)*90+'%';
 if(!project.open)show(project);
 seek(0);
 if(cycling)project.querySelector('.exit').focus({preventScroll:true});
 const img=first.querySelector('img');
 photo.src=img.currentSrc||img.src;
 if(!quiet()){
  const start={opacity:1,...(cycling?full:frame())};
  motion(stage,[{opacity:0},{opacity:1}],360);
  motion(photo,[start,{...full,opacity:1,offset:.46},{transform:'scale(1.12)',opacity:0}],850);
  motion($('.transport'),[{transform:'translateY(100%)'},{transform:'none'}],460,380);
  motion($('.credits'),[{opacity:0},{opacity:1}],380,400);
 }
}
async function collapse(y){
 const token=reset();
 stop();
 if(y!=null)position(y);
 // L’image de départ se reforme avant de retrouver les limites de sa couverture.
 if(!quiet()){
  motion(stage,[{opacity:1},{opacity:0}],320);
  motion($('.credits'),[{opacity:1},{opacity:0}],180);
  motion($('.transport'),[{opacity:1},{opacity:0}],160);
  motion(project.querySelector('.exit'),[{opacity:1},{opacity:0}],110);
  const original=trigger.id==='featured'?$('#top .reel img.on'):trigger.querySelector('img');
  photo.src=original.currentSrc||original.src;
  await motion(photo,[{opacity:0,transform:'scale(1.09)'},{...full,opacity:1,offset:.45},{opacity:1,...frame()}],540);
 }
 if(token!==generation)return;
 unmount();
 close(project);
 if(y!=null)position(y);
 document.title=originalTitle;
 trigger.focus({preventScroll:true});
}
function back(){
 if(returning)return;
 if(history.state?.study){returning=true;history.back()}
 else{
  history.replaceState({y:scrollY},'','#portfolio');
  collapse();
 }
}
project.querySelector('.exit').onclick=back;
project.oncancel=e=>{e.preventDefault();back()};
function openStudy(article,hero=false){
 if(project.open)return;
 push('#projet-'+article.dataset.case,{study:true,hero,y:scrollY});
 study(article,hero);
}
document.querySelectorAll('.case').forEach(article=>{
 cases.set('#projet-'+article.dataset.case,article);
 article.querySelector('.cover').onclick=()=>openStudy(article);
});
$('#featured').onclick=e=>openStudy(cases.get('#projet-'+e.currentTarget.dataset.id),true);
function route(initial=false){
 returning=false;
 const article=cases.get(location.hash),state=history.state;
 if(menu.open)close(menu);
 if(article){
  position(state?.y??(scrollY+article.getBoundingClientRect().top));
  study(article,state?.hero);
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
if(location.hash)requestAnimationFrame(()=>route(true));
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
