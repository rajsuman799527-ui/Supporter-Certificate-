const app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,opt={}){
 const fd=opt.body instanceof FormData, o={credentials:'same-origin',method:opt.method};
 if(opt.body){o.body=fd?opt.body:JSON.stringify(opt.body); if(!fd)o.headers={'content-type':'application/json'}}
 const r=await fetch('/api/'+path,o), d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||'Error'); return d;}
const TR={
 hi:{claimT:'अपना सर्टिफिकेट एक्टिवेट करें',claimD:'पहली बार स्कैन किया है। अपना email, सर्टिफिकेट का Secret Code और नया password डालें।',email:'Email',secret:'Secret Code (सर्टिफिकेट पर छपा है)',pw:'नया Password (कम से कम 6 अक्षर)',activate:'सर्टिफिकेट एक्टिवेट करें',
  warnT:'⚠️ ये password याद रखें!',warnD:'भूल जाने पर आपको एडमिन से रीसेट की मंज़ूरी लेनी पड़ेगी। इसे कहीं लिखकर रख लें।',cont:'आगे बढ़ें',
  loginT:'लॉगिन करें',loginD:'ये सर्टिफिकेट एक email से जुड़ चुका है। उसी email और password से खोलें।',login:'लॉगिन',forgot:'Password भूल गए?',resetSent:'रीसेट रिक्वेस्ट एडमिन को भेज दी गई है। मंज़ूरी मिलने पर यहीं नया password सेट कर पाएंगे।',sendReset:'रीसेट रिक्वेस्ट भेजें',
  resetT:'नया password सेट करें',resetD:'एडमिन ने रीसेट मंज़ूर कर दिया है। वही email और Secret Code डालकर नया password बनाएं।',pend:'आपकी रीसेट रिक्वेस्ट एडमिन के पास पेंडिंग है।',
  nf:'ये सर्टिफिकेट नहीं मिला।',home:'अपने सर्टिफिकेट पर छपा QR कोड स्कैन करें।',hello:'नमस्ते',dl:'सर्टिफिकेट डाउनलोड करें',help:'मदद / मैसेज',helpD:'कोई समस्या हो या कुछ कहना हो तो यहाँ लिखें, फोटो भी भेज सकते हैं। एडमिन यहीं जवाब देंगे।',ph:'अपना मैसेज लिखें…',send:'भेजें',out:'लॉगआउट',empty:'अभी कोई मैसेज नहीं।',lbT:'सपोर्टर लीडरबोर्ड',lbD:'कुल {n} सपोर्टर्स में से टॉप सपोर्टर्स',you:'आप'},
 en:{claimT:'Activate your certificate',claimD:'First scan! Enter your email, the Secret Code printed on your certificate and a new password.',email:'Email',secret:'Secret Code (printed on the certificate)',pw:'New password (min 6 characters)',activate:'Activate certificate',
  warnT:'⚠️ Remember this password!',warnD:'If you forget it, the admin has to approve a reset. Write it down somewhere safe.',cont:'Continue',
  loginT:'Log in',loginD:'This certificate is linked to one email. Use that email and password.',login:'Log in',forgot:'Forgot password?',resetSent:'Reset request sent to the admin. Once approved, you can set a new password right here.',sendReset:'Send reset request',
  resetT:'Set a new password',resetD:'The admin approved your reset. Enter the same email and Secret Code, then choose a new password.',pend:'Your reset request is pending admin approval.',
  nf:'Certificate not found.',home:'Scan the QR code printed on your certificate.',hello:'Hello',dl:'Download certificate',help:'Help & messages',helpD:'Need help or want to say something? Write here and attach photos. The admin will reply in this thread.',ph:'Write your message…',send:'Send',out:'Log out',empty:'No messages yet.',lbT:'Supporter leaderboard',lbD:'Top supporters out of {n}',you:'You'}};
let lang=localStorage.lang||'hi', certId=(location.pathname.match(/^\/c\/([a-z0-9]+)/)||[])[1], poll;
const t=k=>TR[lang][k];
function shell(h){clearInterval(poll);app.innerHTML=`<div class="top"><span class="brand">Global Teen Builders</span><button class="ghost sm" id="lg">${lang==='hi'?'English':'हिन्दी'}</button></div>${h}`;
 document.getElementById('lg').onclick=()=>{lang=lang==='hi'?'en':'hi';localStorage.lang=lang;start()}}
function err(msg){const e=document.getElementById('err');if(e)e.textContent=msg}
function form(id,fn){document.getElementById(id).onsubmit=async e=>{e.preventDefault();err('');const b=e.submitter;b&&(b.disabled=true);try{await fn(Object.fromEntries(new FormData(e.target)))}catch(x){err(x.message);b&&(b.disabled=false)}}}

async function start(){
 if(!certId) return shell(`<div class="card"><h1>Global Teen Builders</h1><p>${t('home')}</p></div>`);
 try{const me=await api('me'); if(me.role==='cert'&&me.cert.id===certId) return dash(me)}catch{}
 const c=await api('cert/'+certId); if(!c.exists) return shell(`<div class="card"><p>${t('nf')}</p></div>`);
 if(c.state==='new') return claimView(false);
 if(c.state==='reset') return claimView(true);
 loginView(c.pending);
}
function claimView(reset){
 shell(`<div class="card"><h1>${reset?t('resetT'):t('claimT')}</h1><p class="mut">${reset?t('resetD'):t('claimD')}</p>
 <form id="f"><label>${t('email')}</label><input name="email" type="email" required autocomplete="email">
 <label>${t('secret')}</label><input name="secret" required autocapitalize="characters" placeholder="XXXX-XXXX">
 <label>${t('pw')}</label><input name="password" type="text" minlength="6" required autocomplete="new-password">
 <button>${t('activate')}</button><div class="err" id="err"></div></form></div>`);
 form('f',async d=>{await api('claim',{method:'POST',body:{...d,id:certId}});
  shell(`<div class="card"><div class="warn"><h2>${t('warnT')}</h2><p>${t('warnD')}</p><div class="pw">${esc(d.password)}</div></div><button id="go">${t('cont')}</button></div>`);
  document.getElementById('go').onclick=start;});
}
function loginView(pending){
 shell(`<div class="card"><h1>${t('loginT')}</h1><p class="mut">${t('loginD')}</p>
 <form id="f"><label>${t('email')}</label><input name="email" type="email" required autocomplete="email">
 <label>Password</label><input name="password" type="password" required autocomplete="current-password">
 <button>${t('login')}</button><div class="err" id="err"></div></form>
 <p class="mut" style="margin-top:16px">${pending?t('pend'):`<a href="#" id="fg">${t('forgot')}</a>`}</p><div id="rs"></div></div>`);
 form('f',async d=>{await api('login',{method:'POST',body:{...d,id:certId}});start()});
 const fg=document.getElementById('fg'); if(fg) fg.onclick=e=>{e.preventDefault();
  document.getElementById('rs').innerHTML=`<form id="r"><label>${t('email')}</label><input name="email" type="email" required><button class="ghost">${t('sendReset')}</button></form>`;
  document.getElementById('r').onsubmit=async ev=>{ev.preventDefault();await api('reset-request',{method:'POST',body:{id:certId,email:new FormData(ev.target).get('email')}});
   document.getElementById('rs').innerHTML=`<p class="ok">${t('resetSent')}</p>`}};
}
function bubbles(msgs,mine){
 return msgs.length?msgs.map(m=>`<div class="b ${m.sender===mine?'me':'them'}">${esc(m.body)}${m.image_key?`<a href="/api/img/${m.image_key}" target="_blank"><img loading="lazy" src="/api/img/${m.image_key}" alt=""></a>`:''}<small>${new Date(m.created_at).toLocaleString()}</small></div>`).join(''):`<p class="mut">${t('empty')}</p>`}
async function loadLb(){
 try{const d=await api('leaderboard'), el=document.getElementById('lb'); if(!el) return; if(!d.enabled){el.hidden=true;return}
  const row=r=>`<li class="${r.me?'me':''}"><span class="rk">${r.rank<=3?['🥇','🥈','🥉'][r.rank-1]:'#'+r.rank}</span><span class="nm">${esc(r.name)}${r.me?` <small>(${t('you')})</small>`:''}</span>${r.amount!==undefined?`<span class="am">${esc(r.currency)} ${Number(r.amount).toLocaleString('en-IN')}</span>`:''}</li>`;
  el.hidden=false; el.innerHTML=`<h2>🏆 ${t('lbT')}</h2><p class="mut">${t('lbD').replace('{n}',d.total)}</p><ol class="lb">${d.top.map(row).join('')}${d.mine?`<li class="gap">⋯</li>${row(d.mine)}`:''}</ol>`}catch{}}
async function dash(me){
 const c=me.cert; shell(`<div class="card"><h2>${t('hello')}, ${esc(c.name)} 💛</h2><canvas id="cv"></canvas><button id="dl">${t('dl')}</button></div>
 <div class="card" id="lb" hidden></div>
 <div class="card"><h2>${t('help')}</h2><p class="mut">${t('helpD')}</p><div class="chat" id="chat"></div>
 <form id="f"><label></label><textarea name="body" rows="3" placeholder="${t('ph')}"></textarea><input type="file" name="image" accept="image/*" style="margin-top:8px">
 <button>${t('send')}</button><div class="err" id="err"></div></form></div><button class="ghost" id="out">${t('out')}</button>`);
 const cv=document.getElementById('cv'); drawCertificate(cv,{...c,url:location.origin+'/c/'+c.id});
 document.getElementById('dl').onclick=()=>downloadCanvas(cv,'certificate-'+c.name.replace(/\s+/g,'-')+'.png');
 const chat=document.getElementById('chat'); let last=-1;
 const paint=m=>{if(m.length===last)return;last=m.length;chat.innerHTML=bubbles(m,'user');chat.scrollTop=chat.scrollHeight}; paint(me.messages); loadLb();
 poll=setInterval(async()=>{try{paint((await api('me')).messages);loadLb()}catch{}},10000);
 form('f',async()=>{const fd=new FormData(document.getElementById('f')); await api('messages',{method:'POST',body:fd});
  document.getElementById('f').reset(); paint((await api('me')).messages); document.querySelector('#f button').disabled=false});
 document.getElementById('out').onclick=async()=>{await api('logout',{method:'POST'});start()};
}
start();
