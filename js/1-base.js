// Tradea · Datos base, catálogo (TCGdex) y utilidades
const IC={search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21a2 2 0 0 0 4 0"/>',home:'<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',cards:'<rect x="3" y="6" width="12" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',swap:'<path d="M7 4 3 8l4 4"/><path d="M3 8h14"/><path d="m17 20 4-4-4-4"/><path d="M21 16H7"/>',trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 5 5 9-10"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',bag:'<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',heart:'<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',chev:'<path d="m9 6 6 6-6 6"/>',cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',send:'<path d="M4 12 20 4l-6 16-3-7z"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const chev=ic('chev').replace('<svg','<svg class="chev"');
const CAT=[{id:'sv03-223',name:'Charizard ex',set:'Obsidian Flames',num:'223',img:'https://assets.tcgdex.net/en/sv/sv03/223',ref:85,full:false},{id:'sv08-238',name:'Pikachu ex',set:'Surging Sparks',num:'238',img:'https://assets.tcgdex.net/en/sv/sv08/238',ref:205,full:false},{id:'sv08.5-161',name:'Umbreon ex',set:'Prismatic Evolutions',num:'161',img:'https://assets.tcgdex.net/en/sv/sv08.5/161',ref:1106,full:false},{id:'sv03.5-205',name:'Mew ex',set:'151',num:'205',img:'https://assets.tcgdex.net/en/sv/sv03.5/205',ref:23,full:false},{id:'sv01-245',name:'Gardevoir ex',set:'Scarlet & Violet',num:'245',img:'https://assets.tcgdex.net/en/sv/sv01/245',ref:55,full:false},{id:'sv01-244',name:'Miraidon ex',set:'Scarlet & Violet',num:'244',img:'https://assets.tcgdex.net/en/sv/sv01/244',ref:18,full:false},{id:'sv02-269',name:'Iono',set:'Paldea Evolved',num:'269',img:'https://assets.tcgdex.net/en/sv/sv02/269',ref:42,full:false},{id:'sv02-203',name:'Magikarp',set:'Paldea Evolved',num:'203',img:'https://assets.tcgdex.net/en/sv/sv02/203',ref:291,full:false},{id:'swsh12-186',name:'Lugia V',set:'Silver Tempest',num:'186',img:'https://assets.tcgdex.net/en/swsh/swsh12/186',ref:411,full:false},{id:'swsh11-186',name:'Giratina V',set:'Lost Origin',num:'186',img:'https://assets.tcgdex.net/en/swsh/swsh11/186',ref:744,full:false},{id:'swsh7-215',name:'Umbreon VMAX',set:'Evolving Skies',num:'215',img:'https://assets.tcgdex.net/en/swsh/swsh7/215',ref:2089,full:false},{id:'swsh7-218',name:'Rayquaza VMAX',set:'Evolving Skies',num:'218',img:'https://assets.tcgdex.net/en/swsh/swsh7/218',ref:1054,full:false},{id:'sv06-214',name:'Greninja ex',set:'Twilight Masquerade',num:'214',img:'https://assets.tcgdex.net/en/sv/sv06/214',ref:222,full:false},{id:'sv08.5-156',name:'Sylveon ex',set:'Prismatic Evolutions',num:'156',img:'https://assets.tcgdex.net/en/sv/sv08.5/156',ref:354,full:false},{id:'sv08.5-155',name:'Espeon ex',set:'Prismatic Evolutions',num:'155',img:'https://assets.tcgdex.net/en/sv/sv08.5/155',ref:201,full:false},{id:'sv08-239',name:'Latias ex',set:'Surging Sparks',num:'239',img:'https://assets.tcgdex.net/en/sv/sv08/239',ref:152,full:false},{id:'sv03.5-199',name:'Charizard ex',set:'151',num:'199',img:'https://assets.tcgdex.net/en/sv/sv03.5/199',ref:286,full:false},{id:'sv03.5-200',name:'Blastoise ex',set:'151',num:'200',img:'https://assets.tcgdex.net/en/sv/sv03.5/200',ref:105,full:false},{id:'sv08-057',name:'Pikachu ex',set:'Surging Sparks',num:'057',img:'https://assets.tcgdex.net/en/sv/sv08/057',ref:4.37,full:false},{id:'sv01-081',name:'Miraidon ex',set:'Scarlet & Violet',num:'081',img:'https://assets.tcgdex.net/en/sv/sv01/081',ref:0.57,full:false}];
let USERS={me:{id:'me',name:'Tú',rating:5,n:0},demo:{id:'demo',name:'Comprador de prueba',rating:5,n:0}};
const PTS=[{id:'p1',name:'Tienda aliada en Albrook Mall',h:'lunes a sábado, de 10:00 a 20:00'},{id:'p2',name:'Tienda aliada en Multiplaza',h:'todos los días, de 10:00 a 21:00'},{id:'p3',name:'Tienda aliada en Los Pueblos',h:'martes a domingo, de 11:00 a 19:00'},{id:'p4',name:'Tienda aliada en Costa del Este',h:'lunes a sábado, de 12:00 a 20:00'},{id:'p5',name:'Tienda aliada en La Chorrera',h:'miércoles a domingo, de 12:00 a 19:00'}];
const FEE=0.06,KEY='tradea-v3';
const COND={NM:['Near Mint','Casi perfecta. Sin marcas visibles, como recién sacada del sobre.'],LP:['Lightly Played','Poco jugada. Desgaste leve en bordes o esquinas, solo visible de cerca.'],MP:['Moderately Played','Jugada. Desgaste visible en bordes, esquinas o rayones en la superficie.'],HP:['Heavily Played','Muy jugada. Mucho desgaste, marcas fuertes o doblez leve.'],DMG:['Damaged','Dañada. Rotura, doblez fuerte, agua o escritura.']};
const MULT={NM:1,LP:.85,MP:.7,HP:.5,DMG:.3};
const STAT={coleccion:'Guardada',venta:'En venta',cambio:'Para cambio',ambos:'Venta o cambio',reservada:'Vendida, por entregar',vendida:'Vendida'};
function seed(){
 const it=(id,card,owner,cond,status,price)=>({id,card,owner,cond,status,price:price||null,photos:[]});
 return {tab:'inicio',welcome:true,f:'todas',q:'',mine:'tengo',wallet:0,pass:false,draft:null,form:null,bmode:'tienda',tmode:'tienda',typed:{},
 items:[],
 wish:{me:[]},
 orders:[],
 trades:[],
 chats:[],
 notes:[{t:'Bienvenido a Tradea. Agrega tus cartas desde el catálogo.',r:false}],
 rk:{pot:{ins:186,pases:96,patro:300,ventas:54},players:[['Luis P.',412,9],['Ana M.',388,10],['Kevin C.',352,8],['Mariela S.',301,7],['Jorge A.',287,9],['Carlos R.',240,6],['Daniela F.',198,5],['Ricardo H.',176,6],['Valeria T.',150,4],['Andrés L.',122,5],['Sofía G.',96,3]].map(([n,p,t])=>({n,p,t})),
 tour:[{id:'r1',name:'Liga semanal',pt:'p1',date:'sábado 5 de diciembre',fee:8,done:false},{id:'r2',name:'Copa de diciembre',pt:'p2',date:'sábado 12 de diciembre',fee:10,done:false},{id:'r3',name:'Torneo de fin de año',pt:'p3',date:'domingo 13 de diciembre',fee:10,done:false}]}};
}
let S;
try{S=JSON.parse(localStorage.getItem(KEY))||seed()}catch(e){S=seed()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:Number(n)%1?2:0,maximumFractionDigits:2});
let CACHE={};try{CACHE=JSON.parse(localStorage.getItem('tradea-cat'))||{}}catch(e){}
CAT.forEach(c=>{if(!CACHE[c.id])CACHE[c.id]=c});
let SETS={};try{SETS=JSON.parse(localStorage.getItem('tradea-sets'))||{}}catch(e){}
const saveCat=()=>{try{localStorage.setItem('tradea-cat',JSON.stringify(CACHE))}catch(e){}};
const API='https://api.tcgdex.net/v2/en';
const pocket=x=>/^(A\d|B\d|P-A)/i.test(x.id)||/\/tcgp\//.test(x.image||'');
const setOf=id=>id.slice(0,id.lastIndexOf('-'));
const fromBrief=b=>{const o=CACHE[b.id]||{id:b.id,ref:null,full:false};o.name=b.name;o.num=b.localId;o.img=b.image||o.img||null;o.set=o.set||SETS[setOf(b.id)]||setOf(b.id);CACHE[b.id]=o;return o};
const getJ=async u=>{const r=await fetch(API+u);if(!r.ok)throw new Error(r.status);return r.json()};
function market(o){if(!o||typeof o!=='object')return null;if(Array.isArray(o)){for(const v of o){const r=market(v);if(r)return r}return null}if(o.marketPrice)return o.marketPrice;for(const k in o){const r=market(o[k]);if(r)return r}return null}
async function ensureDetail(id){const c=CACHE[id];if(c&&c.full)return c;try{const d=await getJ('/cards/'+encodeURIComponent(id));const o=fromBrief(d);o.set=d.set&&d.set.name||o.set;o.rar=d.rarity||'';const m=market(d.variants_detailed)||market(d.pricing);if(m)o.ref=Math.round(m*100)/100;o.full=true;saveCat();return o}catch(e){return CACHE[id]}}
async function loadSets(){if(Object.keys(SETS).length)return;try{const d=await getJ('/sets');d.filter(x=>!pocket(x)).forEach(x=>SETS[x.id]=x.name);try{localStorage.setItem('tradea-sets',JSON.stringify(SETS))}catch(e){}}catch(e){}}
const C=id=>CACHE[id]||{id,name:id,set:'',num:'',img:null,ref:null},U=id=>USERS[id]||{id,name:'Usuario',rating:5,n:0},I=id=>S.items.find(x=>x.id===id),P=id=>PTS.find(p=>p.id===id);
const uid=p=>p+Math.random().toString(36).slice(2,8);
const code4=()=>String(1000+Math.floor(Math.random()*9000));
const sum=a=>a.reduce((x,y)=>x+y,0);
const tradable=it=>it.status==='cambio'||it.status==='ambos';
const forSale=it=>it.status==='venta'||it.status==='ambos';
const listed=it=>['venta','cambio','ambos'].includes(it.status);
const val=it=>Math.round((C(it.card).ref||it.price||0)*MULT[it.cond]);
const net=p=>Math.round(p*(1-FEE)*100)/100;
const notify=t=>S.notes.unshift({t,r:false});
const ini=n=>n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
const xbtn=`<button class="ib" data-act="close" aria-label="Cerrar">${ic('x')}</button>`;
const art=(c,cls='',big)=>c.img?`<div class="art pic ${cls}"><img src="${esc(c.img)}/${big?'high':'low'}.webp" loading="lazy" alt="${esc(c.name)}" onerror="imgFail(this)"><span class="an">${esc(c.name)}</span></div>`:`<div class="art t-colorless ${cls}" aria-hidden="true"><span class="an">${esc(c.name)}</span><span class="gl"></span></div>`;
// Si la imagen .webp falla, prueba la .png; si también falla, muestra el nombre
const imgFail=el=>{const s=el.getAttribute('src')||'';if(/\.webp$/.test(s)){el.src=s.replace(/\.webp$/,'.png');return}el.parentNode.classList.add('noimg');el.remove()};
const okSrc=s=>typeof s==='string'&&(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)||/^https:\/\/pamitfqqxvcannspenhb\.supabase\.co\/storage\/v1\/object\/public\/fotos\/[\w\-./%]+$/.test(s));
const pic=(it,cls='')=>{const p=(it.photos||[]).find(okSrc);return p?`<div class="ph ${cls}"><img src="${p}" alt="Foto de ${esc(C(it.card).name)}"></div>`:art(C(it.card),cls)};
const condTag=k=>`<span class="tag k" title="${COND[k][0]}">${k}</span>`;
const prog=(labels,n)=>`<div class="prog">${labels.map((l,i)=>`<div class="${i<n?'d':''}"><span></span>${l}</div>`).join('')}</div>`;
const offersOf=id=>S.items.filter(it=>it.card===id&&it.owner!=='me'&&listed(it));
const cheapest=id=>offersOf(id).filter(forSale).sort((a,b)=>a.price-b.price)[0];
function pPanama(id,cond='NM'){const ps=offersOf(id).filter(it=>forSale(it)&&it.cond===cond).map(it=>it.price).sort((a,b)=>a-b);return ps.length?ps[Math.floor(ps.length/2)]:C(id).ref?Math.max(1,Math.round(C(id).ref*MULT[cond])):null}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('o');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('o'),2800)}
let cur=null;
function after(){const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight}
function openSheet(fn,arg){cur={fn,arg};const s=$('#sheet');s.innerHTML=fn(arg);s.classList.add('o');$('#scrim').classList.add('o');s.scrollTop=0;after();const f=s.querySelector('#msg')||s.querySelector('button,input,select');if(f)f.focus({preventScroll:true})}
function refreshSheet(){if(!cur)return;const s=$('#sheet'),y=s.scrollTop,foc=document.activeElement&&document.activeElement.id;s.innerHTML=cur.fn(cur.arg);s.scrollTop=y;after();if(foc==='msg'&&$('#msg'))$('#msg').focus()}
function closeSheet(){cur=null;$('#sheet').classList.remove('o');$('#scrim').classList.remove('o')}
