/* One fixed screen: wheel, swipe, arrow keys and links change the scene; the portrait moves with it. */
(function(){
const R=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const S=$$('[data-scene]'),ids=S.map(s=>s.id),names=S.map(s=>s.dataset.scene),next=$('.next'),label=$('.next span');const end=next.dataset.end?next.dataset.end.split('|'):['','Back to start'];let at=-1,busy=0;
function show(i,how){i=(i+S.length)%S.length;if(i===at)return;const first=at<0;at=i;busy=performance.now()+850;R.dataset.at=ids[i];R.dataset.pos=S[i].dataset.pos||'none';const prop=S[i].dataset.prop||'';R.dataset.prop=prop;dispatchEvent(new CustomEvent('prop',{detail:prop}));
 S.forEach((s,k)=>{s.classList.toggle('on',k===i);s.inert=k!==i});S[i].scrollTop=0;if(!first)S[i].focus({preventScroll:true});
 $$('nav a[href^="#"],.menu a[href^="#"],.tabs a').forEach(a=>a.getAttribute('href')==='#'+ids[i]?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const n=(i+1)%S.length;label.textContent=n?names[n]:end[1];if(how==='push')history.pushState(null,'','#'+ids[i]);else if(how)history.replaceState(null,'','#'+ids[i]);
 const f=fit(S[i]),look=f?f.look:[{left:.75,right:-.75}[R.dataset.pos]||0,.05,1];setTimeout(()=>dispatchEvent(new CustomEvent('look',{detail:look})),500);R.dispatchEvent(new CustomEvent('scene',{detail:ids[i]}))}
// the face stays on every screen: where the words need the space, it takes the free spot that is left and turns to them
function fit(s){const st=$('.stand'),off=()=>{R.classList.remove('fit')};if(!st)return off();const w=innerWidth,h=innerHeight,pos=s.dataset.pos,small=w<=900;
 if(!(pos==='none'||small&&pos!=='center'&&!(s.dataset.prop==='cap')))return off();
 const top=s.getBoundingClientRect().top,boxes=[],tw=document.createTreeWalker(s,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT),g=document.createRange();
 while(tw.nextNode()){const n=tw.currentNode;if(n.nodeType===3){if(!n.data.trim())continue;g.selectNodeContents(n);boxes.push(...g.getClientRects())}else if(n.matches('img,svg,canvas,button,input,a.btn,.steps li'))boxes.push(n.getBoundingClientRect())}
 const S0=st.offsetWidth,cap=small?.92*S0:Math.min(.3*h,270),hint=!small&&s.dataset.face;let best;
 for(const c of hint?[+hint]:small?(s.id==='launches'?[.19]:[.5,.19]):[.1,.16,.24,.5,.62]){let V=cap;for(let k=0;k<3;k++){const hw=V*.5,x=c*w;let low=0;for(const r of boxes)if(r.width&&r.height&&r.right>x-hw&&r.left<x+hw)low=Math.max(low,r.bottom-top);V=Math.min(cap,h-low-14)}
  if(small&&c===.5&&V<215)V=0;if(small&&c!==.5)V=Math.min(V,s.id==='launches'?150:170);if(!best||V>best.V+12)best={V,c}}
 let{V,c}=best;if(V<46)return off();const z=Math.min(small?1:.9,V/(.6*S0)),p=s.dataset.prop?.045:.07;V=Math.min(V,.84*S0*z);
 const T=st.offsetTop;st.style.setProperty('--fx',(c-.5)*w+'px');st.style.setProperty('--fy',h-V-T-S0*(.8-(.8-p)*z)+'px');st.style.setProperty('--fz',z);R.classList.add('fit');return{look:c<.45?[.85,-.45,2.1]:c>.55?[-.85,-.45,2.1]:[0,-.5,1]}}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>fit(S[at]),120)});document.fonts?.ready.then(()=>at>=0&&fit(S[at]));
const ls=$('#list');if(ls&&window.ResizeObserver)new ResizeObserver(()=>at>=0&&fit(S[at])).observe(ls);
const from=()=>Math.max(0,ids.indexOf(location.hash.slice(1)));
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const i=ids.indexOf(a.getAttribute('href').slice(1));if(i<0)return;e.preventDefault();const d=a.closest('details');if(d)d.open=false;show(i,'push')});
addEventListener('popstate',()=>show(from()));next.onclick=()=>{if(at===S.length-1&&end[0])location.href=end[0];else show(at+1,'push')};
// wheel, swipe and arrow keys change the scene; a scene taller than a small window can still move inside itself
const room=d=>{const s=S[at];return d>0?s.scrollTop+s.clientHeight<s.scrollHeight-2:s.scrollTop>1};
const step=d=>{const t=at+d;if(t>=0&&t<S.length)show(t,'keep')};
let lw=0,ld=0;addEventListener('wheel',e=>{const d=e.deltaY,now=performance.now(),fresh=now-lw>160||Math.abs(d)>ld*1.7+6;lw=now;ld=Math.abs(d);if(e.ctrlKey||now<busy||!fresh||Math.abs(d)<6||room(Math.sign(d)))return;step(Math.sign(d))},{passive:true});
let ty=0,tx=0,can=true,rd=false,ru=false;addEventListener('touchstart',e=>{ty=e.touches[0].clientY;tx=e.touches[0].clientX;can=e.touches.length===1&&!e.target.closest('input,.map');rd=room(1);ru=room(-1)},{passive:true});
addEventListener('touchend',e=>{if(!can)return;const y=ty-e.changedTouches[0].clientY,x=tx-e.changedTouches[0].clientX;if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.4)step(Math.sign(x));else if(Math.abs(y)>60&&!(y>0?rd:ru))step(Math.sign(y))},{passive:true});
addEventListener('keydown',e=>{if(e.target.closest('input')||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key,f=['ArrowDown','ArrowRight','PageDown'].includes(k)||(k===' '&&!e.target.closest('button,a,summary')),b=['ArrowUp','ArrowLeft','PageUp'].includes(k);if(f&&!room(1))step(1);else if(b&&!room(-1))step(-1)});

show(from());
// the moving portrait loads after the page; the still picture stays when motion or data is limited
addEventListener('load',()=>{if(!$('#portrait')||reduce||navigator.connection?.saveData)return;setTimeout(()=>import(new URL('assets/portrait/portrait.js?v=6',document.baseURI).href).catch(()=>{}),150)});
})();
