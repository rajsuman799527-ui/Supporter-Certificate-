const J=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json',...h}});
const enc=new TextEncoder();
const ALNUM='abcdefghjkmnpqrstuvwxyz23456789', SEC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const rand=(n,a)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>a[b%a.length]).join('');
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
async function hash(pw,saltB64){
  const salt=saltB64?Uint8Array.from(atob(saltB64),c=>c.charCodeAt(0)):crypto.getRandomValues(new Uint8Array(16));
  const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:100000,hash:'SHA-256'},key,256);
  return b64(salt)+'$'+b64(bits);
}
const verify=async(pw,st)=>(await hash(pw,st.split('$')[0]))===st;
const normSecret=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const normEmail=e=>String(e||'').trim().toLowerCase();
const okEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

async function getSess(req,env){
  const c=(req.headers.get('cookie')||'').match(/(?:^|; )s=([^;]+)/); if(!c) return null;
  return env.DB.prepare('SELECT * FROM sessions WHERE token=? AND expires>?').bind(c[1],Date.now()).first();
}
async function mkSess(env,role,certId,days){
  const t=rand(48,ALNUM+'ABCDEFGH');
  await env.DB.prepare('INSERT INTO sessions VALUES(?,?,?,?)').bind(t,role,certId,Date.now()+days*864e5).run();
  return {'set-cookie':`s=${t}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${days*86400}`};
}
const publicCert=c=>({id:c.id,name:c.name,amount:c.amount,currency:c.currency,tier:c.tier,lang:c.lang,message:c.message,created_at:c.created_at});

const MAXF=3*1024*1024, CH=258048;
const MSGQ='SELECT m.id,m.sender,m.body,m.image_key,m.created_at,f.name fname,f.type ftype,f.size fsize FROM messages m LEFT JOIN files f ON f.key=m.image_key WHERE m.cert_id=? ORDER BY m.id';
const tob64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
let rdy; const ready=DB=>rdy||(rdy=DB.batch([DB.prepare('CREATE TABLE IF NOT EXISTS files(key TEXT PRIMARY KEY,name TEXT,type TEXT,size INTEGER)'),DB.prepare('CREATE TABLE IF NOT EXISTS file_chunks(key TEXT,n INTEGER,data TEXT,PRIMARY KEY(key,n))')]).catch(e=>{rdy=null;throw e}));
async function getSettings(DB){
  let o={}; try{const {results}=await DB.prepare('SELECT key,value FROM settings').all(); o=Object.fromEntries(results.map(r=>[r.key,r.value]))}catch{}
  const n=(k,d)=>Number(o[k])>0?Number(o[k]):d;
  return {size:o.lb_size===undefined?10:Math.max(0,Math.min(100,parseInt(o.lb_size)||0)),amounts:o.lb_amounts!=='0',usd:n('rate_usd',85),eur:n('rate_eur',92),gbp:n('rate_gbp',108)};
}
export async function onRequest({request,env}){
  const url=new URL(request.url), p=url.pathname.replace(/^\/api\/?/,'').split('/').filter(Boolean), m=request.method;
  const body=async()=>{try{return await request.json()}catch{return {}}};
  const DB=env.DB, now=Date.now();
  try{
    await ready(DB);
    const s=await getSess(request,env);
    const isAdmin=s&&s.role==='admin';

    // ---------- public ----------
    if(p[0]==='cert'&&m==='GET'){
      const c=await DB.prepare('SELECT id,email,pass_hash FROM certificates WHERE id=?').bind(p[1]).first();
      if(!c) return J({exists:false});
      const pend=await DB.prepare("SELECT COUNT(*) n FROM reset_requests WHERE cert_id=? AND status='pending'").bind(p[1]).first();
      return J({exists:true,state:!c.email?'new':!c.pass_hash?'reset':'claimed',pending:pend.n>0});
    }
    if(p[0]==='claim'&&m==='POST'){
      const b=await body(), email=normEmail(b.email);
      const c=await DB.prepare('SELECT * FROM certificates WHERE id=?').bind(b.id).first();
      if(!c) return J({error:'Certificate not found'},404);
      if(!okEmail(email)) return J({error:'Valid email daalein'},400);
      if(String(b.password||'').length<6) return J({error:'Password kam se kam 6 characters ka rakhein'},400);
      if(normSecret(b.secret)!==c.secret) return J({error:'Secret code galat hai'},403);
      if(c.email&&c.email!==email) return J({error:'Ye certificate pehle se kisi aur email se registered hai'},409);
      if(c.email&&c.pass_hash) return J({error:'Already registered. Login karein.'},409);
      await DB.prepare('UPDATE certificates SET email=?,pass_hash=?,claimed_at=COALESCE(claimed_at,?) WHERE id=?').bind(email,await hash(b.password),now,c.id).run();
      await DB.prepare("UPDATE reset_requests SET status='done' WHERE cert_id=? AND status='approved'").bind(c.id).run();
      return J({ok:true},200,await mkSess(env,'cert',c.id,30));
    }
    if(p[0]==='login'&&m==='POST'){
      const b=await body();
      const c=await DB.prepare('SELECT * FROM certificates WHERE id=?').bind(b.id).first();
      if(!c||!c.pass_hash||c.email!==normEmail(b.email)||!(await verify(String(b.password||''),c.pass_hash)))
        return J({error:'Email ya password galat hai'},401);
      return J({ok:true},200,await mkSess(env,'cert',c.id,30));
    }
    if(p[0]==='logout'&&m==='POST'){
      if(s) await DB.prepare('DELETE FROM sessions WHERE token=?').bind(s.token).run();
      return J({ok:true},200,{'set-cookie':'s=; HttpOnly; Secure; Path=/; Max-Age=0'});
    }
    if(p[0]==='reset-request'&&m==='POST'){
      const b=await body();
      const c=await DB.prepare('SELECT * FROM certificates WHERE id=?').bind(b.id).first();
      if(c&&c.pass_hash&&c.email===normEmail(b.email)){
        const e=await DB.prepare("SELECT id FROM reset_requests WHERE cert_id=? AND status='pending'").bind(c.id).first();
        if(!e) await DB.prepare('INSERT INTO reset_requests(cert_id,created_at) VALUES(?,?)').bind(c.id,now).run();
      }
      return J({ok:true});
    }
    if(p[0]==='me'&&m==='GET'){
      if(!s) return J({error:'Login required'},401);
      if(isAdmin) return J({role:'admin'});
      const c=await DB.prepare('SELECT * FROM certificates WHERE id=?').bind(s.cert_id).first();
      if(!c) return J({error:'Login required'},401);
      const {results}=await DB.prepare(MSGQ).bind(c.id).all();
      return J({role:'cert',cert:publicCert(c),messages:results});
    }
    if(p[0]==='leaderboard'&&m==='GET'){
      if(!s) return J({error:'Login required'},401);
      const st=await getSettings(DB); if(st.size<=0) return J({enabled:false});
      const rate={'₹':1,'$':st.usd,'€':st.eur,'£':st.gbp};
      const {results}=await DB.prepare('SELECT id,name,amount,currency,tier,created_at FROM certificates').all();
      const rows=results.map(r=>({...r,v:r.amount*(rate[r.currency]||1)})).sort((a,b)=>b.v-a.v||a.created_at-b.created_at);
      rows.forEach((r,i)=>r.rank=i+1);
      const mk=r=>({rank:r.rank,name:r.name,tier:r.tier,me:r.id===s.cert_id,...(st.amounts?{amount:r.amount,currency:r.currency}:{})});
      const mine=rows.find(r=>r.id===s.cert_id);
      return J({enabled:true,total:rows.length,top:rows.slice(0,st.size).map(mk),mine:mine&&mine.rank>st.size?mk(mine):null});
    }
    if(p[0]==='messages'&&m==='POST'){
      if(!s) return J({error:'Login required'},401);
      const f=await request.formData();
      const certId=isAdmin?String(f.get('cert_id')||''):s.cert_id;
      const text=String(f.get('body')||'').trim().slice(0,3000), img=f.get('file')||f.get('image');
      if(!text&&!(img&&img.size)) return J({error:'Message ya photo daalein'},400);
      let key=null;
      if(img&&img.size){
        if(img.size>MAXF) return J({error:'File 3MB se chhoti honi chahiye'},400);
        key=crypto.randomUUID(); const u8=new Uint8Array(await img.arrayBuffer()), st=[];
        for(let i=0,n=0;i<u8.length;i+=CH,n++) st.push(DB.prepare('INSERT INTO file_chunks VALUES(?,?,?)').bind(key,n,tob64(u8.subarray(i,i+CH))));
        st.push(DB.prepare('INSERT INTO files VALUES(?,?,?,?)').bind(key,String(img.name||'file').slice(0,120),img.type||'application/octet-stream',u8.length));
        await DB.batch(st);
      }
      await DB.prepare('INSERT INTO messages(cert_id,sender,body,image_key,admin_seen,created_at) VALUES(?,?,?,?,?,?)')
        .bind(certId,isAdmin?'admin':'user',text,key,isAdmin?1:0,now).run();
      return J({ok:true});
    }
    if(p[0]==='img'&&m==='GET'){
      if(!s) return new Response('Forbidden',{status:403});
      const row=await DB.prepare('SELECT m.cert_id,f.name,f.type,f.size FROM messages m JOIN files f ON f.key=m.image_key WHERE m.image_key=?').bind(p[1]).first();
      if(!row||(!isAdmin&&row.cert_id!==s.cert_id)) return new Response('Not found',{status:404});
      const {results}=await DB.prepare('SELECT n,data FROM file_chunks WHERE key=? ORDER BY n').bind(p[1]).all();
      const out=new Uint8Array(row.size); for(const r of results){const b=atob(r.data),o=r.n*CH;for(let i=0;i<b.length;i++)out[o+i]=b.charCodeAt(i)}
      const inl=!url.searchParams.has('dl')&&/^image\/(jpeg|png|webp|gif)$/.test(row.type);
      return new Response(out,{headers:{'content-type':inl?row.type:'application/octet-stream','content-disposition':(inl?'inline':'attachment')+"; filename*=UTF-8''"+encodeURIComponent(row.name),'x-content-type-options':'nosniff','cache-control':'private, max-age=3600'}});
    }

    // ---------- admin ----------
    if(p[0]==='admin'){
      if(p[1]==='login'&&m==='POST'){
        const b=await body();
        if(normEmail(b.email)===normEmail(env.ADMIN_EMAIL)&&env.ADMIN_PASSWORD&&b.password===env.ADMIN_PASSWORD)
          return J({ok:true},200,await mkSess(env,'admin',null,7));
        return J({error:'Admin email ya password galat hai'},401);
      }
      if(!isAdmin) return J({error:'Admin login required'},401);
      if(p[1]==='settings'&&m==='GET') return J(await getSettings(DB));
      if(p[1]==='settings'&&m==='POST'){
        const b=await body(), put=(k,v)=>DB.prepare('INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)').bind(k,String(v));
        await DB.batch([put('lb_size',Math.max(0,Math.min(100,parseInt(b.size)||0))),put('lb_amounts',b.amounts?'1':'0'),
          put('rate_usd',Number(b.usd)>0?Number(b.usd):85),put('rate_eur',Number(b.eur)>0?Number(b.eur):92),put('rate_gbp',Number(b.gbp)>0?Number(b.gbp):108)]);
        return J({ok:true});
      }
      if(p[1]==='certs'&&m==='GET'&&!p[2]){
        const {results}=await DB.prepare(`SELECT c.id,c.secret,c.name,c.amount,c.currency,c.tier,c.lang,c.message,c.email,c.created_at,c.claimed_at,
          (SELECT COUNT(*) FROM messages m WHERE m.cert_id=c.id AND m.sender='user' AND m.admin_seen=0) unread
          FROM certificates c ORDER BY c.created_at DESC`).all();
        return J({certs:results});
      }
      if(p[1]==='certs'&&m==='POST'){
        const b=await body(), name=String(b.name||'').trim().slice(0,80), amount=Number(b.amount);
        if(!name||!(amount>=0)) return J({error:'Naam aur amount sahi daalein'},400);
        const tier=['top1','top2','top3','normal'].includes(b.tier)?b.tier:'normal';
        const lang=b.lang==='hi'?'hi':'en', cur=['₹','$','€','£'].includes(b.currency)?b.currency:'₹';
        const id=rand(10,ALNUM), sec=rand(8,SEC);
        await DB.prepare('INSERT INTO certificates(id,secret,name,amount,currency,tier,lang,message,created_at) VALUES(?,?,?,?,?,?,?,?,?)')
          .bind(id,sec,name,amount,cur,tier,lang,String(b.message||'').slice(0,200),now).run();
        return J({ok:true,id});
      }
      if(p[1]==='certs'&&m==='DELETE'){
        const K='(SELECT image_key FROM messages WHERE cert_id=? AND image_key IS NOT NULL)';
        await DB.batch([DB.prepare('DELETE FROM file_chunks WHERE key IN '+K).bind(p[2]),DB.prepare('DELETE FROM files WHERE key IN '+K).bind(p[2]),DB.prepare('DELETE FROM messages WHERE cert_id=?').bind(p[2]),DB.prepare('DELETE FROM reset_requests WHERE cert_id=?').bind(p[2]),
          DB.prepare('DELETE FROM sessions WHERE cert_id=?').bind(p[2]),DB.prepare('DELETE FROM certificates WHERE id=?').bind(p[2])]);
        return J({ok:true});
      }
      if(p[1]==='chat'&&m==='GET'){
        await DB.prepare("UPDATE messages SET admin_seen=1 WHERE cert_id=? AND sender='user'").bind(p[2]).run();
        const {results}=await DB.prepare(MSGQ).bind(p[2]).all();
        return J({messages:results});
      }
      if(p[1]==='resets'&&m==='GET'){
        const {results}=await DB.prepare(`SELECT r.id,r.cert_id,r.created_at,c.name,c.email FROM reset_requests r JOIN certificates c ON c.id=r.cert_id
          WHERE r.status='pending' ORDER BY r.created_at DESC`).all();
        return J({resets:results});
      }
      if(p[1]==='resets'&&m==='POST'){
        const b=await body(), r=await DB.prepare('SELECT * FROM reset_requests WHERE id=?').bind(p[2]).first();
        if(!r) return J({error:'Not found'},404);
        if(b.action==='approve'){
          await DB.batch([DB.prepare('UPDATE certificates SET pass_hash=NULL WHERE id=?').bind(r.cert_id),
            DB.prepare("DELETE FROM sessions WHERE cert_id=?").bind(r.cert_id),
            DB.prepare("UPDATE reset_requests SET status='approved' WHERE id=?").bind(r.id)]);
        } else await DB.prepare("UPDATE reset_requests SET status='rejected' WHERE id=?").bind(r.id).run();
        return J({ok:true});
      }
    }
    return J({error:'Not found'},404);
  }catch(e){ return J({error:'Server error: '+e.message},500); }
}
