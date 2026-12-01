// Tradea · Acciones de los botones y arranque de la app
const A={
 tab:d=>{goTab(d.tab);if(d.tab==='mensajes'&&ME)loadChats().then(()=>{if(S.tab==='mensajes'&&!cur)render()})},
 amode:d=>{aMode=d.v;showAuth()},
 logout:async()=>{await sb.auth.signOut();showAuth()},
 savename:()=>saveName(),
 f:d=>{S.f=d.v;document.querySelectorAll('[data-act=f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.f));drawVentas()},
 mine:d=>{S.mine=d.v;render()},
 hidew:()=>{S.welcome=false;render()},
 focus:()=>{const q=$('#q');q.scrollIntoView({block:'center'});q.focus()},
 close:closeSheet,
 card:d=>{openSheet(sCard,d.id);ensureDetail(d.id).then(()=>{if(cur&&cur.fn===sCard&&cur.arg===d.id)refreshSheet()})},
 chat:d=>openChat(d.w,d.card),
 openchat:d=>{const h=S.chats.find(x=>x.id===d.id);openSheet(sChat,h.id);markRead(h);render()},
 qr:d=>sendMsg(d.id,d.t),
 wish:d=>toggleWish(d.id),
 add:d=>{if(d.card){S.form={card:d.card,status:d.st||'coleccion',cond:'NM',price:'',photos:[]};openSheet(sForm)}else{S.addSt=d.st||'coleccion';openSheet(sPick,'own')}},
 pickwish:()=>openSheet(sPick,'wish'),
 pick:async d=>{await ensureDetail(d.id);if(d.mode==='wish'){closeSheet();if(!S.wish.me.includes(d.id))await toggleWish(d.id)}else{const st=S.addSt||'coleccion';S.form={card:d.id,status:st,cond:'NM',price:st==='venta'?(pPanama(d.id)||''):'',photos:[]};openSheet(sForm)}},
 edit:d=>{const it=I(d.id);S.form={id:it.id,card:it.card,status:it.status,cond:it.cond,price:it.price||'',photos:[...(it.photos||[])]};openSheet(sForm)},
 fset:d=>{const f=S.form;if(d.k==='status'){f.status=d.v;if(d.v==='venta'&&!f.price)f.price=pPanama(f.card,f.cond)||''}else f[d.k]=d.v;refreshSheet()},
 rmph:d=>{S.form.photos.splice(Number(d.i),1);refreshSheet()},
 fsave:()=>saveItem(),
 fdel:()=>delItem(),
 buy:d=>{S.bmode='tienda';openSheet(sBuy,d.id)},
 bmode:d=>{S.bmode=d.v;refreshSheet()},
 pay:d=>doPay(d.id),
 order:d=>openSheet(sOrder,d.id),
 ocancel:d=>{if(confirm('¿Cancelar esta compra? Si ya pagaste, te devolvemos el dinero.'))rpc('cancelar_orden',{p_order:d.id,p_nota:'La cancelaste tú.'},'Compra cancelada')},
 orecv:d=>{if(confirm('¿Ya tienes la carta y está como se describió? Al confirmar se le paga al vendedor.'))rpc('confirmar_recibido',{p_order:d.id},'¡Listo! La carta ya es tuya.')},
 ocode:d=>{const v=$('#cd').value.trim();if(!/^\d{4}$/.test(v)){toast('El código tiene 4 números');return}rpc('confirmar_entrega',{p_order:d.id,p_code:v},'¡Venta completada!')},
 odrop:d=>rpc('dejar_en_tienda',{p_order:d.id},'Listo. Le avisamos al comprador.'),
 admin:()=>openSheet(sAdmin),
 ajsave:()=>saveAjustes(),
 myysave:()=>saveMyYappy(),
 aok:d=>rpc('confirmar_pago',{p_order:d.id},'Pago confirmado'),
 ano:d=>{if(confirm('¿Marcar que el pago no llegó? La compra se cancela y la carta vuelve a la venta.'))rpc('cancelar_orden',{p_order:d.id,p_nota:'No encontramos tu pago en Yappy. Si pagaste, escríbenos.'},'Compra cancelada')},
 acode:d=>{const v=$('#ac-'+d.id).value.trim();if(!/^\d{4}$/.test(v)){toast('El código tiene 4 números');return}rpc('confirmar_entrega',{p_order:d.id,p_code:v},'Entregada')},
 apaid:d=>{if(confirm('¿Ya le enviaste el dinero por Yappy al vendedor?'))rpc('marcar_pagado_vendedor',{p_order:d.id},'Marcado como pagado')},
 propose:d=>{S.draft={to:d.to||null,get:d.gets?d.gets.split(',').filter(Boolean):[],give:d.gives?d.gives.split(',').filter(Boolean):[],comp:true,step:1};if(S.draft.to&&S.draft.get.length)S.draft.step=S.draft.give.length?3:2;openSheet(sPropose)},
 tpick:d=>{const it=I(d.id);S.draft.to=it.owner;S.draft.get=[it.id];S.draft.give=[];S.draft.step=2;refreshSheet();$('#sheet').scrollTop=0},
 who:d=>{S.draft.to=d.id||null;S.draft.get=[];S.draft.give=[];S.draft.step=1;refreshSheet()},
 step:d=>{S.draft.step=Number(d.v);refreshSheet();$('#sheet').scrollTop=0},
 tog:d=>{const a=S.draft[d.side],i=a.indexOf(d.id);if(i>=0)a.splice(i,1);else a.push(d.id);refreshSheet()},
 send:()=>{const d=S.draft,diff=sum(d.get.map(i=>val(I(i))))-sum(d.give.map(i=>val(I(i)))),t={id:uid('t'),from:'me',to:d.to,give:[...d.give],get:[...d.get],cash:d.comp?diff:0,status:'propuesto',mode:null,point:null,codes:null,ok:{me:false,them:false},rated:0};S.trades.unshift(t);notify(`Le enviaste una propuesta de cambio a ${U(d.to).name}.`);render();openSheet(sTrade,t.id)},
 trade:d=>{S.tmode='tienda';openSheet(sTrade,d.id)},
 tmode:d=>{S.tmode=d.v;refreshSheet()},
 tsim:d=>{const t=S.trades.find(x=>x.id===d.id),v=tView(t);if(d.k==='acc'){t.status='aceptado';notify(v.mine?`${v.other.name} aceptó tu cambio.`:`Aceptaste el cambio con ${v.other.name}.`)}if(d.k==='rej')t.status='rechazado';if(d.k==='ok'){t.ok.them=true;if(t.ok.me)finishTrade(t)}render();refreshSheet()},
 tpoint:d=>{const t=S.trades.find(x=>x.id===d.id);t.mode=S.tmode;t.point=t.mode==='tienda'?$('#tp').value:null;t.codes={me:code4(),them:code4()};t.status='en_punto';if(t.mode==='persona'){const v=tView(t),h=chatFor(v.other.id,v.get[0].card);h.msgs.push({f:'sys',t:'Aceptaron el cambio en persona. Acuerden aquí dónde y cuándo se ven.'})}render();refreshSheet()},
 tpeek:d=>{const t=S.trades.find(x=>x.id===d.id);$('#peek').innerHTML=`<p>Código de ${esc(tView(t).other.name)}: <span class="code">${t.codes.them}</span></p>`},
 tenter:d=>{const t=S.trades.find(x=>x.id===d.id);if($('#tc').value.trim()!==t.codes.them){toast('Ese código no coincide');return}t.ok.me=true;if(t.ok.them)finishTrade(t);render();refreshSheet()},
 counter:d=>{const t=S.trades.find(x=>x.id===d.id),v=tView(t);t.status='contra';S.draft={to:v.other.id,get:v.get.map(i=>i.id),give:v.give.map(i=>i.id),comp:true,step:1};render();openSheet(sPropose)},
 rate:d=>{const o=S.trades.find(x=>x.id===d.id);o.rated=Number(d.v);toast('Gracias por calificar');render();refreshSheet()},
 pass:()=>{S.pass=true;S.rk.pot.pases+=3;if(!S.rk.players.some(p=>p.n==='Tú'))S.rk.players.push({n:'Tú',p:0,t:0});notify('Ya estás en el ranking. $3 se sumaron al premio.');toast('Ya estás en el ranking');render()},
 result:d=>openSheet(sResult,d.id),
 saveres:d=>{const t=S.rk.tour.find(x=>x.id===d.id),np=Math.max(4,Number($('#np').value)||4),m=np>=32?2:np>=16?1.5:1,pts=[50,40,30,30],sel=[0,1,2,3].map(i=>$('#rp'+i).value);if(new Set(sel).size<4){toast('Hay un jugador repetido');return}
  sel.forEach((n,i)=>{const p=S.rk.players.find(x=>x.n===n);p.p+=Math.round(pts[i]*m);p.t+=1});S.rk.pot.ins+=np*2;t.done=true;notify(`Se cargaron los resultados de ${t.name}. El premio sumó ${money(np*2)}.`);closeSheet();render()},
 notes:()=>{openSheet(sNotes);S.notes.forEach(n=>n.r=true);render()},
 reset:()=>{S=seed();closeSheet();goTab('inicio');toast('Demo reiniciada')}
};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled)return;const f=A[el.dataset.act];if(f){e.preventDefault();f(el.dataset)}});
document.addEventListener('submit',e=>{if(e.target.id==='aform'){e.preventDefault();authSubmit();return}const f=e.target.closest('form[data-chat]');if(!f)return;e.preventDefault();sendMsg(f.dataset.chat,$('#msg').value)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){S.q=t.value;drawGrid()}if(t.id==='cq')$('#pk').innerHTML=pickList(t.value,t.dataset.mode);if(t.id==='tq')$('#tk').innerHTML=tradeFind(t.value);if(t.id==='msg'&&cur)S.typed[cur.arg]=t.value;if(t.id==='fp'&&S.form){S.form.price=t.value;const n=Number(t.value);$('#fn').textContent=(n>0?`Recibes ${money(net(n))} después de la comisión de 6 %. `:'')+(pPanama(S.form.card,S.form.cond)?`Precio sugerido en ${S.form.cond}: ${money(pPanama(S.form.card,S.form.cond))}.`:'')}});
document.addEventListener('change',async e=>{const t=e.target;if(t.id==='fa'&&S.form){S.form.status=t.checked?'ambos':'venta'}if(t.id==='comp'&&S.draft){S.draft.comp=t.checked}
 if(t.id==='fph'&&S.form){const fs=[...t.files].slice(0,3-S.form.photos.length);for(const f of fs){const d=await shrink(f);if(okSrc(d))S.form.photos.push(d)}if(!fs.length)return;refreshSheet();toast(fs.length===1?'Foto agregada':'Fotos agregadas')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur)closeSheet()});
const fromHash=()=>{const h=location.hash.slice(1);if(V[h])S.tab=h};
addEventListener('hashchange',()=>{fromHash();render()});
fromHash();boot();
