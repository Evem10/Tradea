// Tradea · Chat privado en tiempo real entre usuarios (Supabase)
// Cada conversación es entre dos personas y sobre una carta.
// Un chat nuevo solo se guarda en la base de datos cuando se envía el primer mensaje.
function sChat(id){
 const h=S.chats.find(x=>x.id===id),u=U(h.w),c=C(h.card),it=offersOf(h.card).find(x=>x.owner===h.w),typed=S.typed[id]||'';
 const qr=['¿Sigue disponible?','¿Me mandas foto del reverso?','¿Aceptas cambio?','¿Me la dejas en menos?','¿Dónde nos vemos?'];
 return `<div class="chat"><div class="sh-h" style="margin-bottom:10px"><div class="row" style="flex-wrap:nowrap"><span class="avs">${ini(u.name)}</span><span><b>${esc(u.name)}</b><span class="meta" style="display:block">★ ${u.rating.toFixed(1)} · ${u.n} ventas</span></span></div>${xbtn}</div>
<button class="ctx" data-act="card" data-id="${esc(c.id)}" style="border:0;cursor:pointer;text-align:left;width:100%">${it?pic(it,'sm'):art(c,'sm')}<span><b>${esc(c.name)}</b><span class="meta" style="display:block">${it?`${it.cond} · ${forSale(it)?money(it.price):'para cambio'}`:esc(c.set)}</span></span></button>
<div class="msgs" id="msgs">${h.msgs.length?'':'<p class="msg sys">Escribe tu pregunta sobre la carta. Solo tú y '+esc(u.name)+' ven esta conversación.</p>'}${h.msgs.map(m=>`<div class="msg ${m.f==='me'?'me':m.f==='sys'?'sys':'them'}">${esc(m.t)}</div>`).join('')}</div>
<div class="qr">${qr.map(t=>`<button data-act="qr" data-id="${esc(id)}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
<form class="send" data-chat="${esc(id)}"><input class="in" id="msg" placeholder="Escribe un mensaje" autocomplete="off" maxlength="1000" value="${esc(typed)}" aria-label="Mensaje"><button class="btn p" type="submit" aria-label="Enviar">${ic('send')}</button></form>
<p class="warn">${ic('shield')}<span>Paga siempre dentro de la app. Si te piden pagar por fuera, tu dinero no está protegido.</span></p></div>`;
}
// Busca la conversación con esa persona sobre esa carta; si no existe, crea una temporal (todavía sin guardar)
function chatFor(w,card){let h=S.chats.find(x=>x.w===w&&x.card===card);if(!h){h={id:'nuevo-'+uid(''),w,card,un:0,msgs:[],nuevo:true};S.chats.unshift(h)}return h}
const toLocal=uidReal=>uidReal===ME.id?'me':uidReal;
// Trae tus conversaciones y sus mensajes
async function loadChats(){
 const {data:cs,error}=await sb.from('chats').select('*').order('last_at',{ascending:false});
 if(error){console.warn('chats',error.message);return}
 const ids=cs.map(c=>c.id),msgs={};
 if(ids.length){const {data:ms}=await sb.from('messages').select('*').in('chat_id',ids).order('created_at').limit(2000);(ms||[]).forEach(m=>(msgs[m.chat_id]=msgs[m.chat_id]||[]).push(m))}
 const nuevos=S.chats.filter(h=>h.nuevo);
 S.chats=nuevos.concat(cs.map(c=>{const other=c.a===ME.id?c.b:c.a,ms=msgs[c.id]||[];
  if(!CACHE[c.card_id])CACHE[c.card_id]={id:c.card_id,name:c.card_name||c.card_id,set:'',num:'',img:c.card_img,ref:null,full:false};
  return {id:c.id,w:other,card:c.card_id,un:ms.filter(m=>m.sender!==ME.id&&!m.read_at).length,msgs:ms.map(m=>({f:m.sender===ME.id?'me':'them',t:m.body}))}}));
}
// Guarda la conversación en la base de datos (si era nueva) y devuelve su id real
async function ensureChat(h){
 if(!h.nuevo)return h.id;
 const c=C(h.card),row={a:ME.id,b:h.w,card_id:h.card,card_name:c.name,card_img:c.img||null};
 let {data,error}=await sb.from('chats').insert(row).select().single();
 if(error){const r=await sb.from('chats').select('*').eq('card_id',h.card).or(`and(a.eq.${ME.id},b.eq.${h.w}),and(a.eq.${h.w},b.eq.${ME.id})`).maybeSingle();if(r.error||!r.data)throw error;data=r.data}
 const old=h.id;h.id=data.id;delete h.nuevo;if(cur&&cur.arg===old)cur.arg=h.id;if(S.typed[old]!=null){S.typed[h.id]=S.typed[old];delete S.typed[old]}
 return h.id;
}
async function sendMsg(id,t){t=t.trim();if(!t)return;const h=S.chats.find(x=>x.id===id);if(!h)return;
 if(h.w==='demo'){toast('Este comprador es de prueba: no recibe mensajes.');return}
 h.msgs.push({f:'me',t,pend:true});S.typed[id]='';
 if(/\b\d{4}[- ]?\d{4}\b/.test(t))h.msgs.push({f:'sys',t:'Consejo: no hace falta compartir tu número. Coordinen todo por aquí, así queda registro.'});
 refreshSheet();
 try{const cid=await ensureChat(h);const {error}=await sb.from('messages').insert({chat_id:cid,body:t});if(error)throw error;h.msgs.forEach(m=>delete m.pend);refreshSheet();render()}
 catch(x){h.msgs=h.msgs.filter(m=>!m.pend);S.typed[h.id]=t;refreshSheet();toast('No se pudo enviar: '+(x.message||x))}
}
// Marca como leídos los mensajes que te mandaron en esa conversación
async function markRead(h){if(!h||h.nuevo||!h.un)return;h.un=0;render();await sb.from('messages').update({read_at:new Date().toISOString()}).eq('chat_id',h.id).neq('sender',ME.id).is('read_at',null)}
// Escucha mensajes nuevos al instante
let rtOn=false;
function startRealtime(){if(rtOn||!sb)return;rtOn=true;
 sb.channel('mensajes').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},async p=>{const m=p.new;if(!ME||m.sender===ME.id)return;
  let h=S.chats.find(x=>x.id===m.chat_id),fresh=false;
  if(!h){await loadChats();h=S.chats.find(x=>x.id===m.chat_id);if(!h)return;fresh=true}
  else h.msgs.push({f:'them',t:m.body});
  if(cur&&cur.fn===sChat&&cur.arg===h.id){refreshSheet();h.un=1;markRead(h)}
  else{if(!fresh)h.un++;notify(`${U(h.w).name} te escribió sobre ${C(h.card).name}.`);toast(`Nuevo mensaje de ${U(h.w).name}`)}
  render()}).subscribe();
 // Compras y ventas: cuando cambia una orden tuya, recarga y avisa
 sb.channel('ordenes').on('postgres_changes',{event:'*',schema:'public',table:'orders'},async()=>{const old=await loadOrders();if(!old)return;
  (S.orders||[]).forEach(o=>{if(old[o.id]===o.status)return;const n=C(o.card).name,b=o.buyer==='me';
   const t=!old[o.id]?(b?null:`${U(o.buyer).name} quiere tu ${n}. Estamos confirmando su pago.`):o.status==='pagado'?(b?`Confirmamos tu pago por ${n}.`:`Pago confirmado: entrega tu ${n}.`):o.status==='en_tienda'?(b?`Tu ${n} ya está en la tienda.`:null):o.status==='completado'?(b?`¡${n} ya es tuya!`:`¡Vendiste tu ${n}!`):o.status==='cancelado'?`Se canceló la orden de ${n}.`:null;
   if(t){notify(t);toast(t)}});
  await loadData();if(cur&&(cur.fn===sOrder||cur.fn===sAdmin))refreshSheet();render()}).subscribe();
}
