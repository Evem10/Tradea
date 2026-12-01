// Tradea · Compras: pago por Yappy, entrega con código y panel del administrador
// Todo se guarda en Supabase (tabla orders). Los cambios de estado pasan por funciones
// seguras de la base de datos (sql/04-pagos.sql), así nadie puede saltarse un paso.
let ADMIN=false,AJ={yappy:'',yappy_nombre:'Tradea'},MYY='',COBROS={};
const ORD_ST={por_confirmar:'Confirmando el pago',pagado:'Pagado',en_tienda:'En la tienda',completado:'Completado',cancelado:'Cancelado'};
const oPic=(o,cls='')=>pic({card:o.card,photos:o.photos},cls);
const yappyOk=()=>!!(AJ.yappy&&AJ.yappy.trim());
const errMsg=e=>(e&&(e.message||e.error_description))||String(e);

// Trae las órdenes, los ajustes y (si eres admin) los datos para pagar a vendedores
async function loadOrders(){if(!sb||!ME)return;
 const [r1,r2,r3,r4,r5]=await Promise.all([sb.from('orders').select('*').order('created_at',{ascending:false}).limit(500),sb.from('order_codes').select('*'),sb.from('ajustes').select('*').maybeSingle(),sb.from('admins').select('user_id').eq('user_id',ME.id),sb.from('cobros').select('*')]);
 if(r1.error){console.warn('orders',r1.error.message);return}
 if(r3.data)AJ=r3.data;ADMIN=!!(r4.data&&r4.data.length);
 const codes={};(r2.data||[]).forEach(c=>codes[c.order_id]=c.code);
 COBROS={};MYY='';(r5.data||[]).forEach(c=>{COBROS[c.user_id]=c.yappy;if(c.user_id===ME.id)MYY=c.yappy});
 const loc=x=>x===ME.id?'me':x;
 const all=r1.data.map(o=>{if(!CACHE[o.card_id])CACHE[o.card_id]={id:o.card_id,name:o.card_name,set:'',num:'',img:o.card_img,ref:null,full:false};
  return {id:o.id,item:o.item_id,card:o.card_id,photos:o.photos||[],cond:o.cond,buyer:loc(o.buyer),seller:loc(o.seller),sellerId:o.seller,price:Number(o.price),fee:Number(o.fee),mode:o.mode,point:o.point,status:o.status,code:codes[o.id]||null,ref:o.yappy_ref,nombre:o.yappy_nombre,paid:o.paid_out,nota:o.nota,at:o.created_at}});
 const old={};(S.orders||[]).forEach(o=>old[o.id]=o.status);
 S.orders=all.filter(o=>o.buyer==='me'||o.seller==='me');S.adm=ADMIN?all:[];
 return old;
}
// Llama a una función segura de la base de datos y recarga
async function rpc(fn,args,ok){try{const {error}=await sb.rpc(fn,args);if(error)throw error;await loadOrders();await loadData();if(ok)toast(ok);render();refreshSheet();return true}catch(e){toast(errMsg(e));return false}}

// ---------- Comprar ----------
function sBuy(id){const it=I(id),c=C(it.card),u=U(it.owner),m=S.bmode;
 if(!it||!forSale(it))return `<div class="sh-h"><h2>Comprar</h2>${xbtn}</div><div class="status"><h3>Esta carta ya no está disponible</h3></div>`;
 const ready=yappyOk();
 return `<div class="sh-h"><h2>Comprar</h2>${xbtn}</div>
<div class="li st">${pic(it,'sm')}<span><b>${esc(c.name)}</b><span class="meta" style="display:block">${it.cond} · ${COND[it.cond][0]} · la vende ${esc(u.name)}</span></span><span class="price">${money(it.price)}</span></div>
<p class="q">1. ¿Cómo la recibes?</p><div class="choice c2"><button data-act="bmode" data-v="tienda" aria-pressed="${m==='tienda'}">En tienda aliada<small>La tienda guarda la carta</small></button><button data-act="bmode" data-v="persona" aria-pressed="${m==='persona'}">En persona<small>Se ponen de acuerdo por chat</small></button></div>
${m==='tienda'?`<select class="in" id="pt" style="margin-top:10px" aria-label="Tienda donde la retiras">${PTS.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>`:`<p class="meta" style="margin-top:10px">Acuerden lugar y hora por el chat. Mejor un lugar público, como un centro comercial.</p>`}
<p class="q">2. Paga con Yappy</p>
${ready?`<div class="pay"><div class="yappy">Yappy</div><div><span class="meta">Envía exactamente</span><b class="amt">${money(it.price)}</b><span class="meta">a <b>${esc(AJ.yappy_nombre)}</b></span><b class="num">${esc(AJ.yappy)}</b></div></div>
<p class="meta">En el comentario de Yappy escribe “Tradea ${esc(c.name)}”.</p>
<p class="q">3. Escribe los datos de tu pago</p>
<label class="meta" for="yref">Número de confirmación de Yappy</label><input class="in" id="yref" autocomplete="off" maxlength="40" placeholder="Ej. 8F3K2L">
<label class="meta" for="ynom" style="display:block;margin-top:10px">Nombre de tu cuenta Yappy</label><input class="in" id="ynom" autocomplete="name" maxlength="60" value="${esc(ME?ME.name:'')}">
<div class="safe">${ic('shield')}<span>Tradea guarda tu dinero. A ${esc(u.name)} solo le pagamos cuando tienes la carta y se confirma con tu código. Si algo sale mal, te lo devolvemos.</span></div>
<button class="btn p w" data-act="pay" data-id="${id}">Ya pagué · Enviar</button>`
:`<div class="status"><h3>Los pagos todavía no están activos</h3>${ADMIN?'<p>Falta tu número de Yappy.</p><button class="btn s p" data-act="admin">Ponerlo ahora</button>':''}<p>Mientras tanto puedes escribirle a ${esc(u.name)} por el chat.</p><button class="btn s g" data-act="chat" data-w="${it.owner}" data-card="${it.card}">${ic('chat')}Preguntar</button></div>`}`}
async function doPay(id){const it=I(id),ref=$('#yref').value.trim(),nom=$('#ynom').value.trim();
 if(ref.length<4){toast('Escribe el número de confirmación de Yappy');$('#yref').focus();return}
 if(nom.length<2){toast('Escribe el nombre de tu cuenta Yappy');$('#ynom').focus();return}
 const b=document.querySelector('[data-act=pay]');b.disabled=true;b.textContent='Enviando…';
 const mode=S.bmode,point=mode==='tienda'?$('#pt').value:null;
 try{const {data,error}=await sb.rpc('crear_orden',{p_item:id,p_mode:mode,p_point:point,p_ref:ref,p_nombre:nom});if(error)throw error;
  await loadOrders();await loadData();notify(`Enviaste tu pago de ${money(it.price)} por ${C(it.card).name}. Lo estamos confirmando.`);render();openSheet(sOrder,data)}
 catch(e){toast(errMsg(e));b.disabled=false;b.textContent='Ya pagué · Enviar'}}

// ---------- Seguir una compra o venta ----------
const rateH=(kind,o,name)=>o.rated?`<p class="meta">Calificaste a ${esc(name)} con ${o.rated} de 5.</p>`:`<p class="q">¿Cómo te fue con ${esc(name)}?</p><div class="stars">${[1,2,3,4,5].map(v=>`<button data-act="rate" data-kind="${kind}" data-id="${o.id}" data-v="${v}" aria-label="${v} de 5">★ ${v}</button>`).join('')}</div>`;
function sOrder(id){
 const o=(S.orders||[]).find(x=>x.id===id)||(S.adm||[]).find(x=>x.id===id);
 if(!o)return `<div class="sh-h"><h2>Orden</h2>${xbtn}</div><p class="sub">No encontramos esta orden.</p>`;
 const c=C(o.card),buyer=o.buyer==='me',other=U(buyer?o.seller:o.buyer),on=esc(other.name),p=o.point?P(o.point):null,pers=o.mode==='persona';
 const n={por_confirmar:1,pagado:2,en_tienda:3,completado:4,cancelado:0}[o.status];
 const chatB=`<button class="btn s g" data-act="chat" data-w="${other.id}" data-card="${o.card}">${ic('chat')}Escribirle a ${on}</button>`;
 const codeB=`<span class="code">${esc(o.code||'····')}</span>`;
 let st='';
 if(o.status==='cancelado')st=`<div class="status"><h3>Compra cancelada</h3><p>${o.nota?esc(o.nota):buyer?'Si ya pagaste, te devolvemos el dinero a tu Yappy.':'La carta volvió a estar a la venta.'}</p></div>`;
 else if(o.status==='completado')st=buyer?`<div class="status o"><h3>¡Ya es tuya!</h3><p>La agregamos a tus cartas.</p></div>`
  :`<div class="status o"><h3>${o.paid?`Te pagamos ${money(o.price-o.fee)}`:`Vendiste tu carta`}</h3><p>${o.paid?'Ya enviamos el dinero a tu Yappy.':MYY?`Te enviamos ${money(o.price-o.fee)} a tu Yappy ${esc(MYY)} en 1 o 2 días hábiles.`:'Para cobrar, agrega tu número de Yappy en tu perfil.'}</p>${!o.paid&&!MYY?'<button class="btn s p" data-act="tab" data-tab="perfil">Agregar mi Yappy</button>':''}</div>`;
 else if(o.status==='por_confirmar')st=buyer?`<div class="status"><h3>Estamos confirmando tu pago</h3><p>Revisamos tu Yappy (referencia <b>${esc(o.ref)}</b>). Te avisamos apenas esté listo; casi siempre es en unas horas.</p><button class="btn s g" data-act="ocancel" data-id="${o.id}">Cancelar compra</button></div>`
  :`<div class="status c"><h3>¡${on} quiere tu carta!</h3><p>Estamos confirmando su pago. <b>Todavía no entregues la carta</b>: te avisamos cuando el dinero esté seguro.</p></div>`;
 else if(buyer&&pers)st=`<div class="status c"><h3>Pago confirmado. Coordina con ${on}</h3><p>Pónganse de acuerdo por el chat. Cuando tengas la carta en la mano y la revises, dale este código a ${on}:</p>${codeB}<p class="meta">No lo compartas antes de revisar la carta: con ese código se le paga al vendedor.</p><div class="row">${chatB}<button class="btn s" data-act="orecv" data-id="${o.id}">Ya la recibí</button></div></div>`;
 else if(pers)st=`<div class="status c"><h3>Pago confirmado. Entrega la carta</h3><p>Pónganse de acuerdo por el chat. Al entregarla, pídele a ${on} su código y escríbelo aquí:</p><div class="row"><input class="in" id="cd" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Código" aria-label="Código del comprador" style="max-width:150px"><button class="btn p" data-act="ocode" data-id="${o.id}">Confirmar entrega</button></div><div class="row" style="margin-top:10px">${chatB}</div></div>`;
 else if(buyer&&o.status==='pagado')st=`<div class="status"><h3>Pago confirmado</h3><p>${on} tiene 48 horas para llevar la carta a la <b>${esc(p.name)}</b>. Te avisamos cuando llegue.</p>${chatB}</div>`;
 else if(buyer)st=`<div class="status c"><h3>Tu carta te espera</h3><p>Pasa por la <b>${esc(p.name)}</b>, ${esc(p.h)}. Revisa la carta y muestra este código:</p>${codeB}<div class="row" style="margin-top:10px"><button class="btn s" data-act="orecv" data-id="${o.id}">Ya la retiré</button></div></div>`;
 else if(o.status==='pagado')st=`<div class="status c"><h3>Pago confirmado. Lleva tu carta</h3><p>Llévala a la <b>${esc(p.name)}</b> (${esc(p.h)}) en las próximas 48 horas.</p><div class="row"><button class="btn p" data-act="odrop" data-id="${o.id}">Ya la dejé en la tienda</button>${chatB}</div></div>`;
 else st=`<div class="status"><h3>La tienda tiene tu carta</h3><p>Cuando ${on} la retire con su código, te pagamos.</p></div>`;
 return `<div class="sh-h"><h2>${buyer?'Tu compra':'Tu venta'}</h2>${xbtn}</div>
<div class="li st">${oPic(o,'sm')}<span><b>${esc(c.name)}</b><span class="meta" style="display:block">${o.cond} · ${buyer?'te la vende':'la compra'} ${on} · ${pers?'en persona':'en tienda aliada'}</span></span><span class="price">${money(o.price)}</span></div>
${o.status==='cancelado'?'':prog(['Pago enviado','Confirmado',pers?'Entrega':'En la tienda','Listo'],n)}${st}
${buyer?'':`<div class="sum"><span>Precio</span><b>${money(o.price)}</b><span>Comisión (6 %)</span><b>−${money(o.fee)}</b><span class="t">Recibes</span><span class="t" style="text-align:right">${money(o.price-o.fee)}</span></div>`}`;
}

// ---------- Panel del administrador ----------
function sAdmin(){
 const A_=S.adm||[],nm=id=>esc(U(id==='me'?'me':id).name);
 const conf=A_.filter(o=>o.status==='por_confirmar'),tienda=A_.filter(o=>o.status==='en_tienda'||(o.status==='pagado'&&o.mode==='tienda')),pagar=A_.filter(o=>o.status==='completado'&&!o.paid);
 const head=o=>`${oPic(o,'sm')}<span><b>${esc(C(o.card).name)}</b> <span class="meta">· ${money(o.price)}</span><span class="meta" style="display:block">Compra ${nm(o.buyer)} · vende ${nm(o.seller)}</span>`;
 return `<div class="sh-h"><h2>Panel de pagos</h2>${xbtn}</div>
<div class="panel"><h3>Tu Yappy para recibir pagos</h3><p class="meta">Los compradores le envían el dinero a este número.</p>
<label class="meta" for="ay">Número de Yappy</label><input class="in" id="ay" value="${esc(AJ.yappy)}" placeholder="6000-0000" inputmode="tel">
<label class="meta" for="an2" style="display:block;margin-top:8px">Nombre que ven en Yappy</label><input class="in" id="an2" value="${esc(AJ.yappy_nombre)}">
<button class="btn p w" data-act="ajsave">Guardar</button></div>
<p class="grp c">Pagos por confirmar (${conf.length})</p>
<p class="meta">Abre tu Yappy y busca un pago con este monto, referencia y nombre.</p>
<div class="list">${conf.map(o=>`<div class="li st al">${head(o)}<span class="meta" style="display:block">Ref. <b>${esc(o.ref)}</b> · ${esc(o.nombre)}</span></span><span class="row" style="justify-content:flex-end"><button class="btn s p" data-act="aok" data-id="${o.id}">Llegó</button><button class="btn s g" data-act="ano" data-id="${o.id}">No llegó</button></span></div>`).join('')||'<p class="sub">Nada por confirmar.</p>'}</div>
<p class="grp">Entregas en tienda (${tienda.length})</p>
<p class="meta">Cuando el comprador retire, escribe el código que te muestra.</p>
<div class="list">${tienda.map(o=>`<div class="li st al">${head(o)}<span class="meta" style="display:block">${esc(P(o.point).name)} · ${o.status==='pagado'?'el vendedor aún no la deja':'ya está en la tienda'}</span></span><span class="row" style="justify-content:flex-end">${o.status==='pagado'?`<button class="btn s" data-act="odrop" data-id="${o.id}">Ya llegó</button>`:`<input class="in" id="ac-${o.id}" inputmode="numeric" maxlength="4" placeholder="Código" aria-label="Código del comprador" style="width:96px;min-height:40px"><button class="btn s p" data-act="acode" data-id="${o.id}">Entregar</button>`}</span></div>`).join('')||'<p class="sub">No hay cartas en tiendas.</p>'}</div>
<p class="grp">Por pagar a vendedores (${pagar.length})</p>
<div class="list">${pagar.map(o=>{const y=COBROS[o.sellerId];return `<div class="li st al">${head(o)}<span class="meta" style="display:block">Enviar <b>${money(o.price-o.fee)}</b> ${y?`al Yappy <b>${esc(y)}</b>`:'· <span style="color:var(--co)">aún no puso su Yappy</span>'}</span></span><button class="btn s p" data-act="apaid" data-id="${o.id}" ${y?'':'disabled'}>Ya le pagué</button></div>`}).join('')||'<p class="sub">No le debes nada a nadie.</p>'}</div>
<p class="meta" style="margin-top:16px">Ganancia por comisiones en ventas completadas: <b>${money(sum(A_.filter(o=>o.status==='completado').map(o=>o.fee)))}</b></p>`}
async function saveAjustes(){const y=$('#ay').value.trim(),n=$('#an2').value.trim()||'Tradea';
 if(y.replace(/\D/g,'').length<7){toast('Escribe tu número de Yappy completo');$('#ay').focus();return}
 // .select() devuelve las filas cambiadas: si viene vacío, la base de datos no dejó guardar
 const {data,error}=await sb.from('ajustes').update({yappy:y,yappy_nombre:n}).eq('id',1).select();
 if(error){toast('No se pudo guardar: '+error.message);return}
 if(!data||!data.length){toast('No se guardó: esta cuenta no es la de administrador.');return}
 AJ=data[0];toast('Guardado. Los pagos ya están activos.');refreshSheet()}
async function saveMyYappy(){const y=$('#myy').value.trim();if(y.replace(/\D/g,'').length<7){toast('Escribe un número de Yappy válido');return}
 const {error}=await sb.from('cobros').upsert({user_id:ME.id,yappy:y,updated_at:new Date().toISOString()});if(error){toast('No se pudo guardar: '+error.message);return}MYY=y;toast('Listo. Ahí te enviaremos el dinero de tus ventas.');render()}
