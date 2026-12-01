// Tradea · Inicio: catálogo, coincidencias y detalle de carta
function matches(){return Object.values(USERS).filter(u=>u.id!=='me').map(u=>({u,they:S.items.filter(it=>it.owner===u.id&&tradable(it)&&S.wish.me.includes(it.card)),mine:S.items.filter(it=>it.owner==='me'&&it.status!=='reservada'&&(S.wish[u.id]||[]).includes(it.card))})).filter(m=>m.they.length&&m.mine.length)}
function tView(t){const mine=t.from==='me';return {mine,other:U(mine?t.to:t.from),give:(mine?t.give:t.get).map(I).filter(Boolean),get:(mine?t.get:t.give).map(I).filter(Boolean),pay:mine?t.cash:-t.cash}}
const unread=()=>sum(S.chats.map(h=>h.un));
function activity(){
 const need=[],run=[],done=[];
 S.trades.forEach(t=>{const v=tView(t);if(!v.get.length||!v.give.length)return;const o=esc(v.other.name),r={k:'trade',id:t.id,it:v.get[0]};
  if(t.status==='propuesto'&&!v.mine)need.push({...r,t:`${o} te propone un cambio`,s:'Revisa y responde'});
  else if(t.status==='propuesto')run.push({...r,t:`Propuesta enviada a ${o}`,s:'Esperando respuesta'});
  else if(t.status==='aceptado')need.push({...r,t:`Elige cómo cambiar con ${o}`,s:'Aceptaron el cambio'});
  else if(t.status==='en_punto'&&!t.ok.me)need.push({...r,t:`Confirma tu cambio con ${o}`,s:t.mode==='persona'?'En persona':P(t.point).name});
  else if(t.status==='en_punto')run.push({...r,t:`Cambio con ${o}`,s:`Esperando que ${o} confirme`});
  else done.push({...r,t:`Cambio con ${o}`,s:{completado:'Completado',rechazado:'No se hizo',contra:'Propusiste otra cosa'}[t.status]});});
 (S.orders||[]).forEach(o=>{const buyer=o.buyer==='me',r={k:'order',id:o.id,it:{card:o.card,photos:o.photos}},n=esc(C(o.card).name),on=esc(U(buyer?o.seller:o.buyer).name),pers=o.mode==='persona',pt=o.point?P(o.point).name:'';
  if(o.status==='cancelado')done.push({...r,t:`${buyer?'Compra':'Venta'} cancelada: ${n}`,s:o.nota||'No se hizo'});
  else if(o.status==='completado'){if(buyer)done.push({...r,t:`Compraste ${n}`,s:'Ya está en tus cartas'});else if(!o.paid&&!MYY)need.push({...r,t:`Agrega tu Yappy para cobrar ${n}`,s:`Te debemos ${money(o.price-o.fee)}`});else done.push({...r,t:`Vendiste ${n}`,s:o.paid?`Te pagamos ${money(o.price-o.fee)}`:`Te enviaremos ${money(o.price-o.fee)} a tu Yappy`})}
  else if(o.status==='por_confirmar')run.push({...r,t:buyer?`Compraste ${n}`:`${on} quiere tu ${n}`,s:'Confirmando el pago de Yappy'});
  else if(pers)need.push({...r,t:`${buyer?'Recibe':'Entrega'} tu ${n} en persona`,s:`Coordina con ${on} por el chat`});
  else if(buyer&&o.status==='en_tienda')need.push({...r,t:`Retira tu ${n}`,s:pt});
  else if(!buyer&&o.status==='pagado')need.push({...r,t:`Lleva tu ${n} a la tienda`,s:`${pt}, en 48 horas`});
  else if(buyer)run.push({...r,t:`Compraste ${n}`,s:'El vendedor la está llevando a la tienda'});
  else run.push({...r,t:`Vendiste ${n}`,s:'Esperando que el comprador la retire'});});
 return {need,run,done};
}
const TABS=[['inicio','Inicio','home'],['cartas','Mis cartas','cards'],['mensajes','Mensajes','chat'],['actividad','Actividad','list'],['torneos','Torneos','trophy']];
function render(){
 const nn=activity().need.length,um=unread();
 $('#tabs').innerHTML=TABS.map(([k,l,i])=>{const b=k==='actividad'?nn:k==='mensajes'?um:0;return `<button class="tab" data-act="tab" data-tab="${k}" ${S.tab===k?'aria-current="page"':''}>${ic(i)}<span>${l}</span>${b?`<span class="dot">${b}</span>`:''}</button>`}).join('');
 const un=S.notes.filter(n=>!n.r).length;
 $('#bell').innerHTML=ic('bell')+(un?`<span class="dot">${un}</span>`:'');
 $('#main').innerHTML=V[S.tab]();
 if(S.tab==='inicio')drawGrid();
 save();
}
const V={};
V.inicio=()=>{
 const nn=activity().need.length,want=S.wish.me.map(cheapest).filter(Boolean),ms=matches();
 return `<div class="hello"><div><h1>¿Qué carta buscas hoy?</h1><p class="sub">Compra, vende y cambia cartas en Panamá. Tu dinero está protegido y puedes hablar con cada vendedor antes de decidir.</p></div></div>
<div class="search">${ic('search')}<input class="in" id="q" type="search" placeholder="Escribe el nombre de una carta" value="${esc(S.q)}" aria-label="Buscar cartas"></div>
<div class="big3"><button class="a1" data-act="focus">${ic('bag')}<b>Comprar</b><span>Paga protegido y recibe en tienda o en persona</span></button><button class="a2" data-act="add" data-st="venta">${ic('tag')}<b>Vender</b><span>Sube tu carta con fotos, estado y precio</span></button><button class="a3" data-act="propose">${ic('swap')}<b>Cambiar</b><span>Cambia cartas, sin pagar de más</span></button></div>
${nn?`<div class="alert"><p>Tienes <b>${nn} ${nn===1?'cosa pendiente':'cosas pendientes'}</b> por hacer.</p><button class="btn s p" data-act="tab" data-tab="actividad">Ver qué hacer</button></div>`:''}
${S.welcome?`<div class="welcome"><h3>Así funciona</h3><div class="how3"><div><i>1</i><span>Busca la carta o sube las tuyas con fotos, estado (NM, LP…) y precio.</span></div><div><i>2</i><span>Pregunta por chat, compra o propón un cambio. Tu dinero queda protegido.</span></div><div><i>3</i><span>Recíbela en una tienda aliada o en persona, y confirma con un código.</span></div></div><button class="btn s g" data-act="hidew">Entendido</button></div>`:''}
${want.length?`<div class="sec"><h2>Las que quieres, ya disponibles</h2></div><div class="hs">${want.map(it=>`<button class="tile fy" data-act="card" data-id="${it.card}"><span class="cnd">${condTag(it.cond)}</span>${pic(it)}<span class="nm">${esc(C(it.card).name)}</span><span class="price">${money(it.price)}</span></button>`).join('')}</div>`:''}
${ms.length?`<div class="sec"><h2>Cambios que te convienen</h2></div><div class="hs">${ms.map(m=>{const a=m.they[0],b=m.mine[0];return `<div class="mt"><div class="duo">${pic(b,'sm')}${ic('swap')}${pic(a,'sm')}</div><p style="margin:0"><b>${esc(m.u.name)}</b> tiene ${esc(C(a.card).name)} y quiere tu ${esc(C(b.card).name)}.</p><div class="row"><button class="btn s p" data-act="propose" data-to="${m.u.id}" data-gets="${m.they.map(i=>i.id).join(',')}" data-gives="${m.mine.map(i=>i.id).join(',')}">Proponer cambio</button><button class="btn s g" data-act="chat" data-w="${m.u.id}" data-card="${a.card}">${ic('chat')}Escribir</button></div></div>`}).join('')}</div>`:''}
<div class="sec"><div><h2>${S.q.trim()?'En venta con ese nombre':'Cartas en venta'}</h2><p class="sub">Todo lo que la gente está vendiendo o cambiando ahora, de cualquier colección.</p></div></div>
<div class="chips" style="margin-bottom:16px">${[['todas','Todas'],['venta','En venta'],['cambio','Para cambio']].map(([k,l])=>`<button class="chip" data-act="f" data-v="${k}" aria-pressed="${S.f===k}">${l}</button>`).join('')}</div>
<div id="ventas"></div>
<div id="catbox"></div>
<p class="foot">Catálogo, imágenes y precio de mercado (TCGplayer) cargados en vivo desde TCGdex. Tus cartas, tu lista y tus publicaciones ya se guardan en la base de datos. El chat y las compras con Yappy son reales. Cambios y torneos siguen en modo de prueba. App no oficial, sin relación con The Pokémon Company.</p>`};
// Una carta publicada (en venta o para cambio)
const saleTile=it=>{const c=C(it.card),mine=it.owner==='me';return `<button class="tile" data-act="card" data-id="${esc(it.card)}"><span class="cnd">${condTag(it.cond)}</span>${mine?'<span class="flag tag b">Tu carta</span>':''}${pic(it)}<span class="nm">${esc(c.name)}</span><span class="meta">${esc(c.set||'')}${c.num?' · #'+esc(c.num):''}</span>${forSale(it)?`<span class="price">${money(it.price)}</span>`:''}${tradable(it)?'<span><span class="tag o">'+(forSale(it)?'También cambio':'Para cambio')+'</span></span>':''}<span class="meta">${mine?'Publicada por ti':esc(U(it.owner).name)}</span></button>`};
// Lista de todas las cartas publicadas, filtradas por nombre y por tipo
function drawVentas(){const box=$('#ventas');if(!box)return;const q=S.q.trim().toLowerCase();
 let xs=S.items.filter(listed).slice().reverse();
 if(S.f==='venta')xs=xs.filter(forSale);if(S.f==='cambio')xs=xs.filter(tradable);
 if(q)xs=xs.filter(it=>C(it.card).name.toLowerCase().includes(q));
 box.innerHTML=xs.length?`<div class="grid">${xs.map(saleTile).join('')}</div>`:`<div class="status"><h3>${q?'Nadie ofrece esa carta todavía':S.f==='cambio'?'No hay cartas para cambio ahora':S.f==='venta'?'No hay cartas en venta ahora':'Todavía no hay cartas publicadas'}</h3><p>${q?'Abajo la puedes ver en el catálogo y tocar “La quiero” para que te avisemos.':'Sé el primero: toca “Vender” arriba.'}</p></div>`}
const catTile=(c,act='card',extra='')=>{const ch=cheapest(c.id),tr=offersOf(c.id).filter(tradable).length,have=S.items.some(it=>it.card===c.id&&it.owner==='me');return `<button class="tile" data-act="${act}" data-id="${c.id}" ${extra}>${S.wish.me.includes(c.id)?'<span class="flag tag c">La quieres</span>':have?'<span class="flag tag b">La tienes</span>':''}${art(c)}<span class="nm">${esc(c.name)}</span><span class="meta">${esc(c.set)} · #${esc(c.num)}</span>${ch?`<span class="price">Desde ${money(ch.price)}</span>`:''}${tr?`<span><span class="tag o">${tr} para cambio</span></span>`:''}${!ch&&!tr?'<span class="meta">Sin ofertas todavía</span>':''}</button>`};
let qTok=0;
// Busca en todo el catálogo oficial por nombre (todas las colecciones) y deja solo las cartas con imagen
async function searchCat(q){const t=++qTok;const xs=(await getJ('/cards?name='+encodeURIComponent(q.trim())+'&pagination:itemsPerPage=80')).filter(x=>!pocket(x)&&x.image);const out=xs.map(fromBrief).reverse();saveCat();return {t,out}}
let gT;function drawGrid(){clearTimeout(gT);drawVentas();const g=$('#catbox');if(!g)return;const q=S.q.trim();
 if(!q){g.innerHTML='<div class="sec"><div><h2>Catálogo</h2><p class="sub">Escribe arriba el nombre de cualquier carta para verla con su imagen, agregarla a tus cartas o marcar que la quieres.</p></div></div>';return}
 g.innerHTML='<div class="sec"><h2>Catálogo: todas las versiones</h2></div><p class="load">Buscando…</p>';
 gT=setTimeout(async()=>{try{const {t,out}=await searchCat(q);if(t!==qTok||!$('#catbox'))return;$('#catbox').innerHTML='<div class="sec"><h2>Catálogo: todas las versiones</h2></div>'+(out.length?`<div class="grid">${out.map(c=>catTile(c)).join('')}</div>`:'<p class="load">No encontramos cartas con ese nombre. Prueba en inglés, por ejemplo “Charizard”.</p>')}catch(e){if($('#catbox'))$('#catbox').innerHTML='<p class="load">No se pudo cargar el catálogo. Revisa tu conexión a internet e inténtalo de nuevo.</p>'}},350)}
function sCard(id){
 const c=C(id),of=offersOf(id),ch=cheapest(id),w=S.wish.me.includes(id),have=S.items.some(it=>it.card===id&&it.owner==='me'),phs=of.filter(it=>(it.photos||[]).some(okSrc));
 return `<div class="sh-h"><h2>${esc(c.name)}</h2>${xbtn}</div>
<div class="cd">${art(c,'',true)}<div><p class="meta" style="margin:0">${esc(c.set)} · #${esc(c.num)}${c.rar?' · '+esc(c.rar):''}</p>
<div class="sum"><span>Precio de mercado (TCGplayer)</span><b>${c.ref?money(c.ref):c.full?'Sin dato':'Cargando…'}</b><span>Ofertas en la app</span><b>${of.length}</b></div>
${have?'<p><span class="tag b">Ya está en tu inventario</span></p>':''}${S.items.filter(it=>it.card===id&&it.owner==='me').map(it=>`<button class="btn s" style="margin-top:6px" data-act="edit" data-id="${it.id}">Editar la tuya · ${it.cond} · ${forSale(it)?money(it.price):tradable(it)?'para cambio':'solo colección'}</button>`).join(' ')}</div></div>
<div class="choice c2" style="margin-top:14px"><button data-act="add" data-card="${id}">${ic('plus').replace('<svg','<svg style="width:18px;height:18px;vertical-align:-3px"')} La tengo<small>Agregar a mi inventario</small></button><button data-act="wish" data-id="${id}" aria-pressed="${w}">${ic('heart').replace('<svg','<svg style="width:18px;height:18px;vertical-align:-3px"')} ${w?'La quieres':'La quiero'}<small>${w?'Te avisamos si aparece':'Avisarme si aparece'}</small></button></div>
${phs.length?`<p class="q">Fotos de los vendedores</p><div class="gal">${phs.map(it=>pic(it)).join('')}</div>`:''}
${ch?`<button class="btn p w" data-act="buy" data-id="${ch.id}">Comprar la más barata · ${money(ch.price)} (${ch.cond})</button>`:''}
${of.length?`<p class="q">${of.length===1?'1 persona la tiene':`${of.length} personas la tienen`}</p><div class="list">${of.map(it=>{const u=U(it.owner);return `<div class="li st" style="grid-template-columns:minmax(0,1fr)"><div class="row" style="justify-content:space-between"><span><b>${esc(u.name)}</b> <span class="meta">★ ${u.rating.toFixed(1)} · ${u.n} ventas</span></span>${forSale(it)?`<span class="price">${money(it.price)}</span>`:'<span class="tag o">Solo cambio</span>'}</div><div class="row">${condTag(it.cond)}<span class="meta">${COND[it.cond][0]}${tradable(it)&&forSale(it)?' · también acepta cambio':''}</span></div><div class="row">${forSale(it)?`<button class="btn s p" data-act="buy" data-id="${it.id}">Comprar</button>`:''}${tradable(it)?`<button class="btn s" data-act="propose" data-to="${it.owner}" data-gets="${it.id}">${ic('swap')}Cambiar</button>`:''}<button class="btn s g" data-act="chat" data-w="${it.owner}" data-card="${id}">${ic('chat')}Preguntar</button></div></div>`}).join('')}</div>`:`<div class="status"><h3>Nadie la ofrece todavía</h3><p>Toca “La quiero” y te avisamos apenas alguien la suba.</p></div>`}`;
}
