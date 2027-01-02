/* One fixed screen: wheel, swipe, arrow keys and links change the scene; the portrait moves with it. */
(function(){
const R=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const S=$$('[data-scene]'),ids=S.map(s=>s.id),names=S.map(s=>s.dataset.scene),next=$('.next'),label=$('.next span');const end=next.dataset.end?next.dataset.end.split('|'):['','Back to start'];let at=-1,busy=0;
function show(i,how){i=(i+S.length)%S.length;if(i===at)return;const first=at<0;at=i;busy=performance.now()+850;R.dataset.at=ids[i];R.dataset.pos=S[i].dataset.pos||'none';const prop=S[i].dataset.prop||'';R.dataset.prop=prop;dispatchEvent(new CustomEvent('prop',{detail:prop}));
 S.forEach((s,k)=>{s.classList.toggle('on',k===i);s.inert=k!==i});S[i].scrollTop=0;if(!first)S[i].focus({preventScroll:true});
 $$('nav a[href^="#"],.menu a[href^="#"],.tabs a').forEach(a=>a.getAttribute('href')==='#'+(ids[i]==='ai'?'projects':ids[i])?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const n=(i+1)%S.length;label.textContent=n?names[n]:end[1];if(how==='push')history.pushState(null,'','#'+ids[i]);else if(how)history.replaceState(null,'','#'+ids[i]);
 const f=fit(S[i]),look=f?f.look:[{left:.75,right:-.75}[R.dataset.pos]||0,.05,1];setTimeout(()=>dispatchEvent(new CustomEvent('look',{detail:look})),500);R.dispatchEvent(new CustomEvent('scene',{detail:ids[i]}))}
// the face stays on every screen, and the words make room for it: each line stops or starts where the head is
const HEAD=[[.1,.47,.53],[.13,.392,.61],[.17,.347,.655],[.2,.322,.68],[.24,.306,.695],[.3,.299,.703],[.36,.256,.748],[.43,.266,.738],[.5,.28,.724],[.56,.311,.696],[.6,.325,.683],[.67,.279,.715],[.7,.25,.742],[.733,.17,.811],[.766,.089,.883],[.8,.019,.957],[.84,0,1],[1,0,1]];
const WEAR={cap:[[.045,.4,.6],[.07,.33,.67],[.12,.28,.72],[.2,.262,.738],[.36,.255,.748]],'cap-one':[[.045,.4,.6],[.07,.33,.67],[.12,.28,.72],[.2,.262,.738],[.36,.255,.748]],headset:[[.065,.36,.64],[.12,.3,.7],[.2,.25,.75],[.3,.215,.79],[.5,.215,.79],[.6,.27,.73]]};
const at2=(t,v)=>{if(v<t[0][0]||v>t[t.length-1][0])return null;let i=1;while(t[i][0]<v)i++;const[a,l,r]=t[i-1],[b,m,q]=t[i],k=(v-a)/(b-a||1);return[l+(m-l)*k,r+(q-r)*k]};
const ROW='.hl,.badges,.brandh,.tabs,.marks,.cta,.apps>*,.foot,.go>.btn,.fam>.btn,.more,.set h3',RULE='.pts li,.fam,.case,.four>div,.set,.marks';
function shape(s,g){const w=innerWidth,wear=WEAR[s.dataset.prop],L=[],R0=[];let l=1e9,r=-1e9;const Y=v=>g.T+g.ty+g.S0*(.8+(v-.8)*g.z),X=u=>w/2+g.tx+(u-.5)*g.S0*g.z,y0=Math.floor(Y(wear?.045:.1)),n=Math.ceil(innerHeight-y0);
 for(let i=0;i<=n;i++){const v=((y0+i-g.T-g.ty)/g.S0-.8)/g.z+.8;for(const e of[at2(HEAD,v),wear&&at2(wear,v)])if(e){l=Math.min(l,e[0]);r=Math.max(r,e[1])}L.push(l);R0.push(r)}
 const k=Math.round(18*g.z),sm=(a,i)=>{let t=0,c=0;for(let q=i-k;q<=i+k;q+=3){const m=a[Math.max(0,Math.min(n,q+k))];if(Math.abs(m)<9){t+=m;c++}}return t/c};
 return(a,b)=>{if(b<y0)return null;const i=Math.max(0,Math.min(n,Math.round(b-y0)));return[X(sm(L,i)),X(sm(R0,i))]}}
function unhug(s){s.querySelectorAll('.hug').forEach(n=>n.remove());s.querySelectorAll('[data-hug]').forEach(n=>{n.style.marginLeft=n.style.marginRight='';n.style.removeProperty('--cl');n.style.removeProperty('--cr');delete n.dataset.hug})}
function hug(s,g){unhug(s);let bad=false;const isRow=n=>n.matches(ROW)||getComputedStyle(n).display==='flex';const f=shape(s,g),cx=innerWidth/2+g.tx,gap=innerWidth>900?30:16,top=()=>s.getBoundingClientRect().top;
 const atoms=[...s.querySelectorAll(ROW+',h1,h2,h3,p,li,.list,.set ol')].filter(n=>n.getClientRects().length&&!n.closest('svg')&&!n.matches('.name')&&(n.matches('.set ol')||!n.closest('.set ol')&&(n.matches(ROW)||!n.querySelector('h1,h2,h3,p,li')&&!n.parentElement.closest(ROW))));
 const col=new Map(atoms.map(n=>{const c=(n.closest('.say,.go,.why>div,.duo>*,.left,.right,.tell')||s).getBoundingClientRect();return[n,g.side||((c.left+c.right)/2<cx?'l':'r')]}));
 for(let pass=0;pass<3;pass++){for(const n of atoms){const side=col.get(n);n.querySelector(':scope>.hug')?.remove();n.style.marginLeft=n.style.marginRight='';let b=n.getBoundingClientRect(),y=b.top-top();
   if(isRow(n)){const e=f(y-6,y+b.height+6);if(!e)continue;const d=side==='l'?b.right-(e[0]-gap):e[1]+gap-b.left;if(d>0){const pr=n.parentElement.getBoundingClientRect(),m=n.matches('.btn')?Math.max(0,side==='l'?b.left-pr.left:pr.right-b.right):b.width*.72;if(d>m)bad=true;n.style[side==='l'?'marginRight':'marginLeft']=Math.min(d,m)+'px';n.dataset.hug=1}continue}
   const cs=getComputedStyle(n),pt=parseFloat(cs.paddingTop)||0,pv=pt+(parseFloat(cs.paddingBottom)||0);y+=pt;let H=b.height-pv;for(let k=0;k<4;k++){const pts=[];let W=0;for(let q=0;q<=H;q+=6){const e=f(y+q-8,y+q+8),d=e?Math.max(0,side==='l'?b.right-(e[0]-gap):e[1]+gap-b.left):0;pts.push([d,q]);W=Math.max(W,d)}
    let i=n.querySelector(':scope>.hug');if(!W){i?.remove();break}W=Math.min(W,b.width*.8);if(!i){i=document.createElement('i');i.className='hug';i.setAttribute('aria-hidden','true');n.prepend(i)}
    const X=d=>(side==='l'?W-Math.min(d,W):Math.min(d,W)).toFixed(1)+'px ',e0=side==='l'?W+'px ':'0px ';i.style.cssText=`float:${side==='l'?'right':'left'};width:${W}px;height:${H}px;shape-outside:polygon(${e0}0px,${pts.map(p=>X(p[0])+p[1]+'px').join(',')},${e0}${H}px)`;
    const h2=n.getBoundingClientRect().height-pv;if(h2<=H+1)break;H=h2}}
  for(const n of s.querySelectorAll(RULE)){const b=n.getBoundingClientRect(),y=b.top-top(),e=f(y-5,y+5),side=g.side||((b.left+b.right)/2<cx?'l':'r');n.dataset.hug=1;n.style.setProperty('--cl',side==='r'&&e?Math.max(0,e[1]+gap-b.left)+'px':'0px');n.style.setProperty('--cr',side==='l'&&e?Math.max(0,b.right-e[0]+gap)+'px':'0px')}}return bad}
const len=(v,S0)=>{v=v.trim();const n=parseFloat(v)||0;return v.endsWith('vw')?n*innerWidth/100:v.endsWith('%')?n*S0/100:n};
function spot(s){const st=$('.stand'),off=()=>{R.classList.remove('fit')};if(!st)return off();const w=innerWidth,h=innerHeight,pos=s.dataset.pos,small=w<=900;
 if(!(pos==='none'||small&&pos!=='center'&&!(s.dataset.prop==='cap')))return off();
 const top=s.getBoundingClientRect().top,boxes=[],tw=document.createTreeWalker(s,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT),g=document.createRange();
 while(tw.nextNode()){const n=tw.currentNode;if(n.nodeType===3){if(!n.data.trim())continue;g.selectNodeContents(n);boxes.push(...g.getClientRects())}else if(n.matches('img,svg,canvas,button,input,a.btn,.steps li'))boxes.push(n.getBoundingClientRect())}
 const S0=st.offsetWidth,cap=small?.92*S0:Math.min(.3*h,270),hint=!small&&s.dataset.face;let best;
 for(const c of hint?[+hint]:small?(s.id==='launches'?[.19]:[.5,.19]):[.1,.16,.24,.5,.62]){let V=cap;for(let k=0;k<3;k++){const hw=V*.5,x=c*w;let low=0;for(const r of boxes)if(r.width&&r.height&&r.right>x-hw&&r.left<x+hw)low=Math.max(low,r.bottom-top);V=Math.min(cap,h-low-14)}
  if(small&&c===.5&&V<215)V=0;if(small&&c!==.5)V=Math.min(V,s.id==='launches'?150:170);if(!best||V>best.V+12)best={V,c}}
 let{V,c}=best;if(V<46)return off();const z=Math.min(small?1:.9,V/(.6*S0)),p=s.dataset.prop?.045:.07;V=Math.min(V,.84*S0*z);
 const T=st.offsetTop;st.style.setProperty('--fx',(c-.5)*w+'px');st.style.setProperty('--fy',h-V-T-S0*(.8-(.8-p)*z)+'px');st.style.setProperty('--fz',z);R.classList.add('fit');return{look:c<.45?[.85,-.45,2.1]:c>.55?[-.85,-.45,2.1]:[0,-.5,1]}}
function fit(s){if(s.id==='map-page')return spot(s);const st=$('.stand');if(!st)return;const w=innerWidth,h=innerHeight,pos=s.dataset.pos,small=w<=900,S0=st.offsetWidth,T=st.offsetTop,prop=s.dataset.prop,p=prop?.045:.085,half=s.dataset.half!==undefined;
 const put=(c,V,see)=>{const z=Math.min(1,small&&c===.5?(w/2-74)/(.26*S0):1,V/(see*S0));V=Math.min(V,(.8-p)*S0*z);const g={S0,T,z,tx:(c-.5)*w,ty:h-V-T-S0*(.8-(.8-p)*z)};g.set=()=>{st.style.setProperty('--fx',g.tx+'px');st.style.setProperty('--fy',g.ty+'px');st.style.setProperty('--fz',z);R.classList.add('fit')};return g};
 if(!small&&pos!=='none'||pos==='center'){R.classList.remove('fit');const c=getComputedStyle(R),g={S0,T,z:parseFloat(c.getPropertyValue('--z'))||1,tx:len(c.getPropertyValue('--x')||'0',S0),ty:len(c.getPropertyValue('--y')||'0',S0)};s.classList.remove('tight');if(small)unhug(s);else{hug(s,g);if(s.scrollHeight>s.clientHeight+1){s.classList.add('tight');hug(s,g)}}return}
 if(!small){unhug(s);let c=+s.dataset.face||.5,V=.42*h,g;if(half){const b=s.querySelector('.flow').getBoundingClientRect().bottom-s.getBoundingClientRect().top;V=Math.min(.4*h,h-b-10)}if(!s.dataset.half&&!half&&!s.dataset.face)return R.classList.remove('fit');
  for(;V>90;V-=18){g=put(c,V,half?.44:.56);hug(s,g);if(s.scrollHeight<=s.clientHeight+1)break}g.set();return{look:half?[0,-.05,1]:[-.7,-.15,1.7]}}
 // phones: below the words when there is room, otherwise at the left edge with the last lines curving past it
 unhug(s);const top=s.getBoundingClientRect().top,rg=document.createRange(),tw=document.createTreeWalker(s,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let low=0;
 while(tw.nextNode()){const n=tw.currentNode;let L=[];if(n.nodeType===3){if(n.data.trim()){rg.selectNodeContents(n);L=rg.getClientRects()}}else if(n.matches('img,svg,canvas,button,input,a.btn'))L=[n.getBoundingClientRect()];for(const r of L)if(r.width)low=Math.max(low,r.bottom-top)}
 const free=h-low-12;let g;if(free>=(half?150:185)){g=put(.5,Math.min(free,.4*h),half?.44:.56);g.set();return{look:[0,-.15,1]}}
 for(let V=Math.min(.36*h,270);V>=70;V-=14){const rt=pos==='right';g=put(rt?.84:.17,V,half?.46:.6);g.side=rt?'l':'r';const bad=hug(s,g);if(!bad&&s.scrollHeight<=s.clientHeight+1)break}g.set();return{look:[pos==='right'?-.8:.8,-.15,2]}}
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
addEventListener('load',()=>{if(!$('#portrait')||reduce||navigator.connection?.saveData)return;setTimeout(()=>import(new URL('assets/portrait/portrait.js?v=7',document.baseURI).href).catch(()=>{}),150)});
})();
