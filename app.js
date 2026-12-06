const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
let pack=[],cur=-1,anim=null,lp=null,hist=[],sel=new Set(),TPL=[],API=ls('eo_api')||(window.EO_CONFIG&&EO_CONFIG.api)||'',USER=null,TOKEN=null;
try{USER=JSON.parse(ls('eo_user')||'null');TOKEN=ls('eo_tok')}catch(e){}
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.i);toast.i=setTimeout(()=>t.style.display='none',3500)};
const blank=()=>({v:'5.7.1',fr:60,ip:0,op:180,w:512,h:512,ddd:0,assets:[],layers:[]});
const clone=o=>JSON.parse(JSON.stringify(o));
function show(a){anim=a;if(cur>=0)pack[cur]=a;render()}
function render(){if(lp)lp.destroy();lp=lottie.loadAnimation({container:$('#stage'),renderer:'svg',loop:true,autoplay:true,animationData:clone(anim)});$('#stage svg')&&0;ui()}
function push(){hist.push(JSON.stringify(anim));if(hist.length>12)hist.shift()}
function mut(f){if(!anim)return toast('сначала открой шаблон или файл');push();f();show(anim)}
function add(a,name){pack.push(a);cur=pack.length-1;hist=[];sel.clear();ST.s=100;ST.dx=ST.dy=0;syncST();anim=a;autoText();show(a)}
function ui(){$('#bAdmin').style.display=ME&&ME.is_admin?'':'none';$('#cnt').textContent=(cur+1)+' / '+pack.length;partsUI();colsUI();checkUI();textStatus();
$('#bLogin').innerHTML=USER?'<span class=av>'+esc(String(USER.name||USER.username||'?')[0].toUpperCase())+'</span>'+esc(USER.username?'@'+USER.username:USER.name||USER.id):'войти через telegram'}
const LT={0:'композиция',1:'фон',2:'картинка',3:'группа',4:'фигуры',5:'текст'};
function layersIn(c){return c=='r'?anim.layers:((anim.assets.find(a=>a.id==c)||{}).layers||[])}
function flat(){const o=[],seen=new Set();(function w(L,c,d){L.forEach((l,i)=>{o.push({l,c,i,d,k:c+'|'+i});if(l.ty==0&&l.refId&&!seen.has(l.refId)){seen.add(l.refId);const a=anim.assets.find(x=>x.id==l.refId);a&&a.layers&&w(a.layers,l.refId,d+1)}})})(anim.layers,'r',0);return o}
function logoInit(){const p=LOGO_RAW.paths.map(a=>'M'+a.map(q=>q.join(' ')).join('L')+'Z').join('');$('#logoSvg').setAttribute('viewBox','0 0 '+LOGO_RAW.w+' '+LOGO_RAW.h);$('#logoSvg').innerHTML='<path fill="currentColor" fill-rule="evenodd" d="'+p+'"/>'}
function partsUI(){const p=$('#parts');p.innerHTML='';if(!anim)return;flat().forEach(f=>{const l=f.l,i=f.i;const d=document.createElement('div');d.className='part'+(sel.has(f.k)?' s':'');d.style.paddingLeft=(8+f.d*14)+'px';
d.innerHTML=`<span>${i+1} · ${l.nm&&!l.nm.startsWith('{')?l.nm:LT[l.ty]||'слой'}</span><button>${l.hd?'🚫':'👁'}</button>`;
d.onclick=e=>{if(e.target.tagName=='BUTTON'){mut(()=>l.hd=!l.hd);return}sel.has(f.k)?sel.delete(f.k):sel.add(f.k);partsUI()};p.append(d)})}
const hex=a=>'#'+[0,1,2].map(i=>Math.round(Math.max(0,Math.min(1,a[i]))*255).toString(16).padStart(2,'0')).join('');
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
function colorRefs(a){const m=new Map();const ad=r=>{if(Array.isArray(r)&&r.length>=3&&typeof r[0]=='number'){const h=hex(r);if(!m.has(h))m.set(h,[]);m.get(h).push(r)}};
(function w(o){if(Array.isArray(o))o.forEach(w);else if(o&&typeof o=='object'){if((o.ty=='fl'||o.ty=='st')&&o.c){if(o.c.a==0)ad(o.c.k);else if(Array.isArray(o.c.k))o.c.k.forEach(k=>{ad(k.s);ad(k.e)})}Object.values(o).forEach(w)}})(a);return m}
function hsl(r,g,b){const M=Math.max(r,g,b),n=Math.min(r,g,b),l=(M+n)/2;let h=0,s=0;if(M!=n){const d=M-n;s=l>.5?d/(2-M-n):d/(M+n);h=M==r?(g-b)/d+(g<b?6:0):M==g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function rgbOf(h,s,l){h=((h%360)+360)%360;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[f(0),f(8),f(4)]}
const setC=(r,c)=>{r[0]=c[0];r[1]=c[1];r[2]=c[2]};
const lum=h=>{const c=rgb(h);return .3*c[0]+.59*c[1]+.11*c[2]};
function colsUI(){const c=$('#cols'),v=$('#vars'),t=$('#themes');c.innerHTML=v.innerHTML=t.innerHTML='';if(!anim)return;const m=colorRefs(anim);
m.forEach((refs,h)=>{const d=document.createElement('label');d.className='sw';d.innerHTML=`<input type=color value="${h}">${refs.length}`;d.firstChild.onchange=e=>mut(()=>{colorRefs(anim).get(h)?.forEach(r=>setC(r,rgb(e.target.value)))});c.append(d)});
[60,120,180,240,300].forEach(deg=>{const b=document.createElement('button');b.textContent='+'+deg+'°';b.onclick=()=>mut(()=>colorRefs(anim).forEach(rs=>rs.forEach(r=>{const[hh,s,l]=hsl(r[0],r[1],r[2]);setC(r,rgbOf(hh+deg,s,l))})));v.append(b)});
const PAIRS=[['#000000','#ffffff'],['#ffffff','#000000'],['#0b0b0f','#ff3b4e'],['#0b0b0f','#2aabee'],['#0b0b0f','#ffd24a'],['#0b0b0f','#3dff7a'],['#0b0b0f','#ff6bd6'],['#0b0b0f','#a56bff'],['#1b2a6b','#ffffff'],['#6b0f1a','#ffffff'],['#0d3b2e','#9dffd8'],['#3a1c5e','#ffe08a']];
const TH={неон:['#1a0033','#ff2bd6','#00e5ff','#faff00'],золото:['#3b2a05','#b8860b','#ffd54a','#fff6c8'],лёд:['#06223a','#1b6ca8','#74c7ec','#f2fbff'],закат:['#2b0a3d','#c33764','#ff7e5f','#ffd194'],моно:['#000000','#555555','#aaaaaa','#ffffff']};
let sv={};try{sv=JSON.parse(ls('eo_themes')||'{}')}catch(e){}
const all={...TH,...sv};PAIRS.forEach(p=>{const b=document.createElement('button');b.title='заливка / обводка';b.style.cssText='width:44px;height:30px;padding:0;border-radius:8px;background:linear-gradient(135deg,'+p[0]+' 50%,'+p[1]+' 50%);';b.onclick=()=>mut(()=>theme(p));v.append(b)});
Object.keys(all).forEach(n=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>mut(()=>theme(all[n]));t.append(b)})}
function theme(pal){const m=colorRefs(anim),ks=[...m.keys()].sort((a,b)=>lum(a)-lum(b)),P=pal.map(rgb);ks.forEach((k,i)=>{const t=ks.length>1?i/(ks.length-1)*(P.length-1):0,a=Math.floor(t),b=Math.min(a+1,P.length-1),f=t-a;m.get(k).forEach(r=>setC(r,[0,1,2].map(j=>P[a][j]*(1-f)+P[b][j]*f)))})}
$('#bSave').onclick=async()=>{if(!anim)return;const n=await ask('название темы','моя тема');if(!n)return;sv[n]=[...colorRefs(anim).keys()].sort((a,b)=>lum(a)-lum(b));ls('eo_themes',JSON.stringify(sv));colsUI()};
/* текст -> векторные контуры */
function glyph(ch){const g=FONT.g[ch];if(!g)return[];const res=[];let segs=[],pt,st;const close=()=>{if(!segs.length)return;if(Math.hypot(pt[0]-st[0],pt[1]-st[1])>.5)segs.push([pt,pt,st,st]);res.push(segs);segs=[]};
const q=(p0,c,p1)=>[p0,[p0[0]+2/3*(c[0]-p0[0]),p0[1]+2/3*(c[1]-p0[1])],[p1[0]+2/3*(c[0]-p1[0]),p1[1]+2/3*(c[1]-p1[1])],p1];
for(const[op,a]of g.p){if(op=='moveTo'){close();st=pt=a[0]}else if(op=='lineTo'){segs.push([pt,pt,a[0],a[0]]);pt=a[0]}
else if(op=='qCurveTo'){const n=a.length;for(let k=0;k<n-1;k++){const e=k<n-2?[(a[k][0]+a[k+1][0])/2,(a[k][1]+a[k+1][1])/2]:a[n-1];segs.push(q(pt,a[k],e));pt=e}}
else if(op=='curveTo'){segs.push([pt,a[0],a[1],a[2]]);pt=a[2]}else close()}close();return res}
const K=v=>({a:0,k:v});
function textLayer(txt,o){const lines=txt.split('\n'),adv=l=>[...l].reduce((s,c)=>s+(FONT.g[c]?.w||600),0),mw=Math.max(...lines.map(adv),1);
const BW=o.bw||440,BH=o.bh||440,size=Math.min(o.bw?600:190,BW/mw*FONT.upm,BH/(lines.length*(o.bw&&lines.length==1?.95:1.2)))*(o.scale||1),sc=size/FONT.upm,lh=size*1.2,items=[];
lines.forEach((l,li)=>{let x=-adv(l)*sc/2;const by=-lines.length*lh/2+li*lh+lh/2+size*.35;
for(const c of l){for(const sg of glyph(c)){const n=sg.length;items.push({ty:'sh',ks:K({c:true,v:sg.map(s=>[x+s[0][0]*sc,by-s[0][1]*sc]),o:sg.map(s=>[(s[1][0]-s[0][0])*sc,-(s[1][1]-s[0][1])*sc]),i:sg.map((s,k)=>{const p=sg[(k-1+n)%n];return[(p[2][0]-p[3][0])*sc,-(p[2][1]-p[3][1])*sc]})})})}x+=(FONT.g[c]?.w||600)*sc}});
items.push(fillItem(o,mw*sc,lines.length*lh,rgb(o.color)));
if(o.sw>0)items.push({ty:'st',c:K([...rgb(o.stroke),1]),o:K(100),w:K(o.sw*2),lc:2,lj:2});
items.push({ty:'tr',p:K([o.cx||0,o.cy||0]),a:K([0,0]),s:K([100,100]),r:K(0),o:K(100),sk:K(0),sa:K(0)});
const ind=o.ind??Math.max(0,...(o.L||anim.layers).map(l=>l.ind||0))+1;
const r={ddd:0,ind,ty:4,nm:'надпись',sr:1,ks:o.ks||{o:K(100),r:K(0),p:K([0,0,0]),a:K([0,0,0]),s:K([100,100,100])},ao:0,shapes:[{ty:'gr',nm:'text',it:items}],ip:o.ip??anim.ip,op:o.op??anim.op,st:o.st||0,bm:0};if(o.parent!=null)r.parent=o.parent;return r}
function topts(){return{color:$('#tc').value,stroke:$('#sc').value,sw:+$('#sw').value,shine:($('#shine')||{}).value||'',keep:SRC.mode=='svg'&&!!($('#svgcol')||{}).checked}}
function bb(l,local){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const val=p=>p&&(p.a==0?p.k:(p.k[0]&&p.k[0].s)||p.k);
const T=(tr,q)=>{if(!tr)return q;const a=val(tr.a)||[0,0],p=val(tr.p)||[0,0],s=val(tr.s)||[100,100];return[(q[0]-a[0])*s[0]/100+p[0],(q[1]-a[1])*s[1]/100+p[1]]};
const w=(it,tf)=>{for(const x of it||[]){if(x.ty=='gr')w(x.it,[...tf,x.it.find(y=>y.ty=='tr')]);else if(x.ty=='sh'&&x.ks){const k=x.ks.a==0?x.ks.k:x.ks.k[0].s[0];(k.v||[]).forEach(v=>{let q=v;for(let j=tf.length-1;j>=0;j--)q=T(tf[j],q);if(!local)q=T(l.ks,q);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])})}}};
w(l.shapes,[]);return x0<1e8?{x0,y0,x1,y1}:null}
const boxTo=(o,b)=>{if(b.x1-b.x0<8||b.y1-b.y0<8)return;o.bw=b.x1-b.x0;o.bh=b.y1-b.y0;o.cx=(b.x0+b.x1)/2;o.cy=(b.y0+b.y1)/2};
const ST={s:100,dx:0,dy:0};
const SIGS=[[11,4,4,8,30,13],[32,17,16,29,24]],nv=s=>(s.ks.a==0?s.ks.k:s.ks.k[0].s[0]).v.length;
function textFind(a,strict){const out=[];const wk=arr=>arr.forEach((x,j)=>{if(x.ty!='gr')return;const sh=x.it.filter(y=>y.ty=='sh'&&y.ks);if(String(x.nm||'').startsWith('eotext|')||SIGS.some(g=>sh.length==g.length&&sh.every((s,k)=>nv(s)==g[k])))out.push({arr,j,g:x});else wk(x.it)});
[a.layers,...(a.assets||[]).map(s=>s.layers||[])].forEach(L=>L.forEach(l=>l.shapes&&wk(l.shapes)));return out.length||strict?out:guessText(a)}
function guessText(a){let best=null,n=2;const wk=arr=>arr.forEach((x,j)=>{if(x.ty!='gr')return;const sh=x.it.filter(y=>y.ty=='sh'&&y.ks);if(sh.length>=3){const b=bb({shapes:x.it},true);if(b){const w=b.x1-b.x0,h=b.y1-b.y0;if(h>=5&&h<=150&&w<=420&&w/h>=1.3&&w/h<=12&&sh.length>n&&sh.length<=14){n=sh.length;best={arr,j,g:x}}}}wk(x.it)});
[a.layers,...(a.assets||[]).map(s=>s.layers||[])].forEach(L=>L.forEach(l=>l.shapes&&wk(l.shapes)));return best?[best]:[]}
function fillOf(g){for(const y of g.it){if(y.ty=='fl')return y;if(y.ty=='gr'){const r=fillOf(y);if(r)return r}}}
const SHINES={pearl:['#ffc2f0','#ffffff','#bfefff'],gold:['#ffb300','#fff4b0','#ff8a00'],neon:['#00ffd5','#ffffff','#ff3df2'],ice:['#7ad7ff','#ffffff','#b0a8ff'],rainbow:['#ff5d5d','#ffd84d','#5dff9b','#5db7ff','#c15dff']};
function gradBase(key,W,H,col,cx,cy){const pal=SHINES[key].map(rgb),n=pal.length,P=Math.max(60,(typeof anim!='undefined'&&anim&&anim.op-anim.ip)||180),L=Math.max(W,H,20)*1.1,stops=[[0,col],[.3,col]];
pal.forEach((c,i)=>stops.push([.4+.2*i/(n-1||1),c]));stops.push([.7,col],[1,col]);const g=[];stops.forEach(([p,c])=>g.push(p,c[0],c[1],c[2]));
const E={i:{x:[.833,.833],y:[.833,.833]},o:{x:[.167,.167],y:[.167,.167]}},kf=(a0,b0)=>{const out=[];for(let j=-1;j<=2;j++){out.push({t:j*P,s:a0,...E});out.push({t:(j+1)*P-1,s:b0,...E})}return{a:1,k:out}};
const x0=-W*1.2,x1=W*1.2,dy=H*.3;return{t:1,s:kf([cx+x0-L/2,cy-dy],[cx+x1-L/2,cy-dy]),e:kf([cx+x0+L/2,cy+dy],[cx+x1+L/2,cy+dy]),g:{p:stops.length,k:K(g)}}}
function fillItem(o,W,H,col){if(!SHINES[o.shine])return{ty:'fl',c:K([...col,1]),o:K(100),r:1};return{ty:'gf',o:K(100),r:1,...gradBase(o.shine,W,H,col,0,0)}}
function shineOutline(a,key){const walk=arr=>arr.forEach((x,j)=>{if(x.ty!='gr')return;if(String(x.nm||'').startsWith('eotext|')||x.nm=='text')return;
x.it.forEach((y,k)=>{let col=null,mark=String(y.nm||'').startsWith('eoshine|');
if(mark){const p=y.nm.split('|').slice(1).map(Number);col=[p[0],p[1],p[2]]}else if((y.ty=='st'||y.ty=='fl')&&y.c&&y.c.a==0&&.3*y.c.k[0]+.59*y.c.k[1]+.11*y.c.k[2]>=.85)col=[y.c.k[0],y.c.k[1],y.c.k[2]];
if(!col)return;const nm='eoshine|'+col.join('|'),isS=y.ty=='st'||y.ty=='gs';
if(!key){x.it[k]=isS?{ty:'st',nm:undefined,c:K([...col,1]),o:y.o,w:y.w,lc:y.lc||2,lj:y.lj||2}:{ty:'fl',c:K([...col,1]),o:y.o,r:1};return}
const b=bb({shapes:x.it},true);if(!b||b.x1-b.x0<16&&b.y1-b.y0<16)return;const W=b.x1-b.x0,H=b.y1-b.y0,g=gradBase(key,W,H,col,(b.x0+b.x1)/2,(b.y0+b.y1)/2);
x.it[k]=isS?{ty:'gs',nm,o:y.o,w:y.w,lc:y.lc||2,lj:y.lj||2,ml:4,...g}:{ty:'gf',nm,o:y.o,r:1,...g}});walk(x.it)});
[a.layers,...(a.assets||[]).map(s=>s.layers||[])].forEach(L=>L.forEach(l=>l.shapes&&walk(l.shapes)))}
const LOGO={w:LOGO_RAW.w,h:LOGO_RAW.h,items:[{fill:null,subs:LOGO_RAW.paths.map(p=>({v:p,i:p.map(()=>[0,0]),o:p.map(()=>[0,0]),c:true}))}]};
let SRC={mode:'logo',svg:null};
const trI=()=>({ty:'tr',p:K([0,0]),a:K([0,0]),s:K([100,100]),r:K(0),o:K(100),sk:K(0),sa:K(0)});
function shapeGroup(src,o){const bw=o.bw||440,bh=o.bh||440,sc=Math.min(bw/src.w,bh/src.h)*(o.scale||1),mk=subs=>subs.map(s=>({ty:'sh',ks:K({c:true,v:s.v.map(p=>[(p[0]-src.w/2)*sc,(p[1]-src.h/2)*sc]),i:s.i.map(p=>[p[0]*sc,p[1]*sc]),o:s.o.map(p=>[p[0]*sc,p[1]*sc])})}));
const st=o.sw>0?[{ty:'st',c:K([...rgb(o.stroke),1]),o:K(100),w:K(o.sw*2),lc:2,lj:2}]:[],gs=[];
if(o.keep)src.items.forEach(it=>gs.push({ty:'gr',it:[...mk(it.subs),fillItem(o,src.w*sc,src.h*sc,it.fill||rgb(o.color)),...st,trI()]}));
else gs.push({ty:'gr',it:[...mk(src.items.flatMap(it=>it.subs)),fillItem(o,src.w*sc,src.h*sc,rgb(o.color)),...st,trI()]});
return{ty:'gr',nm:'text',it:[...gs,{ty:'tr',p:K([o.cx||0,o.cy||0]),a:K([0,0]),s:K([100,100]),r:K(0),o:K(100),sk:K(0),sa:K(0)}]}}
function markGroup(txt,o){return SRC.mode=='text'?textLayer(txt||' ',o).shapes[0]:shapeGroup(SRC.mode=='svg'&&SRC.svg?SRC.svg:LOGO,o)}
function markLayer(txt,o){const l=textLayer(txt||' ',o);if(SRC.mode!='text')l.shapes=[markGroup(txt,o)];return l}
function addMark(a,B){const o={...topts(),bw:B.bw,bh:B.bh,cx:B.cx,cy:B.cy,scale:1},nm='eotext|'+[B.bw,B.bh,B.cx,B.cy].join('|');
a.layers.unshift({ddd:0,ind:Math.max(0,...a.layers.map(l=>l.ind||0))+1,ty:4,nm:'EO',sr:1,ks:{o:K(100),r:K(0),p:K([0,0,0]),a:K([0,0,0]),s:K([100,100,100])},ao:0,shapes:[{ty:'gr',nm,it:[markGroup('',o),trI()]}],ip:a.ip,op:a.op,st:0,bm:0})}
function applyText(txt){const o0=topts();textFind(anim).forEach(({arr,j,g})=>{let b;if(String(g.nm||'').startsWith('eotext|')){const p=g.nm.split('|').slice(1).map(Number);b={x0:p[2]-p[0]/2,x1:p[2]+p[0]/2,y0:p[3]-p[1]/2,y1:p[3]+p[1]/2}}else b=bb({shapes:g.it},true);if(!b)return;const o={...o0};o.cx=256;o.cy=256;boxTo(o,b);if(o.bw==null)return;const base=[o.bw,o.bh,o.cx,o.cy];o.scale=ST.s/100;o.cx+=ST.dx;o.cy+=ST.dy;const inner=markGroup(txt,o),tr=clone(g.it.find(y=>y.ty=='tr')||{ty:'tr',p:K([0,0]),a:K([0,0]),s:K([100,100]),r:K(0),o:K(100),sk:K(0),sa:K(0)});arr[j]={ty:'gr',nm:'eotext|'+base.map(v=>Math.round(v*100)/100).join('|'),it:[inner,tr]}})}
function autoText(){if(!textFind(anim).length)addMark(anim,{bw:150,bh:66,cx:426,cy:462});if(SRC.mode!='text'||$('#txt').value.trim())applyText($('#txt').value)}
function textStatus(){const n=anim?textFind(anim).length:0;$('#tst').textContent=anim?(n?'✓ надпись найдена автоматически ('+n+') — просто пиши текст':'надпись в этом файле не найдена'):''}
function findText(){let best=null,n=0;flat().forEach(f=>{const l=f.l;if(l.ty!=4)return;const g=(l.shapes||[]).filter(x=>x.ty=='gr'),b=bb(l,true);if(g.length<3||!b)return;const w=b.x1-b.x0,h=b.y1-b.y0;if(h<5||w/h<1.3)return;if(g.length>n){n=g.length;best=f}});sel.clear();if(best){sel.add(best.k);toast('нашёл надпись: слой '+(best.i+1))}partsUI();return !!best}
function putText(txt,replace){if(SRC.mode=='text'&&!txt.trim())return toast('введи текст');if(!anim)return toast('сначала открой шаблон');if(replace&&!sel.size&&textFind(anim).length)return mut(()=>applyText(txt));if(replace&&!sel.size)findText();
mut(()=>{const o=topts();let L=anim.layers,at=0;o.cx=256;o.cy=256;
if(replace&&sel.size){const it=flat().filter(f=>sel.has(f.k)),f0=it[0];L=layersIn(f0.c);const same=it.filter(f=>f.c==f0.c);at=Math.min(...same.map(f=>f.i));
if(it.length==1&&f0.l.ty==4){const b=bb(f0.l,true);if(b){o.ks=clone(f0.l.ks);boxTo(o,b)}}
else{let u=null;same.forEach(f=>{const b=bb(f.l);if(b)u=u?{x0:Math.min(u.x0,b.x0),y0:Math.min(u.y0,b.y0),x1:Math.max(u.x1,b.x1),y1:Math.max(u.y1,b.y1)}:b});if(u)boxTo(o,u)}
o.ip=f0.l.ip;o.op=f0.l.op;o.st=f0.l.st;o.ind=f0.l.ind;o.parent=f0.l.parent;
it.forEach(f=>{const a=layersIn(f.c);a.splice(a.indexOf(f.l),1)});sel.clear()}
o.L=L;L.splice(Math.min(at,L.length),0,markLayer(txt,o))})}
$('#tRep').onclick=()=>putText($('#txt').value,true);$('#tAdd').onclick=()=>putText($('#txt').value,false);let ltm=0,lt2=0;const live=()=>{clearTimeout(ltm);ltm=setTimeout(()=>{const t=$('#txt').value;if(!anim||(SRC.mode=='text'&&!t.trim())||!textFind(anim).length)return;if(Date.now()-lt2>4000)push();lt2=Date.now();applyText(t);show(anim)},350)};['#txt','#tc','#sc','#sw','#shine'].forEach(s=>$(s).addEventListener('input',live));
$('#shineO').addEventListener('input',()=>{if(!anim)return toast('сначала открой шаблон');push();shineOutline(anim,$('#shineO').value);show(anim)});
function syncST(){$('#sz').value=ST.s;$('#szv').textContent=ST.s+'%';$('#dx').value=ST.dx;$('#dy').value=ST.dy}
$('#sz').addEventListener('input',()=>{ST.s=+$('#sz').value;syncST();live()});
$$('[data-mv]').forEach(b=>b.onclick=()=>{const[x,y]=b.dataset.mv.split(',').map(Number),st=+$('#step').value;ST.dx+=x*st;ST.dy+=y*st;syncST();live()});
$('#mvr').onclick=()=>{ST.s=100;ST.dx=ST.dy=0;syncST();live()};
['#dx','#dy'].forEach(s=>$(s).addEventListener('input',()=>{ST.dx=+$('#dx').value||0;ST.dy=+$('#dy').value||0;live()}));
const liveNow=()=>{if(!anim||!textFind(anim).length||(SRC.mode=='text'&&!$('#txt').value.trim()))return;push();applyText($('#txt').value);show(anim)};
const modeUI=()=>{$('#txt').style.display=SRC.mode=='text'?'':'none';$('#svgrow').style.display=SRC.mode=='svg'?'flex':'none';$$('[data-src]').forEach(b=>b.classList.toggle('on',b.dataset.src==SRC.mode))};
$$('[data-src]').forEach(b=>b.onclick=()=>{SRC.mode=b.dataset.src;if(SRC.mode=='svg'&&!SRC.svg){SRC.mode='logo';$('#svgf').click();return}modeUI();liveNow()});
$('#svgb').onclick=()=>$('#svgf').click();$('#svgcol').onchange=liveNow;
async function loadSvgFile(f){try{SRC.svg=svgToSrc(await f.text());SRC.mode='svg';modeUI();liveNow();toast('SVG загружен и поставлен на место надписи')}catch(e){toast('не удалось прочитать SVG (нужны path/rect/circle/polygon)')}}
$('#svgf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)await loadSvgFile(f)};
const ask=(l,d)=>new Promise(r=>{const m=$('#mAsk'),i=$('#askI');$('#askL').textContent=l;i.value=d||'';m.classList.add('o');i.focus();const f=v=>{m.classList.remove('o');$('#askOk').onclick=$('#askNo').onclick=null;r(v)};$('#askOk').onclick=()=>f(i.value.trim());$('#askNo').onclick=()=>f(null);i.onkeydown=e=>{if(e.key=='Enter')f(i.value.trim())}});$('#tFind').onclick=()=>{if(anim&&!findText())toast('не нашёл — выбери слой с текстом вручную')};
/* экспорт и проверка */
function clean(a){return JSON.stringify(a,(k,v)=>k=='mn'||k=='meta'||k=='nm'?undefined:typeof v=='number'?Math.round(v*100)/100:v)}
const tgs=a=>pako.gzip(clean(a));
function checkUI(){const c=$('#check');c.innerHTML='';if(!anim)return;let n=0;try{n=tgs(anim).length}catch(e){}
[[anim.w==512&&anim.h==512,'512 × 512'],[anim.fr==30||anim.fr==60,'fps 30 или 60 ('+anim.fr+')'],[(anim.op-anim.ip)/anim.fr<=3,'длительность ≤ 3 с ('+((anim.op-anim.ip)/anim.fr).toFixed(1)+' с)'],[n<=65536,'размер ≤ 64 КБ ('+(n/1024).toFixed(1)+' КБ)']].forEach(([ok,t])=>{const d=document.createElement('div');d.className='chk '+(ok?'ok':'no');d.textContent=(ok?'✓ ':'✗ ')+t;c.append(d)})}
async function saveFile(data,name){let d=null;try{d=window.claude&&await claude.use('downloads')}catch(e){}
if(d){let n=name,b=data;if(/\.tgs$/i.test(name)){const z=new JSZip();z.file(name,data);b=await z.generateAsync({type:'uint8array'});n=name+'.zip';toast('tgs упакован в zip — распакуй перед отправкой в Telegram')}
try{await d.save({filename:n,data:b})}catch(e){toast(e&&e.code=='declined'?'сохранение отменено':'не удалось сохранить: '+(e&&(e.message||e.code)))}return}
dl(new Blob([data]),name)}
const dl=(blob,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
$('#bTgs').onclick=()=>anim?saveFile(tgs(anim),'emoji_'+(cur+1)+'.tgs'):toast('нечего скачивать');
$('#bZip').onclick=async()=>{if(!pack.length)return toast('пак пуст');const z=new JSZip();pack.forEach((a,i)=>z.file('emoji_'+String(i+1).padStart(2,'0')+'.tgs',tgs(a)));saveFile(await z.generateAsync({type:'uint8array'}),'emojiowner_pack.zip')};
/* файлы */
async function parseF(f){const b=new Uint8Array(await f.arrayBuffer());return JSON.parse(b[0]==0x1f&&b[1]==0x8b?pako.ungzip(b,{to:'string'}):new TextDecoder().decode(b))}
async function readFile(f){if(/\.svg$/i.test(f.name))return loadSvgFile(f);try{add(await parseF(f))}catch(e){toast('не удалось открыть '+f.name)}}
$('#bOpen').onclick=()=>$('#file').click();$('#file').onchange=async e=>{for(const f of e.target.files)await readFile(f);e.target.value=''};
addEventListener('dragover',e=>{e.preventDefault();$('#drop').style.display='flex'});addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#drop').style.display='none'});
addEventListener('drop',async e=>{e.preventDefault();$('#drop').style.display='none';for(const f of e.dataTransfer.files)await readFile(f)});
$('#bUndo').onclick=()=>{if(hist.length){anim=JSON.parse(hist.pop());show(anim)}};
$('#bPlay').onclick=()=>lp&&(lp.isPaused?lp.play():lp.pause());
$('#bPrev').onclick=()=>{if(pack.length){cur=(cur-1+pack.length)%pack.length;hist=[];sel.clear();show(pack[cur])}};$('#bNext').onclick=()=>{if(pack.length){cur=(cur+1)%pack.length;hist=[];sel.clear();show(pack[cur])}};
$('#bDel').onclick=()=>{if(cur<0)return;pack.splice(cur,1);cur=Math.min(cur,pack.length-1);if(cur<0){anim=null;if(lp)lp.destroy();lp=null;ui()}else show(pack[cur])};
$$('[data-bg]').forEach(b=>b.onclick=()=>{$('#stageBox').className=b.dataset.bg;$$('[data-bg]').forEach(x=>x.classList.toggle('on',x==b))});
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('.modal').classList.remove('o'));
/* шаблоны: готовые + мои */
let tTab='new',tAnims=[],ME=null,tIO=null;const TPLS={};const tplSet=k=>TPLS[k]||(TPLS[k]=JSON.parse(pako.ungzip(unb64(k=='new'?TPLZ2:k=='plain'?TPLZ3:TPLZ),{to:'string'})));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const keepJ=a=>JSON.stringify(a,(k,v)=>k=='mn'||k=='meta'?undefined:typeof v=='number'?Math.round(v*100)/100:v);
const myList=()=>{try{return JSON.parse(localStorage.getItem('eo_my')||'[]')}catch(e){return[]}};
function mySave(l){try{localStorage.setItem('eo_my',JSON.stringify(l));return true}catch(e){toast('в браузере нет места — удали лишние шаблоны');return false}}
function addMy(name,a){const l=myList();l.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),name,z:b64(pako.gzip(keepJ(a)))});return mySave(l)}
function tplRender(){const g=$('#tg');tAnims.forEach(a=>a.destroy());tAnims=[];g.innerHTML='';
tIO&&tIO.disconnect();tIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){tIO.unobserve(e.target);e.target._mk&&e.target._mk()}}),{root:$('#mTpl .box')});$$('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab==tTab));$('#tUp').style.display=tTab=='my'?'flex':'none';let list;
if(tTab=='std')list=tplSet('std').map((t,i)=>({name:'классика '+String(i+1).padStart(2,'0'),t}));
else if(tTab=='new')list=tplSet('new').map((t,i)=>({name:TPLN2[i]||'шаблон '+(i+1),t}));
else if(tTab=='plain')list=tplSet('plain').map((t,i)=>({name:TPLN3[i]||'шаблон '+(i+1),t}));
else list=myList().map(m=>{try{return{name:m.name,id:m.id,t:JSON.parse(pako.ungzip(unb64(m.z),{to:'string'}))}}catch(e){return null}}).filter(Boolean);
if(!list.length)g.innerHTML='<small>пока пусто. Нажми «сохранить шаблон» в шапке или загрузи json / tgs</small>';
list.forEach(it=>{const d=document.createElement('div');d.className='tc';d.innerHTML='<div></div>'+esc(it.name)+(it.id?'<br><small data-del style="color:var(--bad)">удалить</small>':'');g.append(d);
let a=null;const fr=Math.floor(it.t.op/3);d._mk=()=>{a=lottie.loadAnimation({container:d.firstChild,renderer:'svg',loop:true,autoplay:false,animationData:clone(it.t)});tAnims.push(a);a.addEventListener('DOMLoaded',()=>a.goToAndStop(fr,true))};tIO.observe(d);
d.onmouseenter=()=>a&&a.play();d.onmouseleave=()=>a&&a.goToAndStop(fr,true);
d.onclick=e=>{if(e.target.dataset.del!=null){mySave(myList().filter(m=>m.id!=it.id));tplRender();return}add(clone(it.t));$('#mTpl').classList.remove('o')}})}
$('#bTpl').onclick=()=>{$('#mTpl').classList.add('o');tplRender()};
$$('[data-tab]').forEach(b=>b.onclick=()=>{tTab=b.dataset.tab;tplRender()});
$('#tUpB').onclick=()=>$('#tfile').click();
$('#tfile').onchange=async e=>{let n=0;for(const f of e.target.files){try{if(addMy(f.name.replace(/\.(json|tgs)$/i,''),await parseF(f)))n++}catch(x){toast('не удалось прочитать '+f.name)}}e.target.value='';if(n)toast('добавлено шаблонов: '+n);tplRender()};
$('#bSaveT').onclick=async()=>{if(!anim)return toast('сначала открой шаблон');const n=await ask('название шаблона','мой шаблон');if(n&&addMy(n,anim))toast('сохранено в «шаблоны → мои»')};
/* telegram */
const api=(p,o)=>fetch(API.replace(/\/$/,'')+p,o).then(r=>r.json());
const post=(p,b)=>api(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:TOKEN,...b})});
const get=(p,q)=>api(p+'?token='+encodeURIComponent(TOKEN)+(q||''));
const fmtD=t=>new Date(t*1000).toLocaleDateString('ru-RU');
function rnd(){const a=new Uint8Array(8);crypto.getRandomValues(a);return[...a].map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('')}
function logout(){USER=TOKEN=ME=null;ls('eo_user','');ls('eo_tok','');ui()}
async function loadMe(){if(!TOKEN||!API)return;try{const r=await get('/me');if(r.ok){ME=r;USER=r.user;ls('eo_user',JSON.stringify(USER))}else if(r.error=='auth'||r.error=='banned'){logout();toast(r.error=='banned'?'доступ закрыт администратором':'сессия истекла, войди заново')}}catch(e){}ui()}
const planTxt=m=>m.is_admin?'админ — без лимитов':m.plan=='sub'?'подписка до '+fmtD(m.sub_until):'бесплатный';
const limTxt=m=>m.is_admin?'без лимитов':'паков за неделю: '+m.used_week+' / '+m.limits.packs+' · эмодзи в паке: до '+m.limits.emoji;
const BOTN=()=>(window.EO_CONFIG&&EO_CONFIG.bot)||'EmojiOwnerPackBot';
const tgApi=async(token,method,form)=>(await fetch('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',body:form||new FormData()})).json();
async function sendOwn(token,uid,title,files){ // свой бот: сайт говорит с Telegram напрямую, токен никуда больше не уходит
const me=await tgApi(token,'getMe');if(!me.ok)throw new Error('токен не подошёл');
const name='eo'+uid+'_'+Date.now().toString(36)+'_by_'+me.result.username,first=files.slice(0,50),f=new FormData(),mk=i=>JSON.stringify({sticker:'attach://f'+i,emoji_list:['\u2b50'],format:'animated'});
first.forEach((u,i)=>f.append('f'+i,new Blob([u]),'e'+i+'.tgs'));f.append('user_id',uid);f.append('name',name);f.append('title',title.slice(0,64));f.append('sticker_type','custom_emoji');f.append('stickers','['+first.map((_,i)=>mk(i)).join(',')+']');
let r=await tgApi(token,'createNewStickerSet',f);if(!r.ok)throw new Error(r.description||'не удалось создать пак');
for(let i=50;i<files.length;i++){const g=new FormData();g.append('user_id',uid);g.append('name',name);g.append('f0',new Blob([files[i]]),'e.tgs');g.append('sticker',mk(0));r=await tgApi(token,'addStickerToSet',g);if(!r.ok)throw new Error(r.description||'не удалось добавить эмодзи')}
const link='https://t.me/addemoji/'+name,m=new FormData();m.append('chat_id',uid);m.append('text','Твой пак готов: '+link);await tgApi(token,'sendMessage',m);return link}
async function profile(m,b){await loadMe();const me=ME,mode=ls('eo_botmode')||'main',own=ls('eo_ownbot')||'';
b.innerHTML=`<div class=row style="gap:12px"><span class=av style="width:46px;height:46px;font-size:20px">${esc(String(USER.name||USER.username||'?')[0].toUpperCase())}</span><div style="flex:1"><b>${esc(USER.name||'')}</b><br><small>@${esc(USER.username||'—')} · id ${esc(USER.id)}</small></div></div>
${me?`<p>план: <b>${esc(planTxt(me))}</b><br><small>${esc(limTxt(me))}</small></p>`:'<p><small>сервер недоступен — проверь адрес в config.js</small></p>'}
<h3>каким ботом создавать паки</h3>
<label class=row><input type=radio name=bm value=main ${mode=='main'?'checked':''}> бот EmojiOwner (@${esc(BOTN())}), по подписке и лимитам</label>
<label class=row><input type=radio name=bm value=own ${mode=='own'?'checked':''}> свой бот, без лимитов</label>
<div id=ownbox style="display:${mode=='own'?'block':'none'}"><input type=password id=otok placeholder="токен от @BotFather" value="${esc(own)}" autocomplete=off><div class=row><button id=otest>проверить и сохранить</button><small id=ost></small></div><small>Токен хранится только в этом браузере и уходит только в Telegram. Открой своего бота и нажми /start, иначе он не сможет тебе написать.</small></div>
<h3>пак</h3><input type=text id=ptitle value="EmojiOwner pack" maxlength=64>
<div class=row><button id=tsend class=pri>создать пак (${pack.length}) и прислать ссылку в Telegram</button></div><div id=pres></div>
<div class=row>${me&&!me.is_admin?'<button id=tbuy>подписка 25 ⭐ / мес</button>':''}<button id=tout>выйти</button></div>`;
$$('[name=bm]').forEach(r=>r.onchange=()=>{ls('eo_botmode',r.value);$('#ownbox').style.display=r.value=='own'?'block':'none'});
$('#otest').onclick=async()=>{const t=$('#otok').value.trim();try{const r=await tgApi(t,'getMe');if(!r.ok)throw 0;ls('eo_ownbot',t);$('#ost').textContent='✓ @'+r.result.username}catch(e){$('#ost').textContent='✗ токен не подошёл'}};
$('#tout').onclick=()=>{logout();m.classList.remove('o')};
if($('#tbuy'))$('#tbuy').onclick=async()=>{try{const r=await post('/buy',{});toast(r.ok?'заявка отправлена админу, он выдаст подписку после оплаты':r.error||'ошибка')}catch(e){toast('сервер недоступен')}};
$('#tsend').onclick=async()=>{if(!pack.length)return toast('пак пуст: открой шаблон');const btn=$('#tsend'),res=$('#pres'),title=$('#ptitle').value.trim()||'EmojiOwner pack',own=(ls('eo_botmode')=='own'),files=pack.map(a=>tgs(a));
if(own&&!ls('eo_ownbot'))return toast('вставь токен своего бота и нажми «проверить»');
if(!own&&me&&me.limits.emoji&&pack.length>me.limits.emoji)return toast('в твоём плане максимум '+me.limits.emoji+' эмодзи в паке');
btn.disabled=true;btn.textContent='создаю…';res.textContent='';
try{let link;if(own)link=await sendOwn(ls('eo_ownbot'),USER.id,title,files);else{const r=await post('/pack',{title,files:files.map(b64)});if(!r.ok)throw new Error(r.error||'ошибка');link=r.link}
res.innerHTML='<p>✓ пак создан, ссылка отправлена тебе в Telegram:<br><a href="'+esc(link)+'" target="_blank" rel="noopener">'+esc(link)+'</a></p>';loadMe()}
catch(e){res.innerHTML='<p style="color:var(--bad)">'+esc(e.message||'сервер недоступен')+'</p>'}
btn.disabled=false;btn.textContent='создать пак ('+pack.length+') и прислать ссылку в Telegram'}}
$('#bLogin').onclick=async()=>{const m=$('#mTg'),b=$('#tgBody');m.classList.add('o');
if(USER&&TOKEN){profile(m,b);return}
const code=rnd();b.innerHTML=`<p>1. открой бота <b id=bn>@${esc((window.EO_CONFIG&&EO_CONFIG.bot)||'EmojiOwnerPackBot')}</b><br>2. отправь ему:</p><div class=code>/start ${code}</div><p><small>ждём подтверждения…</small></p>
<h3>адрес сервера (bot_server.py)</h3><input type=text id=api placeholder="https://example.com" value="${esc(API)}"><small>на странице-артефакте Claude сторонние запросы заблокированы. Размести сайт на GitHub Pages, там вход заработает. Без бота работает экспорт .tgs и zip.</small>`;
$('#api').onchange=e=>{API=e.target.value.trim();ls('eo_api',API)};
if(!API)return;try{const i=await api('/info');$('#bn').textContent='@'+i.bot}catch(e){toast('сервер бота недоступен — проверь адрес')}
for(let n=0;n<150&&m.classList.contains('o');n++){await new Promise(r=>setTimeout(r,2000));try{const r=await api('/auth?code='+code);if(r.ok){USER=r.user;TOKEN=r.token;ls('eo_user',JSON.stringify(USER));ls('eo_tok',TOKEN);await loadMe();m.classList.remove('o');toast('синхронизация готова');return}}catch(e){}}};
$('#bLink').onclick=async()=>{const u=await ask('ссылка на пак (t.me/addemoji/...)');if(!u)return;if(!API)return toast('нужен сервер бота: см. «войти через telegram»');
try{const r=await api('/packfetch?name='+encodeURIComponent(u.split('/').pop()));if(!r.ok)return toast(r.error||'пак не найден');for(const f of r.files)add(JSON.parse(pako.ungzip(unb64(f),{to:'string'})))}catch(e){toast('сервер недоступен')}};
/* админка (одна панель на сайте, такая же в боте: /admin) */
let admQ='';
async function admOpen(){const m=$('#mAdm'),b=$('#admBody');m.classList.add('o');b.innerHTML='загрузка…';
try{const[s,u]=await Promise.all([get('/admin/stats'),get('/admin/users','&q='+encodeURIComponent(admQ))]);if(!s.ok||!u.ok)return b.innerHTML='нет доступа';const L=s.limits;
b.innerHTML=`<p>пользователей: <b>${s.users}</b> · с подпиской: <b>${s.subs}</b> · в бане: <b>${s.banned}</b> · паков всего: <b>${s.packs}</b> (за неделю ${s.packs_week})</p>
<h3>лимиты</h3><div class=row><small>беспл. паков</small><input type=number id=l1 value="${L.free_packs}" style="width:64px"><small>эмодзи</small><input type=number id=l2 value="${L.free_emoji}" style="width:64px"><small>подписка: паков</small><input type=number id=l3 value="${L.sub_packs}" style="width:64px"><small>эмодзи</small><input type=number id=l4 value="${L.sub_emoji}" style="width:64px"><button id=lset>сохранить</button></div>
<h3>пользователи</h3><div class=row><input type=text id=admq placeholder="id или @username" value="${esc(admQ)}" style="flex:1"><button id=admgo>найти</button></div>
<div id=admu>${u.users.map(x=>`<div class=row style="border-bottom:1px solid var(--b);padding-bottom:6px"><div style="flex:1;min-width:150px"><b>${esc(x.name||'—')}</b> @${esc(x.username||'—')}<br><small>${x.id} · ${x.banned?'бан':x.sub_until>Date.now()/1000?'подписка до '+fmtD(x.sub_until):'без подписки'} · паков за нед: ${x.packs_week}</small></div><button data-a="grant" data-id="${x.id}">+1 мес</button><button data-a="revoke" data-id="${x.id}">снять</button><button data-a="${x.banned?'unban':'ban'}" data-id="${x.id}">${x.banned?'разбан':'бан'}</button></div>`).join('')||'<small>никого не найдено</small>'}</div>
<h3>рассылка</h3><textarea id=bct rows=2 placeholder="текст всем пользователям"></textarea><div class=row><button id=bcgo>отправить всем</button></div>`;
$('#admgo').onclick=()=>{admQ=$('#admq').value.trim();admOpen()};
$('#lset').onclick=async()=>{const r=await post('/admin/settings',{free_packs:+$('#l1').value,free_emoji:+$('#l2').value,sub_packs:+$('#l3').value,sub_emoji:+$('#l4').value});toast(r.ok?'лимиты сохранены':'ошибка')};
$('#bcgo').onclick=async()=>{const t=$('#bct').value.trim();if(!t)return;const r=await post('/admin/broadcast',{text:t});toast(r.ok?'отправлено: '+r.sent:'ошибка')};
$$('#admu [data-a]').forEach(x=>x.onclick=async()=>{const a=x.dataset.a,r=await post('/admin/'+(a=='unban'?'ban':a),{id:+x.dataset.id,months:1,ban:a=='ban'});toast(r.ok?'готово':'ошибка');admOpen()})}catch(e){b.innerHTML='сервер недоступен'}}
$('#bAdmin').onclick=admOpen;
ME=null;logoInit();modeUI();loadMe();ui();
