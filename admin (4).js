const app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,opt={}){
 const fd=opt.body instanceof FormData, o={credentials:'same-origin',method:opt.method};
 if(opt.body){o.body=fd?opt.body:JSON.stringify(opt.body); if(!fd)o.headers={'content-type':'application/json'}}
 const r=await fetch('/api/'+path,o), d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||'Error'); return d;}
const TIERS={top1:'🥇 Top 1 (Gold)',top2:'🥈 Top 2 (Silver)',top3:'🥉 Top 3 (Bronze)',normal:'Normal supporter'};
let tab='create', certs=[], poll;
const q=s=>document.querySelector(s);

async function boot(){try{await api('admin/certs');}catch{return loginView()} main()}
function loginView(){
 app.innerHTML=`<div class="card" style="max-width:420px;margin:60px auto"><h1>Admin login</h1><form id="f"><label>Email</label><input name="email" type="email" value="globalteenbuilders.offical@gmail.com" required>
 <label>Password</label><input name="password" type="password" required><button>Login</button><div class="err" id="err"></div></form></div>`;
 q('#f').onsubmit=async e=>{e.preventDefault();try{await api('admin/login',{method:'POST',body:Object.fromEntries(new FormData(e.target))});boot()}catch(x){q('#err').textContent=x.message}};
}
async function main(){
 clearInterval(poll);
 const [c,r]=await Promise.all([api('admin/certs'),api('admin/resets')]); certs=c.certs;
 const unread=certs.reduce((a,x)=>a+x.unread,0);
 app.innerHTML=`<div class="top"><span class="brand">Admin · Global Teen Builders</span><button class="ghost sm" id="out">Logout</button></div>
 <div class="tabs"><button class="ghost ${tab==='create'?'on':''}" data-t="create">+ New certificate</button>
 <button class="ghost ${tab==='list'?'on':''}" data-t="list">Certificates (${certs.length})${unread?` <span class="pill dot">${unread} new</span>`:''}</button>
 <button class="ghost ${tab==='settings'?'on':''}" data-t="settings">Leaderboard settings</button>
 <button class="ghost ${tab==='resets'?'on':''}" data-t="resets">Reset requests${r.resets.length?` <span class="pill dot">${r.resets.length}</span>`:''}</button></div><div id="view"></div>`;
 document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;main()});
 q('#out').onclick=async()=>{await api('logout',{method:'POST'});boot()};
 ({create:createView,list:listView,settings:settingsView,resets:()=>resetsView(r.resets)})[tab]();
}
function createView(){
 q('#view').innerHTML=`<div class="row" style="align-items:flex-start"><div class="card"><h2>Supporter details</h2><form id="f">
 <label>Supporter name (Hindi ya English)</label><input name="name" required maxlength="80">
 <div class="row"><div><label>Amount</label><input name="amount" type="number" min="0" step="any" required></div><div><label>Currency</label><select name="currency"><option>₹</option><option>$</option><option>€</option><option>£</option></select></div></div>
 <label>Certificate type</label><select name="tier">${Object.entries(TIERS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
 <label>Certificate language</label><select name="lang"><option value="en">English</option><option value="hi">हिन्दी</option></select>
 <label>Thank-you message (edit kar sakte ho)</label><textarea name="message" rows="4" maxlength="150"></textarea>
 <button>Generate certificate</button><div class="err" id="err"></div></form></div>
 <div class="card"><h2>Preview</h2><canvas id="cv"></canvas><div id="after"></div></div></div>`;
 const f=q('#f'); f.message.value=DEFAULT_MSG.en; let auto=true;
 f.message.oninput=()=>auto=false;
 const live=()=>drawCertificate(q('#cv'),{name:f.name.value||'Supporter Name',amount:f.amount.value||0,currency:f.currency.value,tier:f.tier.value,lang:f.lang.value,message:f.message.value,id:'preview',secret:'ABCD1234',url:location.origin+'/c/preview',created_at:Date.now()});
 f.lang.onchange=()=>{if(auto)f.message.value=DEFAULT_MSG[f.lang.value];live()};
 f.oninput=live; f.onchange=live; live();
 f.onsubmit=async e=>{e.preventDefault();try{const d=Object.fromEntries(new FormData(f)); const r=await api('admin/certs',{method:'POST',body:d});
  const {certs:cs}=await api('admin/certs'); certs=cs; const c=cs.find(x=>x.id===r.id);
  await drawCertificate(q('#cv'),certData(c)); q('#after').innerHTML=`<p class="ok">✅ Certificate ban gaya! Download karke print/share karein.</p><button id="dl">Download PNG</button>`;
  q('#dl').onclick=()=>downloadCanvas(q('#cv'),'certificate-'+c.name.replace(/\s+/g,'-')+'.png'); f.reset(); f.message.value=DEFAULT_MSG.en;
 }catch(x){q('#err').textContent=x.message}};
}
const certData=c=>({...c,url:location.origin+'/c/'+c.id});
function listView(){
 q('#view').innerHTML=`<div class="card" style="overflow:auto"><table><tr><th>Name</th><th>Amount</th><th>Type</th><th>Status</th><th>Secret</th><th></th></tr>
 ${certs.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.currency)} ${Number(c.amount).toLocaleString('en-IN')}</td><td>${TIERS[c.tier]}</td>
 <td>${c.email?`<span class="pill">${esc(c.email)}</span>`:'<span class="pill">Not claimed</span>'}${c.unread?` <span class="pill dot">${c.unread} new</span>`:''}</td>
 <td><code>${esc(c.secret)}</code></td><td><div class="acts"><button class="sm" data-v="${c.id}">Certificate</button><button class="sm ghost" data-c="${c.id}">Chat</button><button class="sm bad" data-d="${c.id}">Delete</button></div></td></tr>`).join('')||'<tr><td>Abhi koi certificate nahi.</td></tr>'}
 </table></div><div id="panel"></div>`;
 document.querySelectorAll('[data-v]').forEach(b=>b.onclick=async()=>{const c=certs.find(x=>x.id===b.dataset.v);
  q('#panel').innerHTML=`<div class="card"><canvas id="cv"></canvas><button id="dl">Download PNG</button> <button class="ghost" id="cp">Copy link</button></div>`;
  await drawCertificate(q('#cv'),certData(c)); q('#dl').onclick=()=>downloadCanvas(q('#cv'),'certificate-'+c.name.replace(/\s+/g,'-')+'.png');
  q('#cp').onclick=()=>navigator.clipboard.writeText(location.origin+'/c/'+c.id); q('#panel').scrollIntoView({behavior:'smooth'})});
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{if(confirm('Ye certificate aur uske saare messages delete ho jayenge. Pakka?')){await api('admin/certs/'+b.dataset.d,{method:'DELETE'});main()}});
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>chatView(b.dataset.c));
}
const fsz=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
function fileBlock(m){const u='/api/img/'+m.image_key,img=!m.fname||/^image\/(jpeg|png|webp|gif)$/.test(m.ftype);
 return (img?`<a href="${u}" target="_blank"><img loading="lazy" src="${u}" alt=""></a>`:'')+`<a class="fcard" href="${u}?dl=1" download="${esc(m.fname||'photo')}"><span><b>${esc(m.fname||'Photo')}</b><i>${m.fsize?fsz(m.fsize):''}</i></span><em>Download</em></a>`}
async function chatView(id){
 const c=certs.find(x=>x.id===id);
 q('#panel').innerHTML=`<div class="card"><h2>Chat · ${esc(c.name)} <span class="mut">${esc(c.email||'')}</span></h2><div class="chat" id="chat"></div>
 <form id="f"><textarea name="body" rows="2" placeholder="Reply likhein…"></textarea><input type="hidden" name="cert_id" value="${id}"><label>File (optional, max 3MB)</label><input type="file" name="file"><button>Send reply</button><div class="err" id="err"></div></form></div>`;
 q('#panel').scrollIntoView({behavior:'smooth'});
 const load=async()=>{const {messages:m}=await api('admin/chat/'+id); const el=q('#chat'); if(!el)return;
  el.innerHTML=m.length?m.map(x=>`<div class="b ${x.sender==='admin'?'me':'them'}">${esc(x.body)}${x.image_key?fileBlock(x):''}<small>${new Date(x.created_at).toLocaleString()}</small></div>`).join(''):'<p class="mut">No messages yet.</p>'; el.scrollTop=el.scrollHeight};
 await load(); clearInterval(poll); poll=setInterval(load,10000);
 q('#f').onsubmit=async e=>{e.preventDefault();try{await api('messages',{method:'POST',body:new FormData(e.target)});e.target.reset();q('#f input[name=cert_id]').value=id;load()}catch(x){q('#err').textContent=x.message}};
}
async function settingsView(){
 const st=await api('admin/settings');
 q('#view').innerHTML=`<div class="card" style="max-width:560px"><h2>🏆 Leaderboard</h2><p class="mut">Supporter jab sign up/login karta hai to usse ye leaderboard dikhta hai. Ranking amount se hoti hai (dusri currency ko neeche ke rate se ₹ mein badal kar).</p>
 <form id="f"><label>Kitne log dikhane hain?</label><select name="size">${[[0,'Leaderboard band (kisi ko nahi dikhega)'],[3,'Top 3'],[5,'Top 5'],[10,'Top 10'],[20,'Top 20'],[50,'Top 50'],[100,'Top 100']].map(([v,l])=>`<option value="${v}" ${st.size===v?'selected':''}>${l}</option>`).join('')}</select>
 <label style="display:flex;gap:8px;align-items:center;margin-top:14px"><input type="checkbox" name="amounts" style="width:auto" ${st.amounts?'checked':''}> Amount bhi dikhao (band karne par sirf naam aur rank dikhenge)</label>
 <div class="row"><div><label>1 $ = ₹</label><input name="usd" type="number" step="any" value="${st.usd}"></div><div><label>1 € = ₹</label><input name="eur" type="number" step="any" value="${st.eur}"></div><div><label>1 £ = ₹</label><input name="gbp" type="number" step="any" value="${st.gbp}"></div></div>
 <button>Save</button> <span id="ok" class="ok"></span><div class="err" id="err"></div></form></div>`;
 q('#f').onsubmit=async e=>{e.preventDefault();const f=e.target;try{await api('admin/settings',{method:'POST',body:{size:f.size.value,amounts:f.amounts.checked,usd:f.usd.value,eur:f.eur.value,gbp:f.gbp.value}});q('#ok').textContent='✅ Saved'}catch(x){q('#err').textContent=x.message}};
}
function resetsView(rs){
 q('#view').innerHTML=`<div class="card"><h2>Password reset requests</h2>${rs.map(r=>`<div class="row" style="align-items:center;border-bottom:1px solid var(--line);padding:10px 0"><div><b>${esc(r.name)}</b><br><span class="mut">${esc(r.email)} · ${new Date(r.created_at).toLocaleString()}</span></div>
 <div class="acts"><button class="sm" data-a="approve" data-r="${r.id}">Approve</button><button class="sm bad" data-a="reject" data-r="${r.id}">Reject</button></div></div>`).join('')||'<p class="mut">Koi pending request nahi.</p>'}</div>`;
 document.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{await api('admin/resets/'+b.dataset.r,{method:'POST',body:{action:b.dataset.a}});main()});
}
boot();
