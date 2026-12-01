// Tradea · Chat privado entre usuarios (por ahora en modo de prueba)
function sChat(id){
 const h=S.chats.find(x=>x.id===id),u=U(h.w),c=C(h.card),it=offersOf(h.card).find(x=>x.owner===h.w),typed=S.typed[id]||'';
 const qr=['¿Sigue disponible?','¿Me mandas foto del reverso?','¿Aceptas cambio?','¿Me la dejas en menos?','¿Dónde nos vemos?'];
 return `<div class="chat"><div class="sh-h" style="margin-bottom:10px"><div class="row" style="flex-wrap:nowrap"><span class="avs">${ini(u.name)}</span><span><b>${esc(u.name)}</b><span class="meta" style="display:block">★ ${u.rating.toFixed(1)} · ${u.n} ventas</span></span></div>${xbtn}</div>
<button class="ctx" data-act="card" data-id="${c.id}" style="border:0;cursor:pointer;text-align:left;width:100%">${it?pic(it,'sm'):art(c,'sm')}<span><b>${esc(c.name)}</b><span class="meta" style="display:block">${it?`${it.cond} · ${forSale(it)?money(it.price):'para cambio'}`:esc(c.set)}</span></span></button>
<div class="msgs" id="msgs">${h.msgs.length?'':'<p class="msg sys">Escribe tu pregunta sobre la carta. Solo tú y '+esc(u.name)+' ven esta conversación.</p>'}${h.msgs.map(m=>`<div class="msg ${m.f==='me'?'me':m.f==='sys'?'sys':'them'}">${esc(m.t)}</div>`).join('')}${h.typing?`<div class="msg sys">${esc(u.name)} está escribiendo…</div>`:''}</div>
<div class="qr">${qr.map(t=>`<button data-act="qr" data-id="${id}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
<form class="send" data-chat="${id}"><input class="in" id="msg" placeholder="Escribe un mensaje" autocomplete="off" value="${esc(typed)}" aria-label="Mensaje"><button class="btn p" type="submit" aria-label="Enviar">${ic('send')}</button></form>
<p class="warn">${ic('shield')}<span>Paga siempre dentro de la app. Si te piden pagar por fuera, tu dinero no está protegido.</span></p></div>`;
}
function reply(h,txt){
 const it=offersOf(h.card).find(x=>x.owner===h.w),t=txt.toLowerCase();let r='¡Perfecto! Cualquier cosa me escribes por aquí.';
 if(/disponible|tienes|todav/.test(t))r=it?'Sí, todavía la tengo.':'Ya no la tengo publicada, pero puedo avisarte si consigo otra.';
 else if(/foto|reverso|imagen/.test(t))r='Claro, ahorita subo fotos del frente y del reverso a la publicación.';
 else if(/cambio|cambias|trade/.test(t))r='Puede ser. ¿Qué cartas tienes para cambio? Propónmelo desde la app.';
 else if(/menos|rebaja|descuento|precio|última/.test(t))r=it&&it.price?`Te la dejo en ${money(Math.round(it.price*.93))} si la compras hoy por la app.`:'Dime tu oferta y lo vemos.';
 else if(/dónde|donde|nos vemos|tienda|persona|entrega/.test(t))r='Me queda bien la tienda de Albrook o la de Multiplaza. ¿Cuál te sirve?';
 else if(/estado|nm|lp|condición|rayon|esquina/.test(t))r=it?`Está ${it.cond} (${COND[it.cond][0]}). La guardo en protector y toploader.`:'Está en buen estado, siempre en protector.';
 h.typing=true;refreshSheet();
 setTimeout(()=>{h.typing=false;h.msgs.push({f:'them',t:r});if(cur&&cur.fn===sChat&&cur.arg===h.id)refreshSheet();else{h.un++;notify(`${U(h.w).name} te respondió.`)}render()},1300);
}
function sendMsg(id,t){t=t.trim();if(!t)return;const h=S.chats.find(x=>x.id===id);h.msgs.push({f:'me',t});S.typed[id]='';if(/\b\d{4}[- ]?\d{4}\b/.test(t))h.msgs.push({f:'sys',t:'Consejo: no hace falta compartir tu número. Coordinen todo por aquí, así queda registro.'});refreshSheet();reply(h,t);render()}
