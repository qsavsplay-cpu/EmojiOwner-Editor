const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
let pack=[],cur=-1,anim=null,lp=null,hist=[],sel=new Set(),TPL=[],API=ls('eo_api')||'',USER=null,TOKEN=null;
try{USER=JSON.parse(ls('eo_user')||'null');TOKEN=ls('eo_tok')}catch(e){}
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.i);toast.i=setTimeout(()=>t.style.display='none',3500)};
const blank=()=>({v:'5.7.1',fr:60,ip:0,op:180,w:512,h:512,ddd:0,assets:[],layers:[]});
const clone=o=>JSON.parse(JSON.stringify(o));
function show(a){anim=a;if(cur>=0)pack[cur]=a;render()}
function render(){if(lp)lp.destroy();lp=lottie.loadAnimation({container:$('#stage'),renderer:'svg',loop:true,autoplay:true,animationData:clone(anim)});$('#stage svg')&&0;ui()}
function push(){hist.push(JSON.stringify(anim));if(hist.length>12)hist.shift()}
function mut(f){if(!anim)return toast('сначала открой шаблон или файл');push();f();show(anim)}
function add(a,name){pack.push(a);cur=pack.length-1;hist=[];sel.clear();ST.s=100;ST.dx=ST.dy=0;syncST();anim=a;autoText();show(a)}
function ui(){$('#cnt').textContent=(cur+1)+' / '+pack.length;partsUI();colsUI();checkUI();textStatus();
$('#bLogin').textContent=USER?('@'+(USER.username||USER.first_name||USER.id)):'войти через telegram'}
const LT={0:'композиция',1:'фон',2:'картинка',3:'группа',4:'фигуры',5:'текст'};
function layersIn(c){return c=='r'?anim.layers:((anim.assets.find(a=>a.id==c)||{}).layers||[])}
function flat(){const o=[],seen=new Set();(function w(L,c,d){L.forEach((l,i)=>{o.push({l,c,i,d,k:c+'|'+i});if(l.ty==0&&l.refId&&!seen.has(l.refId)){seen.add(l.refId);const a=anim.assets.find(x=>x.id==l.refId);a&&a.layers&&w(a.layers,l.refId,d+1)}})})(anim.layers,'r',0);return o}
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
const TH={неон:['#1a0033','#ff2bd6','#00e5ff','#faff00'],золото:['#3b2a05','#b8860b','#ffd54a','#fff6c8'],лёд:['#06223a','#1b6ca8','#74c7ec','#f2fbff'],закат:['#2b0a3d','#c33764','#ff7e5f','#ffd194'],моно:['#000000','#555555','#aaaaaa','#ffffff']};
let sv={};try{sv=JSON.parse(ls('eo_themes')||'{}')}catch(e){}
const all={...TH,...sv};Object.keys(all).forEach(n=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>mut(()=>theme(all[n]));t.append(b)})}
function theme(pal){const m=colorRefs(anim),ks=[...m.keys()].sort((a,b)=>lum(a)-lum(b)),P=pal.map(rgb);ks.forEach((k,i)=>{const t=ks.length>1?i/(ks.length-1)*(P.length-1):0,a=Math.floor(t),b=Math.min(a+1,P.length-1),f=t-a;m.get(k).forEach(r=>setC(r,[0,1,2].map(j=>P[a][j]*(1-f)+P[b][j]*f)))})}
$('#bSave').onclick=()=>{if(!anim)return;const n=prompt('название темы');if(!n)return;sv[n]=[...colorRefs(anim).keys()].sort((a,b)=>lum(a)-lum(b));ls('eo_themes',JSON.stringify(sv));colsUI()};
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
items.push({ty:'fl',c:K([...rgb(o.color),1]),o:K(100),r:1});
if(o.sw>0)items.push({ty:'st',c:K([...rgb(o.stroke),1]),o:K(100),w:K(o.sw*2),lc:2,lj:2});
items.push({ty:'tr',p:K([o.cx||0,o.cy||0]),a:K([0,0]),s:K([100,100]),r:K(0),o:K(100),sk:K(0),sa:K(0)});
const ind=o.ind??Math.max(0,...(o.L||anim.layers).map(l=>l.ind||0))+1;
const r={ddd:0,ind,ty:4,nm:'надпись',sr:1,ks:o.ks||{o:K(100),r:K(0),p:K([0,0,0]),a:K([0,0,0]),s:K([100,100,100])},ao:0,shapes:[{ty:'gr',nm:'text',it:items}],ip:o.ip??anim.ip,op:o.op??anim.op,st:o.st||0,bm:0};if(o.parent!=null)r.parent=o.parent;return r}
function topts(){return{color:$('#tc').value,stroke:$('#sc').value,sw:+$('#sw').value}}
function bb(l,local){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const val=p=>p&&(p.a==0?p.k:(p.k[0]&&p.k[0].s)||p.k);
const T=(tr,q)=>{if(!tr)return q;const a=val(tr.a)||[0,0],p=val(tr.p)||[0,0],s=val(tr.s)||[100,100];return[(q[0]-a[0])*s[0]/100+p[0],(q[1]-a[1])*s[1]/100+p[1]]};
const w=(it,tf)=>{for(const x of it||[]){if(x.ty=='gr')w(x.it,[...tf,x.it.find(y=>y.ty=='tr')]);else if(x.ty=='sh'&&x.ks){const k=x.ks.a==0?x.ks.k:x.ks.k[0].s[0];(k.v||[]).forEach(v=>{let q=v;for(let j=tf.length-1;j>=0;j--)q=T(tf[j],q);if(!local)q=T(l.ks,q);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])})}}};
w(l.shapes,[]);return x0<1e8?{x0,y0,x1,y1}:null}
const boxTo=(o,b)=>{if(b.x1-b.x0<8||b.y1-b.y0<8)return;o.bw=b.x1-b.x0;o.bh=b.y1-b.y0;o.cx=(b.x0+b.x1)/2;o.cy=(b.y0+b.y1)/2};
const ST={s:100,dx:0,dy:0};
const SIG=[11,4,4,8,30,13],nv=s=>(s.ks.a==0?s.ks.k:s.ks.k[0].s[0]).v.length;
function textFind(a){const out=[];const wk=arr=>arr.forEach((x,j)=>{if(x.ty!='gr')return;const sh=x.it.filter(y=>y.ty=='sh'&&y.ks);if(String(x.nm||'').startsWith('eotext|')||(sh.length==6&&sh.every((s,k)=>nv(s)==SIG[k])))out.push({arr,j,g:x});else wk(x.it)});
[a.layers,...(a.assets||[]).map(s=>s.layers||[])].forEach(L=>L.forEach(l=>l.shapes&&wk(l.shapes)));return out.length?out:guessText(a)}
function guessText(a){let best=null,n=2;const wk=arr=>arr.forEach((x,j)=>{if(x.ty!='gr')return;const sh=x.it.filter(y=>y.ty=='sh'&&y.ks);if(sh.length>=3){const b=bb({shapes:x.it},true);if(b){const w=b.x1-b.x0,h=b.y1-b.y0;if(h>=5&&w/h>=1.3&&w/h<=12&&sh.length>n){n=sh.length;best={arr,j,g:x}}}}wk(x.it)});
[a.layers,...(a.assets||[]).map(s=>s.layers||[])].forEach(L=>L.forEach(l=>l.shapes&&wk(l.shapes)));return best?[best]:[]}
function fillOf(g){for(const y of g.it){if(y.ty=='fl')return y;if(y.ty=='gr'){const r=fillOf(y);if(r)return r}}}
function applyText(txt){const o0=topts();textFind(anim).forEach(({arr,j,g})=>{let b;if(String(g.nm||'').startsWith('eotext|')){const p=g.nm.split('|').slice(1).map(Number);b={x0:p[2]-p[0]/2,x1:p[2]+p[0]/2,y0:p[3]-p[1]/2,y1:p[3]+p[1]/2}}else b=bb({shapes:g.it},true);if(!b)return;const o={...o0};o.cx=256;o.cy=256;boxTo(o,b);if(o.bw==null)return;const base=[o.bw,o.bh,o.cx,o.cy];o.scale=ST.s/100;o.cx+=ST.dx;o.cy+=ST.dy;const inner=textLayer(txt,o).shapes[0],tr=clone(g.it.find(y=>y.ty=='tr')||{ty:'tr',p:K([0,0]),a:K([0,0]),s:K([100,100]),r:K(0),o:K(100),sk:K(0),sa:K(0)});arr[j]={ty:'gr',nm:'eotext|'+base.map(v=>Math.round(v*100)/100).join('|'),it:[inner,tr]}})}
function autoText(){const m=textFind(anim);if(!m.length)return;const f=fillOf(m[0].g);if(f&&f.c&&f.c.a==0)$('#tc').value=hex(f.c.k);$('#sw').value=0;const t=$('#txt').value;if(t.trim())applyText(t)}
function textStatus(){const n=anim?textFind(anim).length:0;$('#tst').textContent=anim?(n?'✓ надпись найдена автоматически ('+n+') — просто пиши текст':'надпись в этом файле не найдена'):''}
function findText(){let best=null,n=0;flat().forEach(f=>{const l=f.l;if(l.ty!=4)return;const g=(l.shapes||[]).filter(x=>x.ty=='gr'),b=bb(l,true);if(g.length<3||!b)return;const w=b.x1-b.x0,h=b.y1-b.y0;if(h<5||w/h<1.3)return;if(g.length>n){n=g.length;best=f}});sel.clear();if(best){sel.add(best.k);toast('нашёл надпись: слой '+(best.i+1))}partsUI();return !!best}
function putText(txt,replace){if(!txt.trim())return toast('введи текст');if(!anim)return toast('сначала открой шаблон');if(replace&&!sel.size&&textFind(anim).length)return mut(()=>applyText(txt));if(replace&&!sel.size)findText();
mut(()=>{const o=topts();let L=anim.layers,at=0;o.cx=256;o.cy=256;
if(replace&&sel.size){const it=flat().filter(f=>sel.has(f.k)),f0=it[0];L=layersIn(f0.c);const same=it.filter(f=>f.c==f0.c);at=Math.min(...same.map(f=>f.i));
if(it.length==1&&f0.l.ty==4){const b=bb(f0.l,true);if(b){o.ks=clone(f0.l.ks);boxTo(o,b)}}
else{let u=null;same.forEach(f=>{const b=bb(f.l);if(b)u=u?{x0:Math.min(u.x0,b.x0),y0:Math.min(u.y0,b.y0),x1:Math.max(u.x1,b.x1),y1:Math.max(u.y1,b.y1)}:b});if(u)boxTo(o,u)}
o.ip=f0.l.ip;o.op=f0.l.op;o.st=f0.l.st;o.ind=f0.l.ind;o.parent=f0.l.parent;
it.forEach(f=>{const a=layersIn(f.c);a.splice(a.indexOf(f.l),1)});sel.clear()}
o.L=L;L.splice(Math.min(at,L.length),0,textLayer(txt,o))})}
$('#tRep').onclick=()=>putText($('#txt').value,true);$('#tAdd').onclick=()=>putText($('#txt').value,false);let ltm=0,lt2=0;const live=()=>{clearTimeout(ltm);ltm=setTimeout(()=>{const t=$('#txt').value;if(!anim||!t.trim()||!textFind(anim).length)return;if(Date.now()-lt2>4000)push();lt2=Date.now();applyText(t);show(anim)},350)};['#txt','#tc','#sc','#sw'].forEach(s=>$(s).addEventListener('input',live));
function syncST(){$('#sz').value=ST.s;$('#szv').textContent=ST.s+'%';$('#dx').value=ST.dx;$('#dy').value=ST.dy}
$('#sz').addEventListener('input',()=>{ST.s=+$('#sz').value;syncST();live()});
$$('[data-mv]').forEach(b=>b.onclick=()=>{const[x,y]=b.dataset.mv.split(',').map(Number),st=+$('#step').value;ST.dx+=x*st;ST.dy+=y*st;syncST();live()});
$('#mvr').onclick=()=>{ST.s=100;ST.dx=ST.dy=0;syncST();live()};
['#dx','#dy'].forEach(s=>$(s).addEventListener('input',()=>{ST.dx=+$('#dx').value||0;ST.dy=+$('#dy').value||0;live()}));
$('#tLogo').onclick=()=>putText('EmojiOwner',true);$('#tFind').onclick=()=>{if(anim&&!findText())toast('не нашёл — выбери слой с текстом вручную')};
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
$('#bBan').onclick=()=>{const s=$('#stage svg');if(!s)return toast('нечего сохранять');const u=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(s)],{type:'image/svg+xml'})),im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(im,0,0,1024,1024);c.toBlob(async b=>saveFile(new Uint8Array(await b.arrayBuffer()),'banner.png'))};im.src=u};
/* файлы */
async function readFile(f){try{const b=new Uint8Array(await f.arrayBuffer());const s=b[0]==0x1f&&b[1]==0x8b?pako.ungzip(b,{to:'string'}):new TextDecoder().decode(b);add(JSON.parse(s))}catch(e){toast('не удалось открыть '+f.name)}}
$('#bOpen').onclick=()=>$('#file').click();$('#file').onchange=async e=>{for(const f of e.target.files)await readFile(f);e.target.value=''};
addEventListener('dragover',e=>{e.preventDefault();$('#drop').style.display='flex'});addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#drop').style.display='none'});
addEventListener('drop',async e=>{e.preventDefault();$('#drop').style.display='none';for(const f of e.dataTransfer.files)await readFile(f)});
$('#bNew').onclick=()=>add(blank());$('#bUndo').onclick=()=>{if(hist.length){anim=JSON.parse(hist.pop());show(anim)}};
$('#bPlay').onclick=()=>lp&&(lp.isPaused?lp.play():lp.pause());
$('#bPrev').onclick=()=>{if(pack.length){cur=(cur-1+pack.length)%pack.length;hist=[];sel.clear();show(pack[cur])}};$('#bNext').onclick=()=>{if(pack.length){cur=(cur+1)%pack.length;hist=[];sel.clear();show(pack[cur])}};
$('#bDel').onclick=()=>{if(cur<0)return;pack.splice(cur,1);cur=Math.min(cur,pack.length-1);if(cur<0){anim=null;if(lp)lp.destroy();lp=null;ui()}else show(pack[cur])};
$$('[data-bg]').forEach(b=>b.onclick=()=>{$('#stageBox').className=b.dataset.bg;$$('[data-bg]').forEach(x=>x.classList.toggle('on',x==b))});
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('.modal').classList.remove('o'));
/* шаблоны */
$('#bTpl').onclick=()=>{$('#mTpl').classList.add('o');const g=$('#tg');if(g.children.length)return;
if(!TPL.length)TPL=JSON.parse(pako.ungzip(Uint8Array.from(atob(TPLZ),c=>c.charCodeAt(0)),{to:'string'}));
TPL.forEach((t,i)=>{const d=document.createElement('div');d.className='tc';d.innerHTML='<div></div>шаблон '+String(i+1).padStart(2,'0');g.append(d);
const a=lottie.loadAnimation({container:d.firstChild,renderer:'svg',loop:true,autoplay:false,animationData:clone(t)});a.addEventListener('DOMLoaded',()=>a.goToAndStop(Math.floor(t.op/3),true));
d.onmouseenter=()=>a.play();d.onmouseleave=()=>a.goToAndStop(Math.floor(t.op/3),true);d.onclick=()=>{add(clone(t));$('#mTpl').classList.remove('o')}})};
/* telegram */
const api=(p,o)=>fetch(API.replace(/\/$/,'')+p,o).then(r=>r.json());
function rnd(){const a=new Uint8Array(8);crypto.getRandomValues(a);return[...a].map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('')}
$('#bLogin').onclick=async()=>{const m=$('#mTg'),b=$('#tgBody');m.classList.add('o');
if(USER&&TOKEN){b.innerHTML=`<p>вы вошли как <b>${USER.name||''}</b> @${USER.username||'—'} (id ${USER.id})</p><div class=row><button id=tsend class=pri>отправить пак боту</button><button id=tout>выйти</button></div>`;
$('#tout').onclick=()=>{USER=TOKEN=null;ls('eo_user','');ls('eo_tok','');ui();m.classList.remove('o')};
$('#tsend').onclick=async()=>{if(!pack.length)return toast('пак пуст');try{const r=await api('/pack',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:TOKEN,title:'EmojiOwner pack',files:pack.map(a=>btoa(String.fromCharCode(...tgs(a))))})});toast(r.ok?'ссылка отправлена тебе в telegram':'ошибка: '+(r.error||'?'))}catch(e){toast('сервер недоступен')}};return}
const code=rnd();b.innerHTML=`<p>1. открой бота <b id=bn>…</b><br>2. отправь ему:</p><div class=code>/start ${code}</div><p><small>ждём подтверждения…</small></p>
<h3>адрес сервера (bot_server.py)</h3><input type=text id=api placeholder="https://example.com" value="${API}"><small>на странице-артефакте claude сторонние запросы заблокированы — размести index.html у себя (GitHub Pages / Cloudflare), там вход заработает. Без бота работает экспорт .tgs и zip.</small>`;
$('#api').onchange=e=>{API=e.target.value.trim();ls('eo_api',API)};
if(!API)return;try{const i=await api('/info');$('#bn').textContent='@'+i.bot}catch(e){$('#bn').textContent='(сервер недоступен)'}
for(let n=0;n<150&&m.classList.contains('o');n++){await new Promise(r=>setTimeout(r,2000));try{const r=await api('/auth?code='+code);if(r.ok){USER=r.user;TOKEN=r.token;ls('eo_user',JSON.stringify(USER));ls('eo_tok',TOKEN);ui();m.classList.remove('o');toast('синхронизация готова');return}}catch(e){}}};
$('#bLink').onclick=async()=>{const u=prompt('ссылка на пак (t.me/addemoji/...)');if(!u)return;if(!API)return toast('нужен сервер бота: см. «войти через telegram»');
try{const r=await api('/packfetch?name='+encodeURIComponent(u.split('/').pop()));if(!r.ok)return toast(r.error||'пак не найден');for(const f of r.files)add(JSON.parse(pako.ungzip(Uint8Array.from(atob(f),c=>c.charCodeAt(0)),{to:'string'})))}catch(e){toast('сервер недоступен')}};
ui();
