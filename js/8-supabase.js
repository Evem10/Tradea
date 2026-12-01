// Tradea · Supabase: cuentas, base de datos y fotos
// ===== Supabase: cuentas de usuario =====
const SB_URL='https://pamitfqqxvcannspenhb.supabase.co';
const SB_KEY='sb_publishable_Pq1HBBVN1xWMJtx42JT7lw_yZkFtqw_';
const sb=window.supabase?window.supabase.createClient(SB_URL,SB_KEY):null;
let ME=null,aMode='in';
const ERR={'Invalid login credentials':'Correo o contraseña incorrectos.','User already registered':'Ese correo ya tiene una cuenta. Entra con él.','Email not confirmed':'Todavía no confirmas tu correo. Revisa tu bandeja de entrada.'};
const trErr=m=>ERR[m]||(/least 6/.test(m)?'La contraseña debe tener al menos 6 caracteres.':/valid email|invalid format/i.test(m)?'Escribe un correo válido.':m);
function showAuth(msg=''){ME=null;document.body.classList.add('out');closeSheet();const a=$('#auth');a.hidden=false;a.innerHTML=`<form class="acard" id="aform" novalidate><div class="logo"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="7" width="15" height="21" rx="3" transform="rotate(-10 10 17)" fill="#1f5eff"/><rect x="14" y="4" width="15" height="21" rx="3" transform="rotate(10 21 14)" fill="#ff6a3d"/></svg>tradea</div><p class="sub" style="margin-bottom:18px">Compra, vende y cambia cartas en Panamá.</p>
<div class="chips"><button type="button" class="chip" data-act="amode" data-v="in" aria-pressed="${aMode==='in'}">Entrar</button><button type="button" class="chip" data-act="amode" data-v="up" aria-pressed="${aMode==='up'}">Crear cuenta</button></div>
${aMode==='up'?'<label for="an">Tu nombre</label><input class="in" id="an" autocomplete="name" placeholder="Como te verán los demás">':''}
<label for="ae">Correo</label><input class="in" id="ae" type="email" autocomplete="email" placeholder="tucorreo@ejemplo.com">
<label for="ap">Contraseña</label><input class="in" id="ap" type="password" autocomplete="${aMode==='up'?'new-password':'current-password'}" placeholder="Mínimo 6 caracteres">
<p class="aerr" id="aerr" role="alert">${esc(msg)}</p><button class="btn p w" type="submit" id="ago">${aMode==='up'?'Crear mi cuenta':'Entrar'}</button></form>`}
async function onLogin(user){let name=(user.user_metadata&&user.user_metadata.name)||'';try{const {data}=await sb.from('profiles').select('name').eq('id',user.id).maybeSingle();if(data&&data.name)name=data.name}catch(e){}
 ME={id:user.id,email:user.email,name:name||user.email.split('@')[0]};$('#auth').hidden=true;document.body.classList.remove('out');$('#meb').textContent=ini(ME.name);await loadData();await loadChats();startRealtime();render()}
async function authSubmit(){const e=$('#ae').value.trim(),p=$('#ap').value,n=aMode==='up'?$('#an').value.trim():'',err=$('#aerr'),b=$('#ago');
 if(aMode==='up'&&!n){err.textContent='Escribe tu nombre.';return}if(!e||!p){err.textContent='Escribe tu correo y contraseña.';return}
 b.disabled=true;err.textContent='';try{
 if(aMode==='up'){const {data,error}=await sb.auth.signUp({email:e,password:p,options:{data:{name:n}}});if(error)throw error;if(data.session)await onLogin(data.user);else{aMode='in';showAuth('Cuenta creada. Revisa tu correo para confirmarla y luego entra.')}}
 else{const {data,error}=await sb.auth.signInWithPassword({email:e,password:p});if(error)throw error;await onLogin(data.user)}
 }catch(x){err.textContent=trErr(x.message||String(x))}finally{if($('#ago'))$('#ago').disabled=false}}
async function boot(){if(!sb){showAuth('No se pudo conectar. Revisa tu internet y recarga la página.');return}const {data}=await sb.auth.getSession();if(data.session)await onLogin(data.session.user);else showAuth();sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT')showAuth()})}
async function saveName(){const n=$('#pn').value.trim();if(!n){toast('Escribe un nombre');return}const {error}=await sb.from('profiles').update({name:n}).eq('id',ME.id);if(error){toast('No se pudo guardar: '+error.message);return}ME.name=n;$('#meb').textContent=ini(n);toast('Nombre guardado');render()}
// ===== Base de datos: cartas, lista "La quiero" y fotos =====
const snap=id=>{const c=C(id);return {card_id:id,card_name:c.name,card_set:c.set||null,card_num:c.num||null,card_img:c.img||null}};
async function loadData(){
 const [r1,r2,r3]=await Promise.all([sb.from('items').select('*').order('created_at'),sb.from('wishlist').select('*'),sb.from('profiles').select('id,name')]);
 if(r1.error){toast('No se pudieron cargar las cartas: '+r1.error.message);return}
 USERS={me:{id:'me',name:ME.name,rating:5,n:0},demo:USERS.demo};
 (r3.data||[]).forEach(p=>{if(p.id!==ME.id)USERS[p.id]={id:p.id,name:p.name||'Usuario',rating:5,n:0}});
 const keep={};S.items.filter(x=>x.status==='reservada').forEach(x=>keep[x.id]=1);
 const remember=r=>{if(!CACHE[r.card_id])CACHE[r.card_id]={id:r.card_id,name:r.card_name,set:r.card_set||'',num:r.card_num||'',img:r.card_img,ref:r.card_ref??null,full:false}};
 r1.data.forEach(remember);(r2.data||[]).forEach(remember);saveCat();
 S.items=r1.data.map(r=>({id:r.id,card:r.card_id,owner:r.owner===ME.id?'me':r.owner,cond:r.cond,status:keep[r.id]?'reservada':r.status,price:r.price,photos:r.photos||[]}));
 S.wish={me:[]};(r2.data||[]).forEach(w=>{const k=w.user_id===ME.id?'me':w.user_id;(S.wish[k]=S.wish[k]||[]).push(w.card_id)});
}
async function upPhotos(list){const out=[];for(const p of list){if(!p.startsWith('data:')){out.push(p);continue}
 const blob=await (await fetch(p)).blob(),path=`${ME.id}/${Date.now()}-${Math.random().toString(36).slice(2,7)}.jpg`;
 const {error}=await sb.storage.from('fotos').upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;
 out.push(sb.storage.from('fotos').getPublicUrl(path).data.publicUrl)}return out}
async function saveItem(){const f=S.form,sale=f.status==='venta'||f.status==='ambos',pr=Number(f.price);
 if(sale&&!(pr>0)){toast('Ponle un precio');$('#fp').focus();return}
 const b=document.querySelector('[data-act=fsave]');if(b){b.disabled=true;b.textContent='Guardando…'}
 try{const photos=await upPhotos((f.photos||[]).filter(okSrc));const row={...snap(f.card),card_ref:C(f.card).ref??null,cond:f.cond,status:f.status,price:sale?pr:null,photos};
  const {error}=f.id?await sb.from('items').update(row).eq('id',f.id):await sb.from('items').insert(row);if(error)throw error;
  if(!f.id){const ws=Object.keys(S.wish).filter(u=>u!=='me'&&S.wish[u].includes(f.card));if(ws.length&&f.status!=='coleccion')notify(`${ws.map(u=>U(u).name).join(' y ')} quiere tu ${C(f.card).name}.`)}
  toast(f.id?'Guardado':sale?'Tu carta ya está a la venta':f.status==='cambio'?'Tu carta ya está para cambio':'Guardada en tus cartas');
  await loadData();S.mine='tengo';goTab('cartas')}
 catch(x){toast('No se pudo guardar: '+(x.message||x));if(b){b.disabled=false;b.textContent='Guardar'}}}
async function delItem(){const {error}=await sb.from('items').delete().eq('id',S.form.id);if(error){toast('No se pudo quitar: '+error.message);return}await loadData();closeSheet();toast('Carta quitada');render()}
async function toggleWish(id){const w=S.wish.me,on=w.includes(id);
 const {error}=on?await sb.from('wishlist').delete().eq('user_id',ME.id).eq('card_id',id):await sb.from('wishlist').insert(snap(id));
 if(error){toast('No se pudo guardar: '+error.message);return}
 if(on){w.splice(w.indexOf(id),1);toast('Quitada de las que quieres')}else{w.push(id);toast('Listo. Te avisamos cuando aparezca.')}render();refreshSheet()}
const goTab=t=>{S.tab=t;history.replaceState(null,'','#'+t);closeSheet();render();scrollTo(0,0);if(ME&&['inicio','cartas'].includes(t))loadData().then(()=>{if(S.tab===t&&!cur)render()})};
const openChat=(w,card)=>{if(w==='me')return;const h=chatFor(w,card);openSheet(sChat,h.id);markRead(h);render()};
