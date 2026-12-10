/* Certificate renderer: ivory security-paper look with engraved guilloche border, foil accents and an embossed seal. */
const THEMES={
 top1:{paper:'#f6efdc',ink:'#14213d',mid:'#4a526b',foil:['#8a6414','#e9cf7c','#b88a22','#f6e7ad','#9a7119'],dk:'#7a540c',seal:'1',badge:{en:'TOP SUPPORTER  ·  No. 1',hi:'टॉप सपोर्टर  ·  नंबर 1'}},
 top2:{paper:'#f0f1ef',ink:'#1c2733',mid:'#505c68',foil:['#6f7a86','#e8ecf0','#aab3be','#f7f9fb','#7d8894'],dk:'#4f5a66',seal:'2',badge:{en:'TOP SUPPORTER  ·  No. 2',hi:'टॉप सपोर्टर  ·  नंबर 2'}},
 top3:{paper:'#f5ebdd',ink:'#4a1d1d',mid:'#6b4a42',foil:['#6e3b17','#e7b186','#b8733a','#f3cfaa','#7a4520'],dk:'#86461a',seal:'3',badge:{en:'TOP SUPPORTER  ·  No. 3',hi:'टॉप सपोर्टर  ·  नंबर 3'}},
 normal:{paper:'#f4f1e6',ink:'#15423a',mid:'#4a625c',foil:['#0e3a33','#2f7a6b','#14574c','#4aa392','#0e3a33'],dk:'#14574c',seal:'★',badge:{en:'VALUED SUPPORTER',hi:'सम्मानित सपोर्टर'}}
};
const TXT={
 en:{t1:'CERTIFICATE',t2:'of Appreciation',pre:'This certificate is proudly presented to',amt:'WITH A CONTRIBUTION OF',sign:'FOUNDER',scan:'SCAN FOR HELP & SUPPORT',no:'No.'},
 hi:{t1:'प्रशंसा प्रमाणपत्र',t2:'',pre:'यह प्रमाणपत्र सम्मानपूर्वक प्रदान किया जाता है',amt:'सहयोग राशि',sign:'संस्थापक',scan:'मदद के लिए स्कैन करें',no:'क्रमांक'}
};
const DEFAULT_MSG={
 en:'Your support means the world to us. Because of people like you, our dream keeps growing. Thank you for believing in us!',
 hi:'आपका सहयोग हमारे लिए बहुत मायने रखता है। आप जैसे लोगों की वजह से ही हमारा सपना आगे बढ़ रहा है। दिल से धन्यवाद!'
};
function downloadCanvas(cv,name){cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},'image/png')}

async function drawCertificate(cv,d){
 try{await Promise.all(['48px Italiana','48px "Instrument Serif"','italic 48px "Instrument Serif"','28px "Crimson Pro"','italic 28px "Crimson Pro"','600 28px "Crimson Pro"','700 40px "Noto Serif Devanagari"','500 24px "Noto Sans Devanagari"'].map(f=>document.fonts.load(f,'Aअ')))}catch(e){}
 const W=1600,H=1131; cv.width=W; cv.height=H; const x=cv.getContext('2d');
 const T=THEMES[d.tier]||THEMES.normal, hi=d.lang==='hi', L=TXT[hi?'hi':'en'];
 const SERIF='"Crimson Pro","Noto Serif Devanagari",Georgia,serif';
 const foil=(x0,y0,x1,y1)=>{const g=x.createLinearGradient(x0,y0,x1,y1);T.foil.forEach((c,i)=>g.addColorStop(i/(T.foil.length-1),c));return g};
 const ls=v=>{try{x.letterSpacing=v}catch(e){}};
 x.textAlign='center'; x.textBaseline='alphabetic';
 let s=7; const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;

 // ---- paper: base, mottling, vignette, grain
 x.fillStyle=T.paper; x.fillRect(0,0,W,H);
 for(let i=0;i<14;i++){const cx=rnd()*W,cy=rnd()*H,r=200+rnd()*400,g=x.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,rnd()>.5?'rgba(120,90,40,.05)':'rgba(255,255,255,.2)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,W,H)}
 const vg=x.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.62); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(80,55,20,.15)'); x.fillStyle=vg; x.fillRect(0,0,W,H);
 const im=x.getImageData(0,0,W,H),p=im.data; for(let i=0;i<p.length;i+=4){const n=(rnd()-.5)*11;p[i]+=n;p[i+1]+=n;p[i+2]+=n} x.putImageData(im,0,0);

 // ---- central rosette watermark (hypotrochoid, like banknote engraving)
 x.save(); x.translate(W/2,590); x.strokeStyle=T.ink; x.globalAlpha=.07; x.lineWidth=1; x.beginPath();
 {const R=330,r=41,dd=130,N=8200; for(let i=0;i<=N;i++){const th=i/N*Math.PI*2*41,px=(R-r)*Math.cos(th)+dd*Math.cos((R-r)/r*th),py=(R-r)*Math.sin(th)-dd*Math.sin((R-r)/r*th); i?x.lineTo(px,py):x.moveTo(px,py)}}
 x.stroke(); x.restore();

 // ---- frame + guilloche band
 x.strokeStyle=foil(0,0,W,H); x.lineWidth=5; x.strokeRect(36,36,W-72,H-72); x.lineWidth=1; x.strokeRect(44,44,W-88,H-88);
 x.lineWidth=2.2; x.strokeRect(100,100,W-200,H-200); x.lineWidth=1; x.strokeRect(112,112,W-224,H-224);
 const wave=(vert,c,from,to,amp,wl,col,lw)=>{x.strokeStyle=col;x.lineWidth=lw;for(let k=0;k<3;k++){x.beginPath();
  for(let t=from;t<=to;t+=2){const u=c+amp*Math.sin(t/wl*Math.PI*2+k*Math.PI*2/3); const X=vert?u:t,Y=vert?t:u; t===from?x.moveTo(X,Y):x.lineTo(X,Y)} x.stroke()}};
 [[false,70],[false,H-70]].forEach(([v,c])=>{wave(v,c,100,W-100,16,48,T.ink,1.2);wave(v,c,100,W-100,9,24,foil(0,0,W,0),1)});
 [[true,70],[true,W-70]].forEach(([v,c])=>{wave(v,c,100,H-100,16,48,T.ink,1.2);wave(v,c,100,H-100,9,24,foil(0,0,0,H),1)});
 [[72,72],[W-72,72],[72,H-72],[W-72,H-72]].forEach(([cx,cy])=>{x.save();x.translate(cx,cy);x.strokeStyle=T.ink;x.lineWidth=1;
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.beginPath();x.arc(Math.cos(a)*11,Math.sin(a)*11,11,0,7);x.stroke()}
  x.strokeStyle=foil(-26,-26,26,26);x.lineWidth=2.5;x.beginPath();x.arc(0,0,25,0,7);x.stroke();x.restore()});
 // microtext between the inner rules
 x.fillStyle=T.mid; x.font='600 8px Inter,sans-serif'; ls('1.5px'); const mt='GLOBAL TEEN BUILDERS · CERTIFICATE OF APPRECIATION · ';
 {const unit=x.measureText(mt).width; let line=''; while(x.measureText(line).width<W-300) line+=mt; x.textAlign='left'; x.save(); x.beginPath(); x.rect(130,104,W-260,8); x.clip(); x.fillText(line,130,110); x.restore();
  x.save(); x.beginPath(); x.rect(130,H-112,W-260,8); x.clip(); x.fillText(line,130,H-105); x.restore(); x.textAlign='center'}
 ls('0px');

 // ---- header
 x.strokeStyle=foil(770,135,830,195); x.lineWidth=3; x.beginPath(); x.arc(800,165,30,0,7); x.stroke();
 x.lineWidth=1; x.strokeStyle=T.ink; x.beginPath(); x.arc(800,165,25,0,7); x.stroke();
 x.fillStyle=T.ink; x.font='24px Italiana,serif'; ls('1px'); x.fillText('GTB',801,173);
 x.fillStyle=T.mid; x.font='600 20px '+SERIF; ls('9px'); x.fillText('GLOBAL TEEN BUILDERS',805,232);
 x.fillStyle=T.ink;
 if(hi){ls('0px');x.font='700 86px "Noto Serif Devanagari",serif';x.fillText(L.t1,W/2,350)}
 else{ls('16px');x.font='96px Italiana,serif';x.fillText(L.t1,W/2+8,335);ls('0px');
  x.font='italic 56px "Instrument Serif",serif';x.fillStyle='rgba(255,255,255,.8)';x.fillText(L.t2,W/2-1.5,390.5);x.fillStyle=T.dk;x.fillText(L.t2,W/2,392)}
 ls('0px');

 // ---- tier ribbon / badge
 const by=hi?408:414, bt=T.badge[hi?'hi':'en'];
 if(d.tier!=='normal'){
  const rw=hi?460:500, rh=46, lx=W/2-rw/2, rx=W/2+rw/2;
  x.fillStyle=T.foil[0]; x.beginPath(); x.moveTo(lx-48,by+12); x.lineTo(lx+22,by+12); x.lineTo(lx+22,by+rh+12); x.lineTo(lx-48,by+rh+12); x.lineTo(lx-28,by+rh/2+12); x.fill();
  x.beginPath(); x.moveTo(rx+48,by+12); x.lineTo(rx-22,by+12); x.lineTo(rx-22,by+rh+12); x.lineTo(rx+48,by+rh+12); x.lineTo(rx+28,by+rh/2+12); x.fill();
  x.fillStyle=T.ink; x.globalAlpha=.55; x.beginPath(); x.moveTo(lx,by+rh); x.lineTo(lx+22,by+rh); x.lineTo(lx+22,by+rh+12); x.fill(); x.beginPath(); x.moveTo(rx,by+rh); x.lineTo(rx-22,by+rh); x.lineTo(rx-22,by+rh+12); x.fill(); x.globalAlpha=1;
  x.fillStyle=foil(lx,by,rx,by+rh); x.fillRect(lx,by,rw,rh);
  x.strokeStyle='rgba(255,255,255,.55)'; x.lineWidth=1; x.beginPath(); x.moveTo(lx,by+3.5); x.lineTo(rx,by+3.5); x.stroke();
  x.fillStyle=T.ink; x.font=hi?'700 24px "Noto Sans Devanagari",sans-serif':'600 21px '+SERIF; ls(hi?'1px':'5px'); x.fillText(bt,W/2+(hi?0:2),by+31); ls('0px');
 } else {
  x.fillStyle=T.ink; x.font='600 21px '+SERIF; ls(hi?'1px':'6px'); if(hi)x.font='700 24px "Noto Sans Devanagari",sans-serif'; x.fillText(bt,W/2+3,by+30);
  const w=x.measureText(bt).width/2+28; x.strokeStyle=foil(0,0,W,0); x.lineWidth=2; x.beginPath(); x.moveTo(W/2-w-150,by+23); x.lineTo(W/2-w,by+23); x.moveTo(W/2+w,by+23); x.lineTo(W/2+w+150,by+23); x.stroke(); ls('0px');
 }

 // ---- recipient
 x.fillStyle=T.mid; x.font=hi?'500 26px "Noto Serif Devanagari",serif':'italic 30px '+SERIF; x.fillText(L.pre,W/2,520);
 const dev=/[\u0900-\u097F]/.test(d.name), nf=sz=>dev?`700 ${sz*.8}px "Noto Serif Devanagari",serif`:`italic ${sz}px "Instrument Serif",serif`;
 let fs=118; x.font=nf(fs); while(x.measureText(d.name).width>1100&&fs>48){fs-=4;x.font=nf(fs)}
 x.fillStyle=T.ink; x.fillText(d.name,W/2,625);
 x.strokeStyle=foil(W/2-380,0,W/2+380,0); x.lineWidth=2.5; x.beginPath(); x.moveTo(W/2-380,652); x.lineTo(W/2+380,652); x.stroke(); x.lineWidth=1; x.beginPath(); x.moveTo(W/2-380,659); x.lineTo(W/2+380,659); x.stroke();
 x.fillStyle=T.mid; x.font=hi?'600 24px "Noto Sans Devanagari",sans-serif':'600 19px '+SERIF; ls(hi?'1px':'6px'); x.fillText(L.amt,W/2+(hi?0:3),708); ls('0px');
 const amt=d.currency+' '+Number(d.amount).toLocaleString('en-IN'); x.font='74px Italiana,serif';
 x.fillStyle='rgba(255,255,255,.8)'; x.fillText(amt,W/2-1.5,784.5); x.fillStyle=T.dk; x.fillText(amt,W/2,786);
 if(d.message){x.fillStyle=T.ink; x.globalAlpha=.88; x.font=hi?'500 25px "Noto Serif Devanagari",serif':'italic 27px '+SERIF;
  const lines=[]; let cur=''; d.message.split(/\s+/).forEach(w=>{const t=cur?cur+' '+w:w; if(x.measureText(t).width>800&&cur){lines.push(cur);cur=w}else cur=t}); lines.push(cur);
  lines.slice(0,2).forEach((l,i)=>x.fillText(l,W/2,836+i*34)); x.globalAlpha=1}

 // ---- signature (left)
 x.strokeStyle=T.ink; x.lineWidth=2.6; x.lineCap='round'; x.lineJoin='round'; x.beginPath(); x.moveTo(178,950);
 x.bezierCurveTo(200,900,225,880,235,915); x.bezierCurveTo(243,945,210,960,205,935); x.bezierCurveTo(200,905,260,890,285,925);
 x.bezierCurveTo(300,945,330,905,345,915); x.bezierCurveTo(360,925,350,950,375,935); x.bezierCurveTo(395,922,415,926,445,928); x.stroke();
 x.lineWidth=1.6; x.beginPath(); x.moveTo(195,958); x.quadraticCurveTo(310,946,455,955); x.stroke();
 x.strokeStyle=foil(170,0,470,0); x.lineWidth=2; x.beginPath(); x.moveTo(170,972); x.lineTo(470,972); x.stroke();
 x.fillStyle=T.mid; x.font=hi?'600 20px "Noto Sans Devanagari",sans-serif':'600 16px '+SERIF; ls(hi?'1px':'4px'); x.fillText(L.sign+(hi?'':' · GLOBAL TEEN BUILDERS'),320,990); ls('0px');
 const dt=new Date(d.created_at||Date.now()).toLocaleDateString(hi?'hi-IN':'en-GB',{day:'numeric',month:'long',year:'numeric'});
 x.font=hi?'500 18px "Noto Sans Devanagari",sans-serif':'500 17px '+SERIF; x.fillText(L.no+' '+String(d.id||'').slice(0,6).toUpperCase()+'  ·  '+dt,320,1005);

 // ---- seal (embossed foil, scalloped edge, ring text)
 const sx=W/2, sy=945, arc=(txt,mid,r,flip)=>{x.save();x.font='700 11px Inter,sans-serif';x.fillStyle=d.tier==='normal'?'#f4f1e6':T.ink;x.textAlign='center';
  const ws=[...txt].map(c=>x.measureText(c).width+1.6), tot=ws.reduce((a,b)=>a+b,0); let a=mid+(flip?1:-1)*tot/r/2;
  [...txt].forEach((c,i)=>{const w=ws[i],ca=a+(flip?-1:1)*w/r/2;x.save();x.translate(sx+Math.cos(ca)*r,sy+Math.sin(ca)*r);x.rotate(flip?ca-Math.PI/2:ca+Math.PI/2);x.fillText(c,0,0);x.restore();a+=(flip?-1:1)*w/r});x.restore()};
 x.fillStyle=foil(sx-70,sy-70,sx+70,sy+70); for(let i=0;i<30;i++){const a=i/30*Math.PI*2;x.beginPath();x.arc(sx+Math.cos(a)*59,sy+Math.sin(a)*59,8,0,7);x.fill()}
 x.beginPath(); x.arc(sx,sy,60,0,7); x.fill();
 x.fillStyle=foil(sx+60,sy+60,sx-60,sy-60); x.beginPath(); x.arc(sx,sy,53,0,7); x.fill();
 x.strokeStyle=T.ink; x.globalAlpha=.6; x.lineWidth=1.3; x.beginPath(); x.arc(sx,sy,54,0,7); x.stroke(); x.beginPath(); x.arc(sx,sy,39,0,7); x.stroke(); x.globalAlpha=1;
 arc('GLOBAL TEEN BUILDERS',-Math.PI/2,43,false); arc('SUPPORTER',Math.PI/2,51,true);
 x.fillStyle=d.tier==='normal'?'#f4f1e6':T.ink; if(T.seal==='★'){x.font='44px serif';x.fillText('★',sx,sy+15)} else {x.font='46px Italiana,serif';x.fillText(T.seal,sx,sy+17);x.font='16px serif';x.fillText('★',sx,sy-16)}

 // ---- QR (right)
 const qs=128,qx=1226,qy=832; x.fillStyle='#fffdf6'; x.fillRect(qx,qy,qs,qs); x.strokeStyle=foil(qx,qy,qx+qs,qy+qs); x.lineWidth=3; x.strokeRect(qx-3,qy-3,qs+6,qs+6);
 if(d.url&&window.qrcode){const q=qrcode(0,'M'); q.addData(d.url); q.make(); const n=q.getModuleCount(),cs=(qs-16)/n; x.fillStyle=T.ink;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++) if(q.isDark(r,c)) x.fillRect(qx+8+c*cs,qy+8+r*cs,Math.ceil(cs),Math.ceil(cs))}
 x.fillStyle=T.mid; x.font=hi?'600 17px "Noto Sans Devanagari",sans-serif':'600 13px '+SERIF; ls(hi?'0px':'2px'); x.fillText(L.scan,qx+qs/2,qy+qs+26); ls('0px');
 if(d.secret){x.fillStyle=T.ink; x.font='700 15px Inter,sans-serif'; ls('1.5px'); x.fillText('CODE  '+d.secret.slice(0,4)+'-'+d.secret.slice(4),qx+qs/2,qy+qs+48); ls('0px')}
}
