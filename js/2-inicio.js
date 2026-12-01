// Tradea · Inicio: catálogo, coincidencias y detalle de carta
function matches(){return Object.values(USERS).filter(u=>u.id!=='me').map(u=>({u,they:S.items.filter(it=>it.owner===u.id&&tradable(it)&&S.wish.me.includes(it.card)),mine:S.items.filter(it=>it.owner==='me'&&it.status!=='reservada'&&(S.wish[u.id]||[]).includes(it.card))})).filter(m=>m.they.length&&m.mine.length)}
function tView(t){const mine=t.from==='me';return {mine,other:U(mine?t.to:t.from),give:(mine?t.give:t.get).map(I).filter(Boolean),get:(mine?t.get:t.give).map(I).filter(Boolean),pay:mine?t.cash:-t.cash}}
function chatFor(w,card){let h=S.chats.find(x=>x.w===w&&x.card===card);if(!h){h={id:uid('h'),w,card,un:0,msgs:[]};S.chats.unshift(h)}return h}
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
 S.orders.forEach(o=>{const it=I(o.item);if(!it)return;const buyer=o.buyer==='me',r={k:'order',id:o.id,it},n=esc(C(it.card).name),on=esc(U(buyer?o.seller:o.buyer).name);
  if(o.status==='completado')done.push({...r,t:`${buyer?'Compraste':'Vendiste'} ${n}`,s:buyer?'Completado':`Recibiste ${money(net(o.price))}`});
  else if(o.mode==='persona')need.push({...r,t:`${buyer?'Recibe':'Entrega'} tu ${n} en persona`,s:`Coordina con ${on} por el chat`});
  else if(buyer&&o.status==='entregado')need.push({...r,t:`Retira tu ${n}`,s:P(o.point).name});
  else if(!buyer&&o.status==='pagado')need.push({...r,t:`Lleva tu ${n} a la tienda`,s:`${P(o.point).name}, en 48 horas`});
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
${(()=>{const rec=S.items.filter(it=>it.owner!=='me'&&listed(it)).slice(-8).reverse();return rec.length?`<div class="sec"><h2>Recién publicadas</h2></div><div class="hs">${rec.map(it=>`<button class="tile fy" data-act="card" data-id="${it.card}"><span class="cnd">${condTag(it.cond)}</span>${pic(it)}<span class="nm">${esc(C(it.card).name)}</span>${forSale(it)?`<span class="price">${money(it.price)}</span>`:'<span><span class="tag o">Para cambio</span></span>'}<span class="meta">${esc(U(it.owner).name)}</span></button>`).join('')}</div>`:''})()}
<div class="sec"><div><h2>Catálogo de cartas</h2><p class="sub">Todas las cartas oficiales con su imagen. Toca una para agregarla a tu inventario, marcar que la quieres o ver quién la tiene.</p></div></div>
<div class="row" style="margin-bottom:16px"><div class="chips">${[['todas','Todas'],['venta','En venta'],['cambio','Para cambio']].map(([k,l])=>`<button class="chip" data-act="f" data-v="${k}" aria-pressed="${S.f===k}">${l}</button>`).join('')}</div><select class="in" id="set" style="width:auto;min-height:40px;max-width:100%" aria-label="Elegir set">${setOpts()}</select></div>
<div class="grid" id="grid"></div>
<p class="foot">Catálogo, imágenes y precio de mercado (TCGplayer) cargados en vivo desde TCGdex. Tus cartas, tu lista y tus publicaciones ya se guardan en la base de datos. Compras, cambios, chat y torneos siguen en modo de prueba. App no oficial, sin relación con The Pokémon Company.</p>`};
const catTile=(c,act='card',extra='')=>{const ch=cheapest(c.id),tr=offersOf(c.id).filter(tradable).length,have=S.items.some(it=>it.card===c.id&&it.owner==='me');return `<button class="tile" data-act="${act}" data-id="${c.id}" ${extra}>${S.wish.me.includes(c.id)?'<span class="flag tag c">La quieres</span>':have?'<span class="flag tag b">La tienes</span>':''}${art(c)}<span class="nm">${esc(c.name)}</span><span class="meta">${esc(c.set)} · #${esc(c.num)}</span>${ch?`<span class="price">Desde ${money(ch.price)}</span>`:''}${tr?`<span><span class="tag o">${tr} para cambio</span></span>`:''}${!ch&&!tr?'<span class="meta">Sin ofertas todavía</span>':''}</button>`};
const POP=[['sv08.5','Prismatic Evolutions'],['sv03.5','151'],['sv08','Surging Sparks'],['swsh7','Evolving Skies'],['sv03','Obsidian Flames']];
const setOpts=()=>{const ks=Object.keys(SETS);const list=ks.length?ks.slice().reverse().map(k=>[k,SETS[k]]):POP;return list.map(([k,n])=>`<option value="${esc(k)}" ${S.set===k?'selected':''}>${esc(n)}</option>`).join('')};
let qTok=0;
async function searchCat(q,setId){const t=++qTok;let xs;if(q.trim()){xs=(await getJ('/cards?name='+encodeURIComponent(q.trim())+'&pagination:itemsPerPage=60')).filter(x=>!pocket(x))}else{const d=await getJ('/sets/'+encodeURIComponent(setId));SETS[d.id]=d.name;xs=d.cards||[];xs.forEach(b=>{const o=CACHE[b.id];if(o)o.set=d.name})}const out=xs.map(fromBrief).sort((a,b)=>(b.img?1:0)-(a.img?1:0));saveCat();return {t,out}}
let gT;function drawGrid(){clearTimeout(gT);const g=$('#grid');if(!g)return;g.innerHTML='<p class="load">Cargando catálogo…</p>';if(!S.set)S.set='sv08.5';gT=setTimeout(async()=>{try{const {t,out}=await searchCat(S.q,S.set);if(t!==qTok||!$('#grid'))return;let xs=out;if(S.f==='venta')xs=xs.filter(c=>cheapest(c.id));if(S.f==='cambio')xs=xs.filter(c=>offersOf(c.id).some(tradable));$('#grid').innerHTML=xs.length?xs.map(c=>catTile(c)).join(''):'<p class="load">No encontramos cartas con ese nombre o filtro.</p>';const sel=$('#set');if(sel&&sel.options.length<10){sel.innerHTML=setOpts()}}catch(e){if($('#grid'))$('#grid').innerHTML='<p class="load">No se pudo cargar el catálogo. Revisa tu conexión a internet e inténtalo de nuevo.</p>'}},S.q?350:0)}
function sCard(id){
 const c=C(id),of=offersOf(id),ch=cheapest(id),w=S.wish.me.includes(id),have=S.items.some(it=>it.card===id&&it.owner==='me'),phs=of.filter(it=>(it.photos||[]).some(okSrc));
 return `<div class="sh-h"><h2>${esc(c.name)}</h2>${xbtn}</div>
<div class="cd">${art(c,'',true)}<div><p class="meta" style="margin:0">${esc(c.set)} · #${esc(c.num)}${c.rar?' · '+esc(c.rar):''}</p>
<div class="sum"><span>Precio de mercado (TCGplayer)</span><b>${c.ref?money(c.ref):c.full?'Sin dato':'Cargando…'}</b><span>Ofertas en la app</span><b>${of.length}</b></div>
${have?'<p><span class="tag b">Ya está en tu inventario</span></p>':''}</div></div>
<div class="choice c2" style="margin-top:14px"><button data-act="add" data-card="${id}">${ic('plus').replace('<svg','<svg style="width:18px;height:18px;vertical-align:-3px"')} La tengo<small>Agregar a mi inventario</small></button><button data-act="wish" data-id="${id}" aria-pressed="${w}">${ic('heart').replace('<svg','<svg style="width:18px;height:18px;vertical-align:-3px"')} ${w?'La quieres':'La quiero'}<small>${w?'Te avisamos si aparece':'Avisarme si aparece'}</small></button></div>
${phs.length?`<p class="q">Fotos de los vendedores</p><div class="gal">${phs.map(it=>pic(it)).join('')}</div>`:''}
${ch?`<button class="btn p w" data-act="buy" data-id="${ch.id}">Comprar la más barata · ${money(ch.price)} (${ch.cond})</button>`:''}
${of.length?`<p class="q">${of.length===1?'1 persona la tiene':`${of.length} personas la tienen`}</p><div class="list">${of.map(it=>{const u=U(it.owner);return `<div class="li st" style="grid-template-columns:minmax(0,1fr)"><div class="row" style="justify-content:space-between"><span><b>${esc(u.name)}</b> <span class="meta">★ ${u.rating.toFixed(1)} · ${u.n} ventas</span></span>${forSale(it)?`<span class="price">${money(it.price)}</span>`:'<span class="tag o">Solo cambio</span>'}</div><div class="row">${condTag(it.cond)}<span class="meta">${COND[it.cond][0]}${tradable(it)&&forSale(it)?' · también acepta cambio':''}</span></div><div class="row">${forSale(it)?`<button class="btn s p" data-act="buy" data-id="${it.id}">Comprar</button>`:''}${tradable(it)?`<button class="btn s" data-act="propose" data-to="${it.owner}" data-gets="${it.id}">${ic('swap')}Cambiar</button>`:''}<button class="btn s g" data-act="chat" data-w="${it.owner}" data-card="${id}">${ic('chat')}Preguntar</button></div></div>`}).join('')}</div>`:`<div class="status"><h3>Nadie la ofrece todavía</h3><p>Toca “La quiero” y te avisamos apenas alguien la suba.</p></div>`}`;
}
