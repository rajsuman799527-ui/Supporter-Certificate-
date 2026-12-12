const app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,opt={}){
 const fd=opt.body instanceof FormData, o={credentials:'same-origin',method:opt.method};
 if(opt.body){o.body=fd?opt.body:JSON.stringify(opt.body); if(!fd)o.headers={'content-type':'application/json'}}
 const r=await fetch('/api/'+path,o), d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||'Error'); return d;}

const ic=(p,s=22)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const P={
 cert:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14.2 7 22l5-3 5 3-1.5-7.8"/>',
 ranks:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>',
 help:'<path d="M21 12a8 8 0 0 1-11.6 7.1L3 20l1-5.2A8 8 0 1 1 21 12Z"/>',
 me:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 clip:'<path d="m21 11-9 9a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8"/>',
 send:'<path d="M12 19V5M5 12l7-7 7 7"/>',
 dl:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
 exp:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 out:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h11"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 home:'<path d="M3 11 12 3l9 8M5 10v10h14V10"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 chev:'<path d="m9 5 7 7-7 7"/>',
 ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".7" fill="currentColor"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'
};
const TR={
 hi:{claimT:'अपना सर्टिफिकेट एक्टिवेट करें',claimD:'पहली बार स्कैन किया है। अपना email, सर्टिफिकेट का Secret Code और नया password डालें।',email:'Email',secret:'Secret Code (सर्टिफिकेट पर छपा है)',pw:'नया Password (कम से कम 6 अक्षर)',activate:'सर्टिफिकेट एक्टिवेट करें',
  warnT:'⚠️ ये password याद रखें!',warnD:'भूल जाने पर आपको एडमिन से रीसेट की मंज़ूरी लेनी पड़ेगी। इसे कहीं लिखकर रख लें।',cont:'आगे बढ़ें',
  loginT:'लॉगिन करें',loginD:'ये सर्टिफिकेट एक email से जुड़ चुका है। उसी email और password से खोलें।',login:'लॉगिन',forgot:'Password भूल गए?',resetSent:'रीसेट रिक्वेस्ट एडमिन को भेज दी गई है। मंज़ूरी मिलने पर यहीं नया password सेट कर पाएंगे।',sendReset:'रीसेट रिक्वेस्ट भेजें',
  resetT:'नया password सेट करें',resetD:'एडमिन ने रीसेट मंज़ूर कर दिया है। वही email और Secret Code डालकर नया password बनाएं।',pend:'आपकी रीसेट रिक्वेस्ट एडमिन के पास पेंडिंग है।',
  nf:'ये सर्टिफिकेट नहीं मिला।',home:'अपने सर्टिफिकेट पर छपा QR कोड स्कैन करें।',hello:'नमस्ते',dl:'डाउनलोड करें',help:'मदद / मैसेज',helpD:'कोई समस्या हो या कुछ कहना हो तो यहाँ लिखें।',ph:'अपना मैसेज लिखें…',out:'लॉगआउट',empty:'अभी कोई मैसेज नहीं। यहाँ से एडमिन को लिखें।',lbT:'सपोर्टर लीडरबोर्ड',lbD:'कुल {n} सपोर्टर्स में से टॉप सपोर्टर्स',you:'आप',
  navCert:'सर्टिफिकेट',navRanks:'रैंक',navHelp:'मदद',navMe:'अकाउंट',fullView:'बड़ा देखें',contrib:'सहयोग',rank:'रैंक',tier:'प्रकार',close:'बंद करें',
  lbOffT:'लीडरबोर्ड अभी बंद है',lbOffD:'एडमिन ने इसे अभी चालू नहीं किया है।',acct:'अकाउंट',cid:'सर्टिफिकेट क्रमांक',since:'जारी होने की तारीख',langL:'भाषा',attach:'फोटो जोड़ें',
  navHome:'होम',myCert:'मेरा सर्टिफिकेट',myCertD:'देखें, डाउनलोड और शेयर करें',share:'शेयर करें',copyLink:'लिंक कॉपी करें',copied:'कॉपी हो गया ✓',back:'वापस',igT:'हमें Instagram पर फॉलो करें',igD:'@100daysbillionairedream',rankYou:'आपकी रैंक',ofN:'{n} में से',lastMsg:'एडमिन का मैसेज',noMsg:'अभी कोई मैसेज नहीं। मदद चाहिए तो यहाँ लिखें।',note:'आपके लिए संदेश',supporter:'सपोर्टर',viewAcct:'अकाउंट देखें',rankOff:'लीडरबोर्ड बंद है',shareTxt:'मैं Global Teen Builders का सपोर्टर हूँ!',tiers:{top1:'गोल्ड',top2:'सिल्वर',top3:'ब्रॉन्ज़',normal:'सम्मानित'},tagline:'सपोर्टर सर्टिफिकेट'},
 en:{claimT:'Activate your certificate',claimD:'First scan! Enter your email, the Secret Code printed on your certificate and a new password.',email:'Email',secret:'Secret Code (printed on the certificate)',pw:'New password (min 6 characters)',activate:'Activate certificate',
  warnT:'⚠️ Remember this password!',warnD:'If you forget it, the admin has to approve a reset. Write it down somewhere safe.',cont:'Continue',
  loginT:'Log in',loginD:'This certificate is linked to one email. Use that email and password.',login:'Log in',forgot:'Forgot password?',resetSent:'Reset request sent to the admin. Once approved, you can set a new password right here.',sendReset:'Send reset request',
  resetT:'Set a new password',resetD:'The admin approved your reset. Enter the same email and Secret Code, then choose a new password.',pend:'Your reset request is pending admin approval.',
  nf:'Certificate not found.',home:'Scan the QR code printed on your certificate.',hello:'Hello',dl:'Download',help:'Help & messages',helpD:'Need help or want to say something? Write here.',ph:'Write your message…',out:'Log out',empty:'No messages yet. Write to the admin here.',lbT:'Supporter leaderboard',lbD:'Top supporters out of {n}',you:'You',
  navCert:'Certificate',navRanks:'Ranks',navHelp:'Help',navMe:'Account',fullView:'Full view',contrib:'Contribution',rank:'Rank',tier:'Tier',close:'Close',
  lbOffT:'Leaderboard is off',lbOffD:'The admin has not turned it on yet.',acct:'Account',cid:'Certificate No.',since:'Issued on',langL:'Language',attach:'Attach photo',
  navHome:'Home',myCert:'My certificate',myCertD:'View, download and share',share:'Share',copyLink:'Copy link',copied:'Copied ✓',back:'Back',igT:'Follow us on Instagram',igD:'@100daysbillionairedream',rankYou:'Your rank',ofN:'out of {n}',lastMsg:'Message from admin',noMsg:'No messages yet. Write here if you need help.',note:'A note for you',supporter:'supporter',viewAcct:'View account',rankOff:'Leaderboard is off',shareTxt:'I am a supporter of Global Teen Builders!',tiers:{top1:'Gold',top2:'Silver',top3:'Bronze',normal:'Valued'},tagline:'Supporter Certificate'}};
let lang=localStorage.lang||'hi', certId=(location.pathname.match(/^\/c\/([a-z0-9]+)/)||[])[1], poll;
const t=k=>TR[lang][k];
const initial=n=>[...String(n||'?').trim()][0]?.toUpperCase()||'?';
const money=c=>`${esc(c.currency)} ${Number(c.amount).toLocaleString('en-IN')}`;
const PHOTOS=true;
const IG='https://www.instagram.com/100daysbillionairedream';
const logo=`<span class="logo">GTB</span>`;
function err(msg){const e=document.getElementById('err');if(e)e.textContent=msg}
function form(id,fn){document.getElementById(id).onsubmit=async e=>{e.preventDefault();err('');const b=e.submitter;b&&(b.disabled=true);try{await fn(Object.fromEntries(new FormData(e.target)))}catch(x){err(x.message);b&&(b.disabled=false)}}}

/* ---------- auth shell ---------- */
function shell(h){clearInterval(poll);app.innerHTML=`<div class="auth"><div class="topline"><span class="brand">${logo}Global Teen Builders</span><button class="chip" id="lg">${ic(P.globe,15)}${lang==='hi'?'English':'हिन्दी'}</button></div>${h}</div>`;
 document.getElementById('lg').onclick=()=>{lang=lang==='hi'?'en':'hi';localStorage.lang=lang;start()}}
async function start(){
 if(!certId) return shell(`<h1>Global Teen Builders</h1><p class="lead">${t('home')}</p>`);
 try{const me=await api('me'); if(me.role==='cert'&&me.cert.id===certId) return dash(me)}catch{}
 const c=await api('cert/'+certId); if(!c.exists) return shell(`<h1>404</h1><p class="lead">${t('nf')}</p>`);
 if(c.state==='new') return claimView(false);
 if(c.state==='reset') return claimView(true);
 loginView(c.pending);
}
function claimView(reset){
 shell(`<h1>${reset?t('resetT'):t('claimT')}</h1><p class="lead">${reset?t('resetD'):t('claimD')}</p><div class="card">
 <form id="f"><label style="margin-top:0">${t('email')}</label><input name="email" type="email" required autocomplete="email">
 <label>${t('secret')}</label><input name="secret" required autocapitalize="characters" placeholder="XXXX-XXXX">
 <label>${t('pw')}</label><input name="password" type="text" minlength="6" required autocomplete="new-password">
 <button class="full">${t('activate')}</button><div class="err" id="err"></div></form></div>`);
 form('f',async d=>{await api('claim',{method:'POST',body:{...d,id:certId}});
  shell(`<div class="card"><div class="warn" style="margin-top:0"><h2>${t('warnT')}</h2><p>${t('warnD')}</p><div class="pw">${esc(d.password)}</div></div><button class="full" id="go">${t('cont')}</button></div>`);
  document.getElementById('go').onclick=start;});
}
function loginView(pending){
 shell(`<h1>${t('loginT')}</h1><p class="lead">${t('loginD')}</p><div class="card">
 <form id="f"><label style="margin-top:0">${t('email')}</label><input name="email" type="email" required autocomplete="email">
 <label>Password</label><input name="password" type="password" required autocomplete="current-password">
 <button class="full">${t('login')}</button><div class="err" id="err"></div></form>
 <p class="mut" style="margin:18px 0 0;text-align:center">${pending?t('pend'):`<a href="#" id="fg">${t('forgot')}</a>`}</p><div id="rs"></div></div>`);
 form('f',async d=>{await api('login',{method:'POST',body:{...d,id:certId}});start()});
 const fg=document.getElementById('fg'); if(fg) fg.onclick=e=>{e.preventDefault();
  document.getElementById('rs').innerHTML=`<form id="r"><label>${t('email')}</label><input name="email" type="email" required><button class="ghost full">${t('sendReset')}</button></form>`;
  document.getElementById('r').onsubmit=async ev=>{ev.preventDefault();await api('reset-request',{method:'POST',body:{id:certId,email:new FormData(ev.target).get('email')}});
   document.getElementById('rs').innerHTML=`<p class="ok">${t('resetSent')}</p>`}};
}

/* ---------- logged-in app ---------- */
let ME,LB=null,tab='home',certCv,certReady,S;
const TABS=['home','ranks','help','me'], ALL=[...TABS,'cert'], seenKey=()=>'seen_'+certId;
const lastAdminId=()=>Math.max(0,...(ME.messages||[]).filter(m=>m.sender==='admin').map(m=>m.id||0));
const unread=()=>(ME.messages||[]).filter(m=>m.sender==='admin'&&(m.id||0)>(+localStorage[seenKey()]||0)).length;
function markSeen(){localStorage[seenKey()]=lastAdminId();updateBadge()}
function updateBadge(){const n=unread(),b=document.querySelector('#dock [data-tab=help]');if(!b)return;let el=b.querySelector('.badge');
 if(n&&tab!=='help'){if(!el){el=document.createElement('i');el.className='badge';b.appendChild(el)}el.textContent=n>9?'9+':n}else if(el)el.remove()}
function myRank(){if(!LB||!LB.enabled)return null;const r=LB.top.find(x=>x.me)||LB.mine;return r?r.rank:null}
function go(k){tab=k;history.replaceState(null,'','#'+k);render()}

async function dash(me){
 clearInterval(poll); ME=me; LB=null; const c=me.cert;
 tab=ALL.includes(location.hash.slice(1))?location.hash.slice(1):'home';
 app.innerHTML=`<div class="app"><header class="bar"><span class="brand">${logo}<span>Global Teen Builders</span></span><button class="chip" id="lg">${ic(P.globe,15)}${lang==='hi'?'English':'हिन्दी'}</button></header>
 <section class="screen" id="screen"></section>
 <nav class="dock" id="dock">${TABS.map(k=>`<button data-tab="${k}">${ic(P[k])}<span>${t('nav'+k[0].toUpperCase()+k.slice(1))}</span></button>`).join('')}</nav></div><div class="lbx" id="lbx" hidden></div>`;
 S=document.getElementById('screen');
 document.getElementById('lg').onclick=()=>{lang=lang==='hi'?'en':'hi';localStorage.lang=lang;dash(ME)};
 document.querySelectorAll('#dock [data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));
 certCv=document.createElement('canvas'); certReady=drawCertificate(certCv,{...c,url:location.origin+'/c/'+c.id});
 render(); loadLb();
 poll=setInterval(tick,10000);
}
async function tick(){try{const m=await api('me'); ME.messages=m.messages; await loadLb(); if(tab==='help'){paintChat();markSeen()} else updateBadge()}catch{}}
async function loadLb(){try{LB=await api('leaderboard')}catch{LB={enabled:false}}
 if(tab==='ranks')vRanks(); if(tab==='home')vHome()}
function render(){
 document.querySelectorAll('#dock [data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===(tab==='cert'?'me':tab)));
 S.className='screen'+(tab==='help'?' chatscreen':''); S.style.animation='none'; void S.offsetWidth; S.style.animation='';
 ({home:vHome,cert:vCert,ranks:vRanks,help:vHelp,me:vMe})[tab](); if(tab==='help')markSeen(); else updateBadge(); S.scrollTop=0;
}

const tierName=c=>TR[lang].tiers[c.tier]||c.tier;
const rankCard=r=>`<div class="mini" id="sn"><small>${t('rankYou')}</small><b>${r?'#'+r:'—'}</b><span>${r&&LB?t('ofN').replace('{n}',LB.total):(LB&&!LB.enabled?t('rankOff'):'&nbsp;')}</span></div>`;
function vHome(){
 if(tab!=='home')return;
 const c=ME.cert, r=myRank(), last=[...ME.messages].reverse().find(m=>m.sender==='admin'), n=unread();
 const note=c.message||(DEFAULT_MSG[c.lang||lang]||DEFAULT_MSG.en);
 S.innerHTML=`<div class="hero"><h1>${t('hello')} 👋</h1></div>
 <div class="acard tier-${esc(c.tier)}" id="ac" role="button" tabindex="0"><div class="av">${esc(initial(c.name))}</div><div class="who"><b>${esc(c.name)}</b><span>${esc(tierName(c))} ${t('supporter')}</span><em>${t('viewAcct')}</em></div><span class="chev">${ic(P.chev,20)}</span></div>
 <div class="minis"><div class="mini"><small>${t('contrib')}</small><b>${money(c)}</b><span>&nbsp;</span></div>${rankCard(r)}</div>
 <div class="msgcard" id="mc" role="button" tabindex="0"><div class="mh">${ic(P.help,18)}<span>${t('lastMsg')}</span>${n?`<i class="udot"></i>`:''}<span class="chev">${ic(P.chev,18)}</span></div><p>${last?esc(last.body||'📷'):t('noMsg')}</p></div>
 <div class="note"><small>${t('note')}</small><p>${esc(note)}</p></div>
 <a class="igcard" href="${IG}" target="_blank" rel="noopener"><span class="igi">${ic(P.ig,24)}</span><span class="igt"><b>${t('igT')}</b><small>${t('igD')}</small></span><span class="chev">${ic(P.chev,18)}</span></a>`;
 const tap=(id,k)=>{const e=document.getElementById(id);e.onclick=()=>go(k);e.onkeydown=ev=>{if(ev.key==='Enter')go(k)}};
 tap('ac','me'); tap('mc','help'); document.getElementById('sn').onclick=()=>go('ranks');
}
function vCert(){
 const c=ME.cert, link=location.origin+'/c/'+c.id;
 S.innerHTML=`<div class="subhead"><button class="ghost back" id="bk" aria-label="${t('back')}">${ic(P.back,20)}</button><h2>${t('myCert')}</h2></div>
 <div class="stage" id="stage"></div>
 <div class="acts2"><button id="dl">${ic(P.dl,18)}${t('dl')}</button><button class="ghost" id="fv">${ic(P.exp,18)}${t('fullView')}</button></div>
 <div class="acts2 two"><button class="ghost" id="sh">${ic(P.share,18)}${t('share')}</button><button class="ghost" id="cl">${ic(P.link,18)}${t('copyLink')}</button></div>`;
 document.getElementById('stage').appendChild(certCv);
 certCv.onclick=openFull; document.getElementById('fv').onclick=openFull; document.getElementById('bk').onclick=()=>go('me');
 const fname='certificate-'+c.name.replace(/\s+/g,'-')+'.png';
 document.getElementById('dl').onclick=async()=>{await certReady;downloadCanvas(certCv,fname)};
 const copy=async b=>{try{await navigator.clipboard.writeText(link)}catch{const i=document.createElement('input');i.value=link;document.body.appendChild(i);i.select();document.execCommand('copy');i.remove()}
  const old=b.innerHTML;b.textContent=t('copied');setTimeout(()=>b.innerHTML=old,1800)};
 document.getElementById('cl').onclick=e=>copy(e.currentTarget);
 document.getElementById('sh').onclick=async e=>{await certReady;const b=e.currentTarget,text=t('shareTxt');
  try{const blob=await new Promise(r=>certCv.toBlob(r,'image/png')),file=new File([blob],fname,{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[file]})) return await navigator.share({files:[file],title:'Global Teen Builders',text:text+' '+link});
   if(navigator.share) return await navigator.share({title:'Global Teen Builders',text,url:link});
  }catch(x){if(x.name==='AbortError')return}
  copy(b)};
}
async function openFull(){
 await certReady; const lb=document.getElementById('lbx'); lb.hidden=false;
 lb.innerHTML=`<button class="x" aria-label="${t('close')}">${ic(P.x,20)}</button><div class="lbx-s"><img alt="" src="${certCv.toDataURL('image/jpeg',.92)}"></div>`;
 const close=()=>{lb.hidden=true;lb.innerHTML='';document.removeEventListener('keydown',esc2)}, esc2=e=>e.key==='Escape'&&close();
 lb.querySelector('.x').onclick=close; document.addEventListener('keydown',esc2);
}

function vRanks(){
 if(tab!=='ranks')return;
 if(LB===null){S.innerHTML=`<div class="hero"><h1>🏆 ${t('lbT')}</h1></div>${'<div class="sk"></div>'.repeat(4)}`;return}
 if(!LB.enabled){S.innerHTML=`<div class="empty"><div class="ico">${ic(P.ranks,28)}</div><h2>${t('lbOffT')}</h2><p>${t('lbOffD')}</p></div>`;return}
 const top=LB.top, amt=r=>r.amount!==undefined?`${esc(r.currency)} ${Number(r.amount).toLocaleString('en-IN')}`:'';
 const row=r=>`<div class="lbrow ${r.me?'me':''}"><span class="rk">#${r.rank}</span><span class="nm">${esc(r.name)}${r.me?` <small class="mut">(${t('you')})</small>`:''}</span><span class="am">${amt(r)}</span></div>`;
 S.innerHTML=`<div class="hero"><h1>${t('lbT')}</h1><p class="mut">${t('lbD').replace('{n}',LB.total)}</p></div>
 <div class="podium">${[1,0,2].map(i=>{const r=top[i];return r?`<div class="pd p${r.rank} ${r.me?'me':''}"><div class="av">${esc(initial(r.name))}</div><span class="pn">${esc(r.name)}</span><span class="pa">${amt(r)||'&nbsp;'}</span><div class="step">${r.rank}</div></div>`:'<div></div>'}).join('')}</div>
 ${top.slice(3).map(row).join('')}${LB.mine?`<div class="gapdots">⋯</div>${row(LB.mine)}`:''}`;
}

/* chat */
const fsz=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
function fileBlock(m){const u='/api/img/'+m.image_key,img=!m.fname||/^image\/(jpeg|png|webp|gif)$/.test(m.ftype);
 return (img?`<a href="${u}" target="_blank"><img loading="lazy" src="${u}" alt=""></a>`:'')+`<a class="fcard" href="${u}?dl=1" download="${esc(m.fname||'photo')}">${ic(P.dl,18)}<span><b>${esc(m.fname||'Photo')}</b><i>${m.fsize?fsz(m.fsize):''}</i></span><em>Download</em></a>`}
function bubbles(msgs){return msgs.length?msgs.map(m=>`<div class="b ${m.sender==='user'?'me':'them'}">${esc(m.body)}${m.image_key?fileBlock(m):''}<small>${new Date(m.created_at).toLocaleString()}</small></div>`).join(''):`<p class="mut" style="text-align:center;margin:auto">${t('empty')}</p>`}
let lastN=-1;
function paintChat(force){const chat=document.getElementById('chat'); if(!chat)return; const m=ME.messages; if(!force&&m.length===lastN)return; lastN=m.length; chat.innerHTML=bubbles(m); chat.scrollTop=chat.scrollHeight}
function vHelp(){
 lastN=-1;
 S.innerHTML=`<div class="chathead"><h2>${t('help')}</h2><p class="mut">${t('helpD')}</p></div><div class="chat" id="chat"></div>
 <form class="composer" id="f"><div id="att"></div><div class="cbox">${PHOTOS?`<button type="button" class="ic" id="pick" aria-label="${t('attach')}">${ic(P.clip,20)}</button>`:''}
 <textarea name="body" rows="1" placeholder="${t('ph')}"></textarea><button aria-label="Send">${ic(P.send,20)}</button></div>
 ${PHOTOS?'<input type="file" name="file" id="file" hidden>':''}<div class="err" id="err"></div></form>`;
 paintChat(true);
 const f=document.getElementById('f'), ta=f.body, file=document.getElementById('file')||{files:[]}, att=document.getElementById('att');
 const grow=()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,120)+'px'}; ta.oninput=grow;
 ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(hover:hover)').matches){e.preventDefault();f.requestSubmit()}};
 const showAtt=()=>{att.innerHTML=file.files[0]?`<div class="attach">${ic(P.clip,15)}<span>${esc(file.files[0].name)}</span><button type="button" id="rm" aria-label="${t('close')}">${ic(P.x,14)}</button></div>`:'';
  const rm=document.getElementById('rm'); if(rm)rm.onclick=()=>{file.value='';showAtt()}};
 if(PHOTOS){document.getElementById('pick').onclick=()=>file.click(); file.onchange=showAtt}
 f.onsubmit=async e=>{e.preventDefault();err('');const b=f.querySelector('.cbox>button:last-child');
  if(!ta.value.trim()&&!file.files[0])return; b.disabled=true;
  try{await api('messages',{method:'POST',body:new FormData(f)});f.reset();grow();showAtt();ME.messages=(await api('me')).messages;paintChat();markSeen()}catch(x){err(x.message)}b.disabled=false};
}

function vMe(){
 const c=ME.cert, link=location.origin+'/c/'+c.id, dt=new Date(c.created_at||Date.now()).toLocaleDateString(lang==='hi'?'hi-IN':'en-GB',{day:'numeric',month:'long',year:'numeric'});
 S.innerHTML=`<div class="card profile tier-${esc(c.tier)}"><div class="big">${esc(initial(c.name))}</div><h2>${esc(c.name)}</h2><p class="mut" style="margin:0">${esc(tierName(c))} ${t('supporter')}</p></div>
 <div class="menu"><button class="full" id="mc2">${ic(P.cert,18)}<span class="ml"><b>${t('myCert')}</b><small>${t('myCertD')}</small></span>${ic(P.chev,18)}</button></div>
 <div class="card"><div class="kv"><span>${t('contrib')}</span><b>${money(c)}</b></div><div class="kv"><span>${t('tier')}</span><b class="t-${esc(c.tier)}">${esc(tierName(c))}</b></div>
 <div class="kv"><span>${t('cid')}</span><b>${esc(c.id.slice(0,6).toUpperCase())}</b></div><div class="kv"><span>${t('since')}</span><b>${esc(dt)}</b></div></div>
 <div class="menu"><button class="ghost" id="cl2">${ic(P.link,18)}${t('copyLink')}</button>
 <a class="btn ghost full lnk" href="${IG}" target="_blank" rel="noopener">${ic(P.ig,18)}${t('igT')}</a>
 <button class="ghost" id="lg2">${ic(P.globe,18)}${t('langL')}: ${lang==='hi'?'हिन्दी → English':'English → हिन्दी'}</button><button class="ghost bad" id="out">${ic(P.out,18)}${t('out')}</button></div>`;
 document.getElementById('mc2').onclick=()=>go('cert');
 document.getElementById('cl2').onclick=async e=>{const b=e.currentTarget,old=b.innerHTML;try{await navigator.clipboard.writeText(link)}catch{}b.textContent=t('copied');setTimeout(()=>b.innerHTML=old,1800)};
 document.getElementById('lg2').onclick=()=>{lang=lang==='hi'?'en':'hi';localStorage.lang=lang;dash(ME)};
 document.getElementById('out').onclick=async()=>{await api('logout',{method:'POST'});history.replaceState(null,'',location.pathname);start()};
}
start();
