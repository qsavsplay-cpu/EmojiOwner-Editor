/* SVG -> формы Lottie. Поддержка: path, rect, circle, ellipse, polygon, polyline (+ transform, fill) */
function arcCubics(x1,y1,rx,ry,phi,fa,fs,x2,y2){if(rx==0||ry==0)return[[x1,y1,x2,y2,x2,y2]];rx=Math.abs(rx);ry=Math.abs(ry);const p=phi*Math.PI/180,cp=Math.cos(p),sp=Math.sin(p),dx=(x1-x2)/2,dy=(y1-y2)/2,x1p=cp*dx+sp*dy,y1p=-sp*dx+cp*dy,l=x1p*x1p/(rx*rx)+y1p*y1p/(ry*ry);if(l>1){const s=Math.sqrt(l);rx*=s;ry*=s}
const sg=fa==fs?-1:1,nu=rx*rx*ry*ry-rx*rx*y1p*y1p-ry*ry*x1p*x1p,de=rx*rx*y1p*y1p+ry*ry*x1p*x1p,co=sg*Math.sqrt(Math.max(0,nu/de)),cxp=co*rx*y1p/ry,cyp=-co*ry*x1p/rx,cx=cp*cxp-sp*cyp+(x1+x2)/2,cy=sp*cxp+cp*cyp+(y1+y2)/2;
const ang=(ux,uy,vx,vy)=>Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy),th1=ang(1,0,(x1p-cxp)/rx,(y1p-cyp)/ry);let dth=ang((x1p-cxp)/rx,(y1p-cyp)/ry,(-x1p-cxp)/rx,(-y1p-cyp)/ry);if(!fs&&dth>0)dth-=2*Math.PI;if(fs&&dth<0)dth+=2*Math.PI;
const n=Math.max(1,Math.ceil(Math.abs(dth)/(Math.PI/2)-1e-9)),d=dth/n,t=4/3*Math.tan(d/4),out=[],P=(X,Y)=>[cp*rx*X-sp*ry*Y+cx,sp*rx*X+cp*ry*Y+cy];let a=th1;
for(let k=0;k<n;k++){const a2=a+d,c1=Math.cos(a),s1=Math.sin(a),c2=Math.cos(a2),s2=Math.sin(a2),e1=P(c1-t*s1,s1+t*c1),e2=P(c2+t*s2,s2-t*c2),e=P(c2,s2);out.push([e1[0],e1[1],e2[0],e2[1],e[0],e[1]]);a=a2}return out}
function parsePath(d){const T=d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g)||[],isC=s=>/^[a-zA-Z]$/.test(s);let k=0,cmd='',x=0,y=0,sx=0,sy=0,pc=null,pq=null,cur=null;const subs=[],nm=()=>parseFloat(T[k++]);
const mv=(X,Y)=>{cur={segs:[],c:false,st:[X,Y]};subs.push(cur);x=sx=X;y=sy=Y},cb=(a,b,c,e,X,Y)=>{if(!cur)mv(x,y);cur.segs.push([[x,y],[a,b],[c,e],[X,Y]]);pc=[c,e];pq=null;x=X;y=Y};
while(k<T.length){if(isC(T[k]))cmd=T[k++];const r=cmd==cmd.toLowerCase(),C=cmd.toUpperCase();
if(C=='Z'){if(cur){if(Math.hypot(x-sx,y-sy)>1e-6)cb(x,y,sx,sy,sx,sy);cur.c=true}x=sx;y=sy;cur=null;pc=pq=null;continue}
if(k>=T.length||isC(T[k])){continue}
if(C=='M'){let X=nm(),Y=nm();if(r){X+=x;Y+=y}mv(X,Y);cmd=r?'l':'L'}
else if(C=='L'){let X=nm(),Y=nm();if(r){X+=x;Y+=y}cb(x,y,X,Y,X,Y)}
else if(C=='H'){let X=nm();if(r)X+=x;cb(x,y,X,y,X,y)}
else if(C=='V'){let Y=nm();if(r)Y+=y;cb(x,y,x,Y,x,Y)}
else if(C=='C'){let a=nm(),b=nm(),c=nm(),e=nm(),X=nm(),Y=nm();if(r){a+=x;b+=y;c+=x;e+=y;X+=x;Y+=y}cb(a,b,c,e,X,Y)}
else if(C=='S'){let c=nm(),e=nm(),X=nm(),Y=nm();if(r){c+=x;e+=y;X+=x;Y+=y}cb(pc?2*x-pc[0]:x,pc?2*y-pc[1]:y,c,e,X,Y)}
else if(C=='Q'||C=='T'){let qx,qy;if(C=='Q'){qx=nm();qy=nm();if(r){qx+=x;qy+=y}}else{qx=pq?2*x-pq[0]:x;qy=pq?2*y-pq[1]:y}let X=nm(),Y=nm();if(r){X+=x;Y+=y}const x0=x,y0=y;cb(x0+2/3*(qx-x0),y0+2/3*(qy-y0),X+2/3*(qx-X),Y+2/3*(qy-Y),X,Y);pq=[qx,qy];pc=null}
else if(C=='A'){let rx=nm(),ry=nm(),ph=nm(),fa=nm(),fs=nm(),X=nm(),Y=nm();if(r){X+=x;Y+=y}arcCubics(x,y,rx,ry,ph,fa,fs,X,Y).forEach(c=>cb(...c))}
else k++}
return subs.filter(s=>s.segs.length).map(s=>{const sg=s.segs,pts=sg.map(q=>q[0]),end=sg[sg.length-1][3],wrap=s.c&&Math.hypot(end[0]-s.st[0],end[1]-s.st[1])<1e-3;if(!wrap)pts.push(end);const n=pts.length,o=pts.map(()=>[0,0]),i=pts.map(()=>[0,0]);
sg.forEach((q,j)=>{o[j]=[q[1][0]-q[0][0],q[1][1]-q[0][1]];i[(j+1)%n]=[q[2][0]-q[3][0],q[2][1]-q[3][1]]});return{v:pts,i,o,c:true}})}
function shapeD(el){const n=el.localName,g=a=>parseFloat(el.getAttribute(a))||0;if(n=='path')return el.getAttribute('d');
if(n=='rect'){const x=g('x'),y=g('y'),w=g('width'),h=g('height');let rx=g('rx'),ry=g('ry');if(!rx&&ry)rx=ry;if(!ry&&rx)ry=rx;rx=Math.min(rx,w/2);ry=Math.min(ry,h/2);return rx?`M${x+rx} ${y}H${x+w-rx}A${rx} ${ry} 0 0 1 ${x+w} ${y+ry}V${y+h-ry}A${rx} ${ry} 0 0 1 ${x+w-rx} ${y+h}H${x+rx}A${rx} ${ry} 0 0 1 ${x} ${y+h-ry}V${y+ry}A${rx} ${ry} 0 0 1 ${x+rx} ${y}Z`:`M${x} ${y}H${x+w}V${y+h}H${x}Z`}
if(n=='circle'||n=='ellipse'){const cx=g('cx'),cy=g('cy'),rx=n=='circle'?g('r'):g('rx'),ry=n=='circle'?g('r'):g('ry');return`M${cx-rx} ${cy}A${rx} ${ry} 0 1 0 ${cx+rx} ${cy}A${rx} ${ry} 0 1 0 ${cx-rx} ${cy}Z`}
if(n=='polygon'||n=='polyline'){const p=(el.getAttribute('points')||'').trim().split(/[\s,]+/).map(Number);let d='';for(let i=0;i+1<p.length;i+=2)d+=(i?'L':'M')+p[i]+' '+p[i+1];return d+'Z'}return''}
function svgToSrc(text){const doc=new DOMParser().parseFromString(text,'image/svg+xml');if(doc.querySelector('parsererror')||doc.documentElement.localName!='svg')throw new Error('svg');
doc.querySelectorAll('script,foreignObject,iframe,object,embed,image').forEach(e=>e.remove());doc.querySelectorAll('*').forEach(e=>[...e.attributes].forEach(a=>{if(/^on/i.test(a.name))e.removeAttribute(a.name)}));
const svg=document.importNode(doc.documentElement,true);if(!svg.getAttribute('viewBox')&&!(svg.getAttribute('width')&&svg.getAttribute('height')))svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('width','800');svg.setAttribute('height','800');
const host=document.createElement('div');host.style.cssText='position:fixed;left:-9999px;top:0;width:800px;height:800px;visibility:hidden;pointer-events:none';host.append(svg);document.body.append(host);
try{const Ri=svg.getScreenCTM().inverse(),items=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
svg.querySelectorAll('path,rect,circle,ellipse,polygon,polyline').forEach(el=>{if(el.closest('defs,clipPath,mask,symbol,pattern'))return;const cs=getComputedStyle(el);if(cs.fill=='none'||cs.display=='none')return;const d=shapeD(el);if(!d)return;
const M=Ri.multiply(el.getScreenCTM()),T=p=>[M.a*p[0]+M.c*p[1]+M.e,M.b*p[0]+M.d*p[1]+M.f];
const subs=parsePath(d).map(s=>{const V=s.v.map(T);return{c:true,v:V,o:s.o.map((q,k)=>{const t=T([s.v[k][0]+q[0],s.v[k][1]+q[1]]);return[t[0]-V[k][0],t[1]-V[k][1]]}),i:s.i.map((q,k)=>{const t=T([s.v[k][0]+q[0],s.v[k][1]+q[1]]);return[t[0]-V[k][0],t[1]-V[k][1]]})}});
subs.forEach(s=>s.v.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}));
const m=/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(cs.fill);items.push({subs,fill:m?[+m[1]/255,+m[2]/255,+m[3]/255]:null})});
if(!items.length||x1<=x0||y1<=y0)throw new Error('empty');items.forEach(it=>it.subs.forEach(s=>s.v=s.v.map(p=>[p[0]-x0,p[1]-y0])));return{w:x1-x0,h:y1-y0,items}}finally{host.remove()}}
