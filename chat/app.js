/* ══════════════════════════════════════════════════════════════════════════
   PROPTICANTE · el motor del emulador
     1 · UNA sola conversación que no se borra: se usa una herramienta tras
         otra, como en un WhatsApp de verdad.
     2 · nada que WhatsApp no permita: texto, foto, video, PDF, audio, botones
         de respuesta y mensaje de lista. Si no se puede mandar por WhatsApp,
         no está acá.
     3 · toda herramienta que trabaja sobre una propiedad pregunta primero
         en cuál, y siempre deja «Agregar nueva propiedad» al final.
     4 · dos modos: PILOTO AUTOMÁTICO (corre el recorrido entero solo) y
         MANUAL (no se mueve nada hasta que la persona toca).
   ══════════════════════════════════════════════════════════════════════════ */
(() => {
'use strict';

const $  = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const ico = (n,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24"><use href="#${n}"/></svg>`;
const dormir = ms => new Promise(r=>setTimeout(r,ms));
const hora = ()=>{const d=new Date();return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');};
const CARA = `<img src="propti.png?v=202612162040" alt="Propticante">`;
const API = location.hostname === 'propticante.isdo.pe'
  ? '/api/chat' : 'https://propticante.isdo.pe/api/chat';
const LETRAS = 'ABCDEFGHIJ';

let corrida = 0, ultimo = null, esperandoBoton = null, adjunto = null;
let MODO = 'manual', autoVivo = 0;
const entregas = [], pedidos = [], historial = [];

const herr = id => HERRAMIENTAS.find(h => h.id === id);
const paso = id => PASOS.find(p => p.id === id);
const ficha = id => herr(id) || paso(id);
const activa = () => casa(ESTADO.activa) || casa(ESTADO.cargadas[0]);

/* El BrokerBook es la pagina publica del agente: no una web mas, un perfil
   que el otro puede VERIFICAR. Va como enlace que se toca y abre el de
   verdad. La web propia existe aparte, para quien ademas la pida. */
const BROKERBOOK = `<a href="../brokerbook/" target="_blank" rel="noopener"><b>tu BrokerBook</b></a>`;

/* Si en lo que escribio nombra una propiedad, se fija cual ANTES de rutear.
   Asi "ahora una valuacion de la misma" ya no vuelve a preguntar en cual. */
function recuerdaPropiedad(txt){
  const t = (txt || '').toLowerCase();
  for (const c of CASAS){
    if (!ESTADO.cargadas.includes(c.id)) continue;
    if (t.includes(c.nombre.toLowerCase()) || t.includes(c.id.toLowerCase())){
      ESTADO.activa = c.id; return;
    }
  }
}

/* ════════════════════ 1 · la conversación ════════════════════ */
const conversa = document.createElement('div');
conversa.className = 'conversa';
conversa.innerHTML = `
  <div class="ch-cabeza">
    <span class="volver">${ico('i-volver')}</span>
    <span class="cara">${CARA}</span>
    <div class="quien">
      <b>Propticante<svg class="verificado" viewBox="0 0 24 24"><use href="#i-verificado"/></svg></b>
      <span class="vivo" id="estado-bot">en línea</span>
    </div>
    <span class="util">${ico('i-video')}${ico('i-fono')}${ico('i-buscar')}${ico('i-mas')}</span>
  </div>
  <div class="ch-cuerpo" id="cuerpo"></div>
  <div class="adjunto" id="adjunto" hidden></div>
  <div class="ch-pie">
    <span class="ico">${ico('i-emoji')}</span>
    <span class="ico clip" id="bt-clip" title="Adjuntar">${ico('i-clip')}</span>
    <div class="campo"><input id="entrada" placeholder="Escribe un mensaje" autocomplete="off" spellcheck="false"></div>
    <button class="enviar" id="enviar" aria-label="Enviar">${ico('i-enviar')}</button>
  </div>`;
const cuerpo = $('#cuerpo', conversa), entrada = $('#entrada', conversa);

/* ════════════════════ 2 · piezas de mensaje ════════════════════ */
const pie = mio => `<span class="pie">${hora()}${
  mio?'<svg class="leido" viewBox="0 0 18 13"><use href="#i-tic2"/></svg>':''}</span>`;

function hazMedia(m){
  if (m.tipo !== 'video') return `<span class="lienzo"><img src="${m.src}" alt="" loading="lazy"></span>`;
  const id = 'v'+Math.random().toString(36).slice(2,8);
  return `<span class="lienzo">
    <video id="${id}" ${m.cuadrado?'style="aspect-ratio:1/1;object-fit:cover"':''}
           src="${m.src}" playsinline preload="metadata" muted></video>
    <span class="play" data-reproduce="${id}"><i>${ico('i-play')}</i></span>
    ${m.sello?`<span class="sello">${ico('i-video')}${m.sello}</span>`:''}</span>`;
}

function hazFotos(l){
  if (l.length === 1) return `<span class="lienzo"><img src="${l[0]}" alt="" loading="lazy"></span>`;
  const n = Math.min(l.length,4), resto = l.length-n;
  return `<span class="lienzo" style="display:grid;grid-template-columns:1fr 1fr;gap:3px;background:transparent">${
    l.slice(0,n).map((s,i)=>`<span style="position:relative;overflow:hidden;border-radius:4px;aspect-ratio:1/1">
      <img src="${s}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block">
      ${(i===n-1&&resto>0)?`<span style="position:absolute;inset:0;background:rgba(8,12,36,.55);display:grid;place-items:center;color:#fff;font-size:1.2rem;font-weight:700">+${resto}</span>`:''}
    </span>`).join('')}</span>`;
}

/* el documento: si tiene url, se abre de verdad */
const hazDoc = d => `<${d.url?'a':'span'} class="doc" ${d.url?`href="${d.url}" target="_blank" rel="noopener"`:''}>
  <span class="hoja" style="color:#D93A32">${ico('i-doc')}<b>${d.tipo||'PDF'}</b></span>
  <span class="q"><b>${d.nombre}</b><span>${d.paginas?d.paginas+(d.paginas>1?' páginas · ':' página · '):''}${d.peso||''}${d.url?' · se abre':''}</span></span>
  <span class="baja">${ico('i-bajar')}</span></${d.url?'a':'span'}>`;

function hazVoz(v){
  const barras = Array.from({length:28},(_,i)=>
    `<i style="height:${5+Math.round(14*Math.abs(Math.sin(i*1.7)))}px"></i>`).join('');
  return `<span class="voz"><span class="bot">${ico('i-play')}</span>
    <span class="onda">${barras}</span><span class="dur">${v.dur}</span></span>`;
}

/* la cartera dentro de una burbuja: las propiedades cargadas, de verdad */
const hazCartera = () => `<span class="cartera-chat">${ESTADO.cargadas.map(id => {
  const c = casa(id);
  return `<span class="p"><img src="${c.minis[0]}" alt="">
    <span><b>${c.titulo}</b><span>${c.zona} · ${c.terreno} · ${c.precio}</span></span></span>`;
}).join('')}</span>`;

const hazLista = l => `<span class="wbtn-lista"><button type="button" data-lista='${
  JSON.stringify(l).replace(/'/g,'&#39;')}'>${ico('i-lista')}${l.boton}</button></span>`;

const hazBotones = bs => `<span class="wlista">${bs.map((b,i)=>
  `<button type="button" data-boton="${i}" ${b.apagado?'disabled':''}>${ico('i-flecha')}${b.txt}${
    b.nota?` <span class="pastilla gris" style="margin-left:auto">${b.nota}</span>`:''}</button>`).join('')}</span>`;

/* ════════════════════ 3 · la hoja de opciones ════════════════════ */
function abreHoja(def){
  cierraHoja();
  let secciones;
  if (def.props){                                   // ¿en qué propiedad trabajamos?
    secciones = [{t:'Tus propiedades', filas: ESTADO.cargadas.map(id => {
      const c = casa(id);
      return {id:'prop/'+def.herr+'/'+id, n:c.titulo, d:`${c.zona} · ${c.terreno} · ${c.precio}`};
    })}, {t:'', filas:[{id:'nueva/'+def.herr, n:'➕  Agregar nueva propiedad',
        d:'Mándame fotos y un audio, yo armo la ficha'}]}];
  } else if (def.herr){                             // el submenú de una herramienta
    const h = herr(def.herr);
    secciones = [{t:`${h.e} ${h.n}`, filas: h.sub.map(s => ({id:h.id+'/'+s.id, n:s.n, d:s.d}))}];
    const extra = [];
    if (h.datos && ESTADO.cargadas.length)
      extra.push({id:'cambiar/'+h.id, n:'🔄  Cambiar de propiedad',
        d:`Ahora estás en ${activa() ? activa().titulo : '—'}`});
    extra.push({id:'MENU', n:'🧰  Ver todas las herramientas', d:'Volver al menú principal'});
    secciones.push({t:'', filas:extra});
  } else {                                          // el menú principal
    const libres = HERRAMIENTAS.filter(x => !x.datos || ESTADO.cargadas.length);
    const presos = HERRAMIENTAS.filter(x =>  x.datos && !ESTADO.cargadas.length);
    secciones = [{t:'Herramientas', filas: libres.map(x => ({id:x.id, n:`${x.e}  ${x.n}`, d:x.q}))}];
    if (presos.length) secciones.push({t:'Necesitan una propiedad cargada',
      filas: presos.map(x => ({id:x.id, n:`${x.e}  ${x.n}`, d:x.q, preso:true}))});

  }
  const fondo = document.createElement('div');
  fondo.className = 'hoja-fondo';
  fondo.innerHTML = `<div class="hoja">
    <span class="asa"></span>
    <div class="titulo"><b>${def.titulo||'Herramientas'}</b><span class="x">${ico('i-cerrar')}</span></div>
    <div class="rollo">${secciones.map(s => `
      ${s.t?`<div class="seccion">${s.t}</div>`:'<div style="height:8px"></div>'}
      ${s.filas.map(f => `<div class="fila" data-fila="${f.id}" data-txt="${f.n.trim()}" ${f.preso?'data-preso="1"':''}>
        <span class="q"><b>${f.n}</b><span>${f.d}</span></span>
        <span class="radio"></span></div>`).join('')}`).join('')}</div></div>`;
  conversa.appendChild(fondo);
  fondo.addEventListener('click', e => { if (e.target === fondo) cierraHoja(); });
  $('.titulo .x', fondo).addEventListener('click', cierraHoja);
  $$('.fila', fondo).forEach(f => f.addEventListener('click', () => {
    cierraHoja();
    if (f.dataset.preso) return avisaPreso(f.dataset.txt);
    eligeDeLista(f.dataset.fila, f.dataset.txt);
  }));
  return fondo;
}
const cierraHoja = () => $$('.hoja-fondo', conversa).forEach(h => h.remove());

function eligeDeLista(id, txt){
  if (esperandoBoton) return resuelveBoton(txt);
  if (id === 'MENU') return muestraMenu(txt);
  if (id.startsWith('prop/')){
    const [, hId, cId] = id.split('/');
    ESTADO.activa = cId; pintaLista();
    pinta({de:'yo', txt});
    return abreSubmenu(hId, true);
  }
  if (id.startsWith('nueva/')) { pinta({de:'yo', txt:'Agregar nueva propiedad'});
    return correrSub('gestor','nueva'); }
  if (id.startsWith('cambiar/')) return pidePropiedad(id.split('/')[1], true);
  if (id.includes('/')){
    const [hId, sId] = id.split('/');
    pinta({de:'yo', txt});
    return correrSub(hId, sId);
  }
  if (herr(id)) return abreHerramienta(id, txt);
  escribeYRutea(txt);
}

async function avisaPreso(nombre){
  corrida++;
  pinta({de:'yo', txt:nombre});
  await dormir(450);
  const t = tecleando(); await dormir(1000); dejaDeTeclear(t);
  pinta({de:'bot', txt:`🔒 <b>${nombre.replace(/^\S+\s+/,'')}</b> trabaja sobre una propiedad tuya, y `+
    `todavía no tienes ninguna cargada. Súbeme una y se abre al toque.`,
    botones:[{txt:'Subir mi primera propiedad', va:'subir'}]});
}

/* ════════════════════ 4 · pintar un paso ════════════════════ */
function pinta(p){
  const mio = p.de === 'yo';
  let dentro = '', clases = p.llm ? 'llm' : '';

  if (p.media) { dentro += hazMedia(p.media); clases += ' media'; }
  if (p.fotos) { dentro += hazFotos(p.fotos); clases += ' media'; }
  if (p.doc)     dentro += hazDoc(p.doc);
  if (p.voz)     dentro += hazVoz(p.voz);

  if (p.txt) dentro += (clases.includes('media') ? `<span class="rotulo">${p.txt}</span>` : p.txt);
  if (p.cartera)    dentro += hazCartera();
  dentro += pie(mio);
  if (p.lista)   dentro += hazLista(p.lista);
  if (p.botones) dentro += hazBotones(p.botones);

  const b = document.createElement('div');
  b.className = 'glo ' + (mio?'sale':'entra') + (clases?' '+clases.trim():'');
  b.innerHTML = dentro;
  cuerpo.appendChild(b);
  abajo();

  if (p.txt) historial.push({role: mio?'user':'assistant',
    content: p.txt.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,600)});
  else if (p.voz)   historial.push({role:'user', content:'(mandó una nota de voz describiendo la propiedad)'});
  else if (p.fotos) historial.push({role:'user', content:'(mandó fotos de la propiedad)'});

  $$('[data-reproduce]', b).forEach(x => x.addEventListener('click', () => {
    const v = $('#'+x.dataset.reproduce, b); if (!v) return;
    x.remove(); v.setAttribute('controls',''); v.play().catch(()=>{});
  }));
  $$('[data-lista]', b).forEach(bt => bt.addEventListener('click',
    () => abreHoja(JSON.parse(bt.dataset.lista))));
  $$('[data-boton]', b).forEach(bt => bt.addEventListener('click', () => {
    const def = p.botones[+bt.dataset.boton];
    if (def.responde) return resuelveBoton(def.responde);
    if (def.herr) return abreHerramienta(def.herr);
    if (def.menu) return muestraMenu();
    if (def.va) return corre(def.va);
    if (def.sub) return correrSub(def.sub[0], def.sub[1]);
    escribeYRutea(def.txt);
  }));
  if (p.atajo) ofreceAtajo(p.atajo);

  if (p.entrega) anota(p.entrega);
  return b;
}

const abajo = () => cuerpo.scrollTop = cuerpo.scrollHeight;

function tecleando(){
  const t = document.createElement('div');
  t.className = 'tecleando'; t.innerHTML = '<i></i><i></i><i></i>';
  cuerpo.appendChild(t); abajo();
  $('#estado-bot', conversa).textContent = 'escribiendo…';
  return t;
}
const dejaDeTeclear = t => { t && t.remove(); $('#estado-bot', conversa).textContent = 'en línea'; };

/* ════════════════════ 5 · el reproductor ════════════════════ */
const resuelveBoton = txt => { if (esperandoBoton){ const f = esperandoBoton; esperandoBoton = null; f(txt); } };

/* En MANUAL espera sin límite: no se mueve nada hasta que la persona toca.
   En PILOTO elige solo, para que el recorrido avance. */
function esperaRespuesta(pordefecto){
  return new Promise(res => {
    esperandoBoton = res;
    if (MODO === 'auto')
      setTimeout(() => { if (esperandoBoton === res){ esperandoBoton = null; res(pordefecto); } }, 2200);
  });
}

async function reproduce(pasos){
  const mio = ++corrida;
  for (const p of (pasos||[])){
    if (mio !== corrida) return false;
    if (p.espera === 'boton'){
      const elegido = await esperaRespuesta(p.txt);
      if (mio !== corrida) return false;
      pinta({de:'yo', txt: elegido || p.txt});
      await dormir(380);
      continue;
    }
    if (p.teclea){
      await dormir(Math.min(480, p.teclea/3));
      if (mio !== corrida) return false;
      const t = tecleando();
      await dormir(p.teclea);
      dejaDeTeclear(t);
    } else {
      await dormir(p.pausa != null ? p.pausa : 440);
    }
    if (mio !== corrida) return false;
    pinta(p);
  }
  return true;
}

/* ════════════════════ 6 · herramientas, propiedad y submenús ════════════════════ */

async function abreHerramienta(id, texto){
  const h = herr(id);
  if (!h) return;
  if (h.datos && !ESTADO.cargadas.length) return avisaPreso(`${h.e} ${h.n}`);
  corrida++; ultimo = h;
  marcaLista(id); muestraExplicacion(h);
  if (texto) pinta({de:'yo', txt:texto});
  await dormir(360);

  const primera = !ESTADO.vistos.has(id);
  ESTADO.vistos.add(id);
  if (h.datos) return pidePropiedad(id, false, primera);
  return abreSubmenu(id, primera);
}

/* PROACTIVO: solo pregunta si de verdad hay duda. Con una sola propiedad, o
   con una ya elegida en esta conversación, da por hecho y ofrece cambiarla.
   Preguntar lo que ya se sabe es el error que más molesta en un chat. */
async function pidePropiedad(hId, cambiando, primera){
  const h = herr(hId);
  corrida++;
  if (!cambiando && (ESTADO.cargadas.length === 1 || ESTADO.activa)){
    const c = activa();
    if (ESTADO.cargadas.length === 1) ESTADO.activa = c.id;
    pintaLista();
    return abreSubmenu(hId, primera, c);
  }
  const ok = await reproduce([{de:'bot', teclea:700,
    txt: cambiando ? '¿A cuál nos cambiamos?' : '¿En cuál trabajamos? 🏠',
    lista:{boton:'Elegir propiedad', titulo:'Tus propiedades', herr:hId, props:true}}]);
  if (!ok) return;
  if (MODO === 'auto'){
    await dormir(1300);
    const c = activa(); if (!c) return;
    pinta({de:'yo', txt:c.titulo});
    await dormir(350);
    abreSubmenu(hId, false, c);
  }
}

/* Un solo mensaje: quién soy (si es la primera vez), sobre qué trabajo, y el menú. */
async function abreSubmenu(hId, primera, c){
  const h = herr(hId); if (!h) return;
  corrida++;
  c = c || (h.datos ? activa() : null);
  const partes = [];
  if (primera) partes.push(`${h.e} <b>${h.n}.</b> ${h.intro}`);
  if (c) partes.push(`Voy con <b>${c.titulo}</b>.`);
  partes.push(primera ? '¿Qué necesitas?' : `${primera?'':h.e+' '}¿Qué necesitas?`);
  await reproduce([{de:'bot', teclea: primera ? 1100 : 650,
    txt: partes.join('<br><br>'),
    lista:{boton:'Ver qué puedo hacer', titulo:h.n, herr:h.id}}]);
}

async function correrSub(hId, sId){
  const h = herr(hId); if (!h) return;
  const s = h.sub.find(x => x.id === sId); if (!s) return;
  corrida++; ultimo = h;
  marcaLista(hId); ESTADO.vistos.add(hId);
  if (s.propiedad && !ESTADO.cargadas.length) return avisaPreso(`${h.e} ${h.n}`);
  // las consultas del Experto van derecho al modelo, con la pregunta ya escrita
  if (s.consulta){
    pinta({de:'yo', txt:s.consulta});
    await dormir(420);
    await preguntaAlModelo(RESPALDO[sId]);
    await dormir(400);
    const u = cuerpo.querySelector('.glo.entra:last-of-type');
    if (u && !u.querySelector('.wlista')){
      const tmp = document.createElement('div');
      tmp.innerHTML = hazBotones([{txt:'Otra consulta'}, {txt:'Ver todas las herramientas'}]);
      const bl = tmp.firstElementChild; u.appendChild(bl);
      $$('[data-boton]', bl).forEach((bt,i) => bt.addEventListener('click',
        () => i === 0 ? abreHerramienta('experto') : muestraMenu()));
      abajo();
    }
    return;
  }
  await dormir(340);
  const ok = await reproduce(typeof s.pasos === 'function' ? s.pasos(activa()) : s.pasos);
  if (!ok) return;
  if (sId === 'nueva') return;                // ese flujo lo cierra el adjunto
  // los botones se cuelgan del ÚLTIMO mensaje, no de uno nuevo: menos globos
  const ult = cuerpo.querySelector('.glo.entra:last-of-type');
  if (ult && !ult.querySelector('.wlista')){
    const tmp = document.createElement('div');
    tmp.innerHTML = hazBotones([{txt:`Más de ${h.n}`}, {txt:'Ver todas las herramientas'}]);
    const bloque = tmp.firstElementChild;
    ult.appendChild(bloque);
    $$('[data-boton]', bloque).forEach((bt,i) => bt.addEventListener('click',
      () => i === 0 ? abreHerramienta(h.id) : muestraMenu()));
    abajo();
  }
}

function muestraMenu(texto){
  corrida++;
  if (texto) pinta({de:'yo', txt:texto});
  reproduce([{de:'bot', teclea:800, txt:'Estas son todas tus herramientas 🧰',
    lista:{boton:'Ver herramientas', titulo:'Herramientas'}}]);
}

async function corre(id, texto){
  const p = paso(id);
  if (!p) return herr(id) ? abreHerramienta(id, texto) : null;
  if (p.requiere === 'whatsapp' && !ESTADO.whatsapp) return corre('whatsapp');
  ultimo = p; corrida++;
  marcaLista(id); muestraExplicacion(p);
  if (p.pantalla === 'alta'){ vista('panel'); pintaAlta(p.paso); return; }
  if (vistaActual === 'panel') vista('movil');
  if (texto) pinta({de:'yo', txt:texto});
  await dormir(320);
  return reproduce(typeof p.pasos === 'function' ? p.pasos() : p.pasos);
}

/* ════════════════════ 7 · lo que la agente escribe ════════════════════ */
const pela = s => (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();

/* ── PREGUNTA ≠ PEDIDO ─────────────────────────────────────────────────
   El error más caro del asistente: alguien pregunta «¿se puede vender una
   casa hipotecada?» y se le abre el Analista Legal, porque el texto traía
   la palabra «hipoteca». Preguntar por el OFICIO no es pedir TRABAJO.

   La distinción no es interrogación o afirmación —«¿cuánto vale?» sí es
   trabajo— sino de QUÉ habla: de una propiedad suya, o del rubro.
   · consulta del oficio  → contesta el modelo, no se abre nada
   · pedido de trabajo    → se abre la herramienta
   Nombrar la herramienta en voz alta gana siempre: es una orden directa. */
const CONSULTA = [
  'se puede','se pueden','puedo','podria','podre','es recomendable','recomiendas','conviene',
  'me conviene','que pasa si','que hago si','que hago cuando','como hago','como se hace',
  'como manejo','como le digo','como le explico','como le planteo','que le digo','que tengo que',
  'tengo que','hay que','es legal','es obligatorio','es valido','es riesgoso','que riesgo',
  'es mejor','es cierto','es verdad','debo','deberia','sabes si','me explicas','explicame',
  'tiene sentido','vale la pena','que opinas','que me recomiendas','duda','pregunta'
];
const PEDIDO = [
  'hazme','haz ','hazlo','armame','arma ','generame','genera ','sacame','saca ','dame','damelo',
  'creame','crea ','necesito el','necesito la','necesito un','necesito una','quiero el','quiero la',
  'quiero un','quiero una','mandame','preparame','prepara ','redacta','escribeme','ponme','subelo',
  'subela','publicame','publica ','actualizame','muestrame','ensename','abreme','abre '
];
const esConsulta = t => CONSULTA.some(x => t.includes(x));
const esPedido   = t => PEDIDO.some(x => t.includes(x));

function rutea(texto){
  const t = pela(texto);
  if (['menu','opciones','ayuda','hola','buenas','volver','inicio','menu principal','herramientas'].includes(t))
    return 'MENU';
  if (/^[a-h]$/i.test(t)){
    const h = HERRAMIENTAS[LETRAS.indexOf(t.toUpperCase())];
    if (h) return h.id;
  }
  // nombrar la herramienta es una orden: gana sobre cualquier otra lectura
  for (const h of HERRAMIENTAS) if (t.includes(pela(h.n))) return h.id;
  // una consulta del oficio NO abre nada, por más que traiga una palabra clave
  if (esConsulta(t) && !esPedido(t)) return null;
  for (const [id, palabras] of ATAJOS)
    if (palabras.some(p => t.includes(pela(p)))) return id;
  return null;
}

function escribeYRutea(v){ entrada.value = v; manda(); }

async function manda(){
  const txt = entrada.value.trim();
  const conAdj = adjunto;
  if (!txt && !conAdj) return;
  entrada.value = '';
  if (esperandoBoton && !conAdj) return resuelveBoton(txt);

  corrida++;
  if (conAdj){ const q = conAdj.tipo, c = conAdj.casa; quitaAdjunto();
    return q === 'doc' ? mandaPartida(c) : subeLaPropiedad(txt, c); }
  pinta({de:'yo', txt});
  recuerdaPropiedad(txt);
  await dormir(360);

  const destino = rutea(txt);
  if (destino === 'MENU') return muestraMenu();
  if (herr(destino)) return abreHerramienta(destino);
  if (paso(destino)) return corre(destino);
  await preguntaAlModelo();
}

async function preguntaAlModelo(respaldo){
  const t = tecleando();
  let d = null;
  try {
    const r = await fetch(API, { method:'POST', headers:{'content-type':'application/json'},
      body: JSON.stringify({ sistema: sistemaLLM(), mensajes: historial.slice(-10) }) });
    d = await r.json();
  } catch (e) { /* abajo */ }
  dejaDeTeclear(t);
  if (!d || !d.texto)
    /* Sin modelo, el Experto responde con su respaldo escrito antes de admitir
       una caída: el demo no puede verse roto delante de un cliente. */
    return pinta({de:'bot', txt: respaldo ||
      'Se me cayó la conexión un segundo. Escribe <b>menú</b> y seguimos.'});

  const marca = d.texto.match(/::abrir:([a-z]+)(?::([A-Za-z0-9]+))?::/i);
  const limpio = d.texto.replace(/::abrir:[a-z]+(?::[A-Za-z0-9]+)?::/ig,'').trim()
    .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
    .replace(/(^|\s)\*([^*\n]+?)\*(?=\s|$|[.,;:!?])/g,'$1<b>$2</b>')
    .replace(/\n/g,'<br>');
  if (limpio) pinta({de:'bot', txt:limpio, llm:!d.freno});
  const ultimo = pela([...historial].reverse().find(m => m.role === 'user')?.content || '');
  if (marca && herr(marca[1]) && !(esConsulta(ultimo) && !esPedido(ultimo))){
    /* El modelo manda la propiedad pegada al id: ::abrir:precios:C006::
       Sin esto la herramienta volvia a preguntar "¿en cual trabajamos?"
       aunque ella acabara de decir "la misma".
       Y si lo ultimo que escribio era una CONSULTA, la marca se ignora:
       contestar una duda del oficio nunca debe abrirle un formulario. */
    const pid = (marca[2] || '').toUpperCase();
    if (pid && ESTADO.cargadas.includes(pid)) ESTADO.activa = pid;
    await dormir(650); abreHerramienta(marca[1]);
  }
}

/* ════════════════════ 8 · el 📎 y los atajos de carga ════════════════════ */
/* El atajo NO es parte del sistema: es una ayuda del emulador para que quien
   mira no tenga que escribir. Por eso vive FUERA del teléfono, en su propia
   barra, y se ve distinto a todo lo que manda Propticante. */
function ofreceAtajo(cual){
  const b = $('#atajo'); if (!b) return;
  b.hidden = false;
  /* Tres propiedades, tres botones a la vez. Y si el guion pide un DOCUMENTO
     (la partida registral), el atajo ofrece el documento, no las fotos. */
  if (cual === 'doc'){
    const c = activa() || CASAS[0];
    b.innerHTML = `<span class="et">Ayuda del emulador</span>
      <button type="button" data-ad="doc" data-casa="${c.id}">📄 Adjuntar la partida de ${c.nombre}</button>
      <span class="n">Te deja el documento listo; tú solo le das enviar</span>`;
  } else {
    const lista = cual === true ? CASAS : [casa(cual) || CASAS[0]];
    b.innerHTML = `<span class="et">Ayuda del emulador</span>`+
      lista.map((c,i) => `<button type="button" class="${i?'otro':''}" data-ad="fotos" data-casa="${c.id}"`+
        `>📎 6 fotos de ${c.nombre}</button>`).join('')+
      `<span class="n">Te deja el mensaje listo; tú solo le das enviar</span>`;
  }
  $$('button', b).forEach(bt => bt.addEventListener('click', () => {
    if (MODO === 'auto') cambiaModo('manual');
    ponAdjunto(bt.dataset.ad, bt.dataset.casa); escondeAtajo();
  }));
  $('#bt-clip', conversa)?.classList.add('late');
  setTimeout(() => $('#bt-clip', conversa)?.classList.remove('late'), 9000);
}
const escondeAtajo = () => { const b = $('#atajo'); if (b){ b.hidden = true; b.innerHTML = ''; } };

function abreAdjuntar(){
  cierraHoja();
  const porCargar = CASAS.filter(c => !ESTADO.cargadas.includes(c.id));
  const fotos = porCargar.length ? porCargar : CASAS;
  const fondo = document.createElement('div');
  fondo.className = 'hoja-fondo';
  fondo.innerHTML = `<div class="hoja">
    <span class="asa"></span>
    <div class="titulo"><b>Adjuntar</b><span class="x">${ico('i-cerrar')}</span></div>
    <div class="rollo">
      <div class="seccion">Galería</div>
      ${fotos.map(c => `<div class="fila" data-ad="fotos" data-casa="${c.id}">
        <span class="q"><b>🎨  6 fotos · ${c.titulo}</b><span>con su descripción ya escrita</span></span>
        <span class="radio"></span></div>`).join('')}
      <div class="seccion">Documento</div>
      ${CASAS.map(c => `<div class="fila" data-ad="doc" data-casa="${c.id}">
        <span class="q"><b>📄  Partida ${c.partida} · SUNARP</b>
        <span>la de ${c.nombre}, para que la revise</span></span><span class="radio"></span></div>`).join('')}
    </div></div>`;
  conversa.appendChild(fondo);
  fondo.addEventListener('click', e => { if (e.target === fondo) cierraHoja(); });
  $('.titulo .x', fondo).addEventListener('click', cierraHoja);
  $$('.fila', fondo).forEach(f => f.addEventListener('click', () => {
    cierraHoja();
    ponAdjunto(f.dataset.ad, f.dataset.casa);
  }));
  return fondo;
}

function ponAdjunto(tipo, casaId){
  adjunto = { tipo, casa: casaId };
  const caja = $('#adjunto', conversa);
  caja.hidden = false;
  if (tipo === 'fotos'){
    const c = casa(casaId);
    caja.innerHTML = `<span class="minis">${c.minis.slice(0,4).map(m=>`<img src="${m}" alt="">`).join('')}<i>+2</i></span>
      <span class="q"><b>6 fotos de ${c.nombre}</b><span>listas para enviar</span></span>
      <button class="x" id="bt-quitar">${ico('i-cerrar')}</button>`;
    entrada.value = ATAJOS_TEXTO[casaId] || '';
  } else {
    caja.innerHTML = `<span class="minis vz">${ico('i-doc')}</span>
      <span class="q"><b>Partida 12345678 · SUNARP.pdf</b><span>lista para enviar</span></span>
      <button class="x" id="bt-quitar">${ico('i-cerrar')}</button>`;
    entrada.value = 'me la revisas antes de la firma?';
  }
  $('#bt-quitar', caja).addEventListener('click', quitaAdjunto);
  if (MODO !== 'auto') entrada.focus();
  abajo();
}
function quitaAdjunto(){
  adjunto = null;
  const caja = $('#adjunto', conversa);
  caja.hidden = true; caja.innerHTML = '';
}

async function mandaPartida(casaId){
  const c = casa(casaId) || activa() || CASAS[0];
  pinta({de:'yo', doc:{nombre:`Partida ${c.partida} · SUNARP.pdf`, tipo:'PDF', paginas:1, peso:'88 kB',
    url:c.docs.partida}, txt:''});
  await dormir(400);
  pinta({de:'yo', txt:'me la revisas antes de la firma?'});
  ESTADO.activa = c.id; pintaLista();
  await dormir(500);
  const h = herr('legal'), sb = h.sub.find(x => x.id === 'titulos');
  ESTADO.vistos.add('legal'); marcaLista('legal'); muestraExplicacion(h);
  const pasos = sb.pasos(c).slice(2);   // ya mandó el PDF
  await reproduce(pasos);
  await dormir(450);
  pinta({de:'bot', txt:'¿Seguimos?', botones:[
    {txt:'Más de Analista Legal', herr:'legal'},
    {txt:'Ver todas las herramientas', menu:true}]});
}

async function subeLaPropiedad(txt, casaId){
  const c = casa(casaId) || CASAS[0];
  const primera = ESTADO.cargadas.length === 0;
  pinta({de:'yo', fotos:c.fotos, txt:''});
  await dormir(480);
  pinta({de:'yo', txt: txt || ATAJOS_TEXTO[c.id]});
  await dormir(560);
  const t = tecleando(); await dormir(1900); dejaDeTeclear(t);

  /* PROACTIVO: lo que ella acaba de mandar no se le pregunta de vuelta.
     Se lee, se guarda, se muestra lo entendido y el boton de corregir queda
     colgado del mismo globo. Antes esto costaba cinco globos y una pregunta. */
  if (!ESTADO.cargadas.includes(c.id)) ESTADO.cargadas.push(c.id);
  ESTADO.activa = c.id;
  if (primera) ESTADO.brokerbook = true;
  refrescaTodo();

  pinta({de:'bot', txt:
    'Lei todo y ya la guarde. ✅<br><br>'+
    `🏠 <b>${c.titulo}</b><br>${c.dir}<br>`+
    `Terreno <b>${c.terreno}</b> · Construido <b>${c.construido}</b><br>`+
    `<b>${c.dorm}</b> dormitorios · <b>${c.banos}</b> baños · <b>${c.cocheras}</b> cocheras<br>`+
    `Pide <b>${c.precio}</b><br><br>`+
    'Clasifiqué cada foto sola: fachada, interiores, terraza y patio.',
    botones:[{txt:'Corregir un dato', responde:'Corregir un dato'}]});
  await dormir(950);
  const t2 = tecleando(); await dormir(1300); dejaDeTeclear(t2);

  const seguir = [{txt:'💰 Cuánto vale', herr:'precios'},
                  {txt:'🎬 Armar el contenido', herr:'contenido'},
                  {txt:'Ver todas las herramientas', menu:true}];
  if (primera){
    pinta({de:'bot', txt:
      `Y sin que me lo pidas te publiqué ${BROKERBOOK} con ella: 🌐 ábrelo, está en línea.<br><br>`+
      'Con esta propiedad se te abrieron el 💰 <b>Analista de Precios</b>, el 🎬 <b>Creador de Contenido</b>, '+
      'el 📄 <b>Creador de Documentos</b> y el 📜 <b>Analista Legal</b>.', botones:seguir});
  } else {
    pinta({de:'bot', txt:
      `Ya son <b>${ESTADO.cargadas.length} propiedades</b> en tu cartera, y la subí también a ${BROKERBOOK}. `+
      `Sigo trabajando sobre <b>${c.titulo}</b>; dime el nombre de otra cuando quieras cambiar.`,
      botones:seguir});
  }
}

/* ════════════════════ 9 · PILOTO AUTOMÁTICO ════════════════════ */
function cambiaModo(m){
  MODO = m;
  $$('#modos button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.modo === m)));
  $('#pista-modo').textContent = m === 'auto'
    ? 'Corre el recorrido entero solo. Tócalo cuando quieras para tomar el control.'
    : 'No se mueve nada hasta que tú toques. Elige un paso de la lista o escribe en el chat.';
  if (m === 'auto') arrancaPiloto(); else { autoVivo++; corrida++; }
}

async function arrancaPiloto(){
  const mio = ++autoVivo;
  const sigo = () => mio === autoVivo && MODO === 'auto';
  const esperaChat = async ms => { await dormir(ms); return sigo(); };
  /* Un paso del paseo: lo pide como lo pediría ella y corre el sub. */
  const paso1 = async (h, sb, espera, comoLoDice) => {
    if (!sigo()) return false;
    ESTADO.vistos.has(h) || (marcaLista(h), muestraExplicacion(herr(h)));
    pinta({de:'yo', txt: comoLoDice || herr(h).sub.find(x=>x.id===sb).n});
    await correrSub(h, sb);
    return esperaChat(espera);
  };

  reinicia(false);
  await dormir(600); if (!sigo()) return;

  /* 1 · se da de alta y conecta su WhatsApp */
  corre('cuenta');            await dormir(1500); if (!sigo()) return;
  $('#bt-google')?.click();   await dormir(2000); if (!sigo()) return;
  $('#bt-codigo')?.click();   await dormir(3200); if (!sigo()) return;
  $('#bt-verificar')?.click();await dormir(2000); if (!sigo()) return;
  $('#bt-alchat')?.click();   await dormir(6000); if (!sigo()) return;

  /* 2 · su primera propiedad, por el atajo del clip */
  corre('subir');             await dormir(4000); if (!sigo()) return;
  ponAdjunto('fotos','C006'); await dormir(1400); if (!sigo()) return;
  manda();                    await dormir(13000); if (!sigo()) return;

  /* 3 · la página que se publicó sola: la promesa se comprueba enseguida */
  if (!await paso1('brokerbook','ver', 7000, 'A ver mi BrokerBook')) return;

  /* 4 · el paseo por las herramientas, en la misma conversación */
  const paseo = [
    ['precios','tasacion',   8000,  '¿Cuánto vale?'],
    ['precios','caraobarata',9000,  '¿Está cara o barata?'],
    ['contenido','video',    12000, 'Hazme el video'],
    ['contenido','placa',    6000,  'Y la placa para redes'],
    ['documentos','intermediacion', 12000, 'Arma el contrato con la dueña'],
    ['legal','titulos',      15000, 'Revísame la partida'],
    ['documentos','acuerdo', 8000,  'Déjame por escrito lo que conversamos'],
  ];
  for (const [h, sb, espera, dicho] of paseo) if (!await paso1(h, sb, espera, dicho)) return;

  /* 5 · el Experto: la herramienta que es el chat mismo */
  if (!await paso1('experto','inquilino', 15000, 'Tengo una duda de la calle')) return;
  if (!await paso1('experto','mitadcash', 15000, 'Otra más')) return;

  /* 6 · una segunda propiedad, para que el selector tenga sentido */
  if (!sigo()) return;
  pinta({de:'yo', txt:'Agregar nueva propiedad'});
  await correrSub('gestor','nueva');  await dormir(2600); if (!sigo()) return;
  ponAdjunto('fotos','C004');         await dormir(1400); if (!sigo()) return;
  manda();                            await dormir(12000); if (!sigo()) return;

  /* 7 · EL MOMENTO: pide otra cosa "de la misma" y NO se la vuelve a preguntar */
  if (!sigo()) return;
  entrada.value = 'ahora hazme la tasación de la misma propiedad';
  manda();
  if (!await esperaChat(6000)) return;
  await correrSub('precios','tasacion');
  if (!await esperaChat(9000)) return;

  /* 8 · y recién acá cambia de propiedad a mano, con el selector */
  await pidePropiedad('precios', true, false);
  await dormir(2200); if (!sigo()) return;
  ESTADO.activa = 'C006'; pintaLista();
  pinta({de:'yo', txt:'Casa en La Pradera'});
  await dormir(600); if (!sigo()) return;
  await abreSubmenu('precios', false, casa('C006'));
  if (!await esperaChat(4000)) return;
  if (!await paso1('precios','dias', 9000, '¿En cuántos días se vende?')) return;

  /* 9 · todo lo entregado, junto */
  if (!await paso1('oficina','entregas', 8000, 'Muéstrame todo lo que me has entregado')) return;

  /* 10 · y el modelo, en vivo, sin guion */
  corre('libre');                     await dormir(3000); if (!sigo()) return;
  entrada.value = 'oye, y si el dueño es terco y no quiere escuchar, ¿cómo lo manejo?';
  manda();
  await dormir(15000); if (!sigo()) return;
  pinta({de:'bot', txt:'🏁 Ese es el recorrido completo. Pásate a <b>Manual</b> arriba a la izquierda '+
    'y pruébalo tú: escríbeme lo que se te ocurra.'});
}

/* ════════════════════ 10 · el recorrido ════════════════════ */
function puedeCorrer(id){
  const h = herr(id);
  if (h) return !h.datos || ESTADO.cargadas.length > 0;
  const p = paso(id);
  if (p && p.requiere === 'whatsapp') return ESTADO.whatsapp;
  return true;
}

function pintaLista(){
  let n = 0;
  $('#lista').innerHTML = ETAPAS.map(et => `<li class="etapa">${et.t}</li>` + et.ids.map(id => {
      const f = ficha(id); if (!f) return '';
      n++; const libre = puedeCorrer(id);
      const titulo = f.n ? `${f.e} ${f.n}` : f.t;
      return `<li><button type="button" data-guion="${id}" aria-current="false" data-bloq="${libre?0:1}">
        <span class="n">${n}</span>
        <span class="tx"><b>${titulo}</b><span>${f.q || f.s || ''}</span></span>
        ${libre?'':`<svg class="candado" viewBox="0 0 24 24"><use href="#i-candado"/></svg>`}
      </button></li>`;
    }).join('')).join('');
  $$('#lista button').forEach(b => b.addEventListener('click', () => {
    if (MODO === 'auto') cambiaModo('manual');
    const id = b.dataset.guion;
    herr(id) ? abreHerramienta(id) : corre(id);
  }));

  const hechos = [ESTADO.cuenta, ESTADO.whatsapp, ESTADO.cargadas.length>0, ESTADO.brokerbook];
  $('#progreso').innerHTML = hechos.map(h => `<i class="${h?'ok':''}"></i>`).join('');
  const c = activa();
  $('#quien-soy').innerHTML = ESTADO.cuenta
    ? `<span class="ini foto"><img src="${YO.foto}" alt=""></span><div><b>${YO.nombre}</b>
       <span>${ESTADO.whatsapp ? YO.tel : 'número sin conectar'}</span></div>
       <em>${ESTADO.cargadas.length} propiedad${ESTADO.cargadas.length===1?'':'es'}<br>${
         c ? 'en: '+c.nombre : (ESTADO.brokerbook?'BrokerBook en línea':'sin BrokerBook')}</em>`
    : `<span class="ini" style="background:rgba(156,174,220,.2);color:var(--niebla)">?</span>
       <div><b>Nadie, todavía</b><span>el emulador arranca sin cuenta</span></div>`;
}

const marcaLista = id => $$('#lista button').forEach(b =>
  b.setAttribute('aria-current', String(b.dataset.guion === id)));

function muestraExplicacion(f){
  const e = $('#explica');
  const txt = f.explica || f.intro;
  const titulo = f.n ? `${f.e} ${f.n}` : f.t;
  e.innerHTML = txt ? `<b>${titulo}.</b> ${txt}` : '';
  e.hidden = !txt;
}

function limpiaChat(){
  corrida++; esperandoBoton = null; quitaAdjunto(); cierraHoja();
  historial.length = 0; ESTADO.vistos.clear();
  cuerpo.innerHTML = `<div class="dia">HOY</div>
    <div class="aviso-cifrado">${ico('i-candado')} Los mensajes están cifrados de extremo a extremo.</div>`;
  abajo();
}

function reinicia(aPanel){
  ESTADO.cuenta = ESTADO.whatsapp = ESTADO.brokerbook = false;
  ESTADO.cargadas.length = 0; ESTADO.activa = null;
  entregas.length = 0; pedidos.length = 0;
  limpiaChat(); pintaLista(); marcaLista(null);
  $('#explica').hidden = true;
  $('#alta').innerHTML = '';
  if (aPanel !== false){ vista('panel'); pintaAlta(1); }
}

/* ════════════════════ 11 · el alta ════════════════════ */
const RIELES = [
  ['1','Crea tu cuenta','con tu Gmail, sin contraseñas nuevas'],
  ['2','Conecta tu WhatsApp','el número de siempre'],
  ['3','Sube tu primera propiedad','fotos y un audio, nada más'],
  ['4','Usa tus herramientas','y cada vez sabe más de ti'],
];

function pintaAlta(p){
  const marca = `<span class="marca-p">${CARA}</span>`;
  const hecho = [ESTADO.cuenta, ESTADO.whatsapp, ESTADO.cargadas.length>0, ESTADO.brokerbook];
  const vivo = Math.round(p);
  let centro;

  if (p === 1 && !ESTADO.cuenta){
    centro = `<div class="tarjeta-alta">${marca}
      <h4>Entra a Propticante</h4>
      <p>No hay formularios ni contraseñas nuevas. Entra con el correo que ya usas todos los días.</p>
      <button class="btn-goo" id="bt-google">
        <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.6z"/><path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3C3.7 20.9 7.6 23.5 12 23.5z"/><path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4l3.8-3z"/><path fill="#EA4335" d="M12 5.1c1.7 0 3.2.6 4.4 1.7l3.3-3.3C17.7 1.6 15.1.5 12 .5 7.6.5 3.7 3.1 1.8 6.8l3.8 3C6.5 7.1 9 5.1 12 5.1z"/></svg>
        Continuar con Google</button>
      <p class="nota-alta">De tu cuenta solo tomamos tu nombre y tu correo. Nada más.</p></div>`;
  } else if (p < 2.5 && !ESTADO.whatsapp){
    centro = `<div class="tarjeta-alta">${marca}
      <h4>Conecta tu WhatsApp</h4>
      <p>Es el número por el que Propticante va a trabajar contigo. El de siempre, el que ya usas.</p>
      <div class="cuenta-goo"><span class="ini foto"><img src="${YO.foto}" alt=""></span>
        <div><b>${YO.nombre}</b><span>${YO.correo}</span></div></div>
      <div class="campo-alta"><span>+51</span><input id="tel" value="987 412 663" inputmode="numeric"></div>
      <button class="btn-alta" id="bt-codigo">Mandarme el código</button>
      <p class="nota-alta">Te llega un mensaje de WhatsApp con seis números. Es una sola vez.</p></div>`;
  } else if (!ESTADO.whatsapp){
    centro = `<div class="tarjeta-alta">${marca}
      <h4>Escribe el código</h4>
      <p>Te lo acabamos de mandar al <b>${YO.tel}</b>.</p>
      <div class="codigo" id="codigo">${'<i></i>'.repeat(6)}</div>
      <button class="btn-alta" id="bt-verificar" disabled>Verificar</button>
      <p class="nota-alta">Después de esto, Propticante ya sabe que ese número eres tú, y por eso te habla por tu nombre.</p></div>`;
  } else {
    centro = `<div class="tarjeta-alta">${marca}
      <h4>Listo, ${YO.pila}</h4>
      <p>Tu número quedó conectado. De acá en adelante todo pasa por WhatsApp: esta pantalla no la vuelves a ver.</p>
      <button class="btn-alta" id="bt-alchat">Abrir el chat</button>
      <p class="nota-alta">La oficina en el navegador queda para cuando quieras ver todo junto. Es opcional.</p></div>`;
  }

  $('#alta').innerHTML = `
    <div class="lado">
      <span class="cara">${CARA}</span>
      <h3>Propticante</h3>
      <p>Tu practicante inmobiliario. Vive en tu WhatsApp; esto de acá se hace una sola vez.</p>
      <ul class="pasos">${RIELES.map(([n,t,d],i) => `
        <li class="${hecho[i]?'ok':(i===vivo-1?'on':'')}"><i>${hecho[i]?'✓':n}</i>
          <span><b>${t}</b>${d}</span></li>`).join('')}</ul>
    </div>
    <div class="centro">${centro}</div>`;

  const g = $('#bt-google');
  if (g) g.addEventListener('click', async () => {
    g.disabled = true; g.textContent = 'Entrando…';
    await dormir(850); ESTADO.cuenta = true; pintaLista(); pintaAlta(2);
  });
  const c = $('#bt-codigo');
  if (c) c.addEventListener('click', async () => {
    c.disabled = true; c.textContent = 'Mandando…';
    await dormir(900); pintaAlta(2.5); escribeCodigo();
  });
  const al = $('#bt-alchat');
  if (al) al.addEventListener('click', () => corre('primermensaje'));
}

async function escribeCodigo(){
  const num = '482915', cajas = $$('#codigo i');
  for (let i = 0; i < 6; i++){
    await dormir(230);
    if (!cajas[i] || !cajas[i].isConnected) return;
    cajas[i].textContent = num[i]; cajas[i].classList.add('lleno');
  }
  const b = $('#bt-verificar'); if (!b) return;
  b.disabled = false;
  b.addEventListener('click', async () => {
    b.disabled = true; b.textContent = 'Verificando…';
    await dormir(850); ESTADO.whatsapp = true; pintaLista(); pintaAlta(3);
  });
}

/* ════════════════════ 12 · la lista de chats ════════════════════ */
const OTROS = [
  {ini:'MR', n:'María Rojas · dueña Pradera', p:'¿Alguna visita esta semana?', h:'9:12', c:'#F0A03C'},
  {ini:'CG', n:'Carlos (comprador Surco)',    p:'Me interesa el de Chacarilla', h:'8:47', c:'#2BA8FF', no:2},
  {ini:'LP', n:'Luis Pino',                   p:'¿Ya probaste el practicante?', h:'Ayer', c:'#A98BFF'},
  {ini:'JP', n:'Jim Pino',                    p:'Mándame el video cuando salga', h:'Ayer', c:'#4FE0D8'},
  {ini:'NO', n:'Notaría Paino',               p:'Minuta lista para revisión',   h:'Vie',  c:'#667781'},
];
const pintaHilos = () => $$('[data-hilos]').forEach(c => {
  c.innerHTML = `<div class="hilo vivo"><span class="cara">${CARA}</span>
      <span class="q"><span class="l1"><b>Propticante</b><span class="hora">${hora()}</span></span>
      <span class="l2"><p><svg viewBox="0 0 18 13" style="color:#53BDEB"><use href="#i-tic2"/></svg>Tu practicante inmobiliario</p></span></span>
    </div>` + OTROS.map(o => `<div class="hilo"><span class="cara" style="background:${o.c}">${o.ini}</span>
      <span class="q"><span class="l1"><b>${o.n}</b><span class="hora">${o.h}</span></span>
      <span class="l2"><p>${o.p}</p>${o.no?`<span class="globito">${o.no}</span>`:''}</span></span></div>`).join('');
});

/* ════════════════════ 13 · Mi Oficina ════════════════════ */
function anota(e){
  entregas.unshift({...e, t_hora: hora()});
  pedidos.unshift({t:e.t, s:e.s, hora: hora(), k:e.k});
  refrescaTodo();
}
function refrescaTodo(){ pintaLista(); if (!$('#oficina').hidden) pintaPanel(); }

function pintaPanel(){
  const of = $('#of-cuerpo'); if (!of) return;
  $('#of-pedidos-n').textContent = pedidos.length;
  $('#of-cartera-n').textContent = ESTADO.cargadas.length;
  const hoy = new Date().toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long'});

  const filas = ESTADO.cargadas.length ? ESTADO.cargadas.map(id => { const c = casa(id); return `
    <tr><td><span class="prop"><img src="${c.minis[0]}" alt="">
      <span><b>${c.titulo}</b><span>${c.zona} · 6 fotos</span></span></span></td>
      <td class="num">${c.terreno}</td><td class="num">${c.precio}</td>
      <td><span class="pastilla ${c.lado==='arriba'?'coral':'ok'}">${c.brecha} de su barrio</span></td></tr>`;
    }).join('')
    : `<tr><td colspan="4" style="padding:28px 16px;text-align:center;color:#7389AE;font-size:.82rem">
        Todavía no hay ninguna propiedad.<br>
        <b style="color:#0B1F45">Súbele una por WhatsApp</b> y aparece acá sola.</td></tr>`;

  const hitos = (pedidos.length ? pedidos
      : [{t:'Todavía no le pediste nada', s:'Lo que pidas por el chat aparece acá', hora:hora(), k:'vacio'}])
    .slice(0,6).map((p,i) => `<div class="hito">
      <span class="pto ${p.k==='vacio'?'gris':(i===0?'':'sol')}">${ico(
        p.k==='doc'?'i-doc':(p.k==='foto'||p.k==='video')?'i-foto':'i-reloj')}</span>
      <span class="q"><b>${p.t}</b><span>${p.s}</span><span class="t">${p.hora}</span></span></div>`).join('');

  const cajas = entregas.length ? entregas.slice(0,6).map(e => `
    <${e.url?'a':'div'} class="entrega ${e.k==='doc'?'papel':''}" ${e.url?`href="${e.url}" target="_blank" rel="noopener"`:''}>
      <div class="mini">${
        e.k==='video' ? `<video src="${e.src}#t=1.5" preload="metadata" muted></video><span class="pz">${ico('i-play')}</span>`
        : e.k==='foto' ? `<img src="${e.src}" alt="">` : ico('i-doc')}</div>
      <div class="et"><b>${e.t}</b><span>${e.s.replace(' 1080×1920',' · vertical').replace(' 1080×1080',' · cuadrado')}</span></div>
    </${e.url?'a':'div'}>`).join('')
    : `<p style="grid-column:1/-1;margin:0;padding:6px 0 10px;font-size:.78rem;color:#7389AE">
        Acá caen los videos, las fichas y los contratos que te entrega por el chat.</p>`;

  const valor = ESTADO.cargadas.reduce((s,id) =>
    s + Number(casa(id).precio.replace(/[^\d]/g,'')), 0);

  of.innerHTML = `
    <div class="of-cabeza">
      <div><h2>Buenas, ${YO.pila}</h2><p>${hoy[0].toUpperCase()+hoy.slice(1)} · Citigram La Molina</p></div>
      <div class="accion">
        <button class="plano" type="button" data-ira="movil">${ico('i-carpeta')}Subir propiedad</button>
        <button type="button" data-ira="movil">${ico('i-chat')}Hablar con Propticante</button>
      </div></div>
    <div class="kpis">
      <div class="kpi"><div class="et">Propiedades</div><div class="v">${ESTADO.cargadas.length}</div>
        <div class="d">${ESTADO.cargadas.length?'listas para salir':'ninguna todavía'}</div></div>
      <div class="kpi"><div class="et">Le pedí hoy</div><div class="v">${pedidos.length}</div>
        <div class="d">${pedidos.length?'todo entregado':'nada todavía'}</div></div>
      <div class="kpi sol"><div class="et">Lo que vale tu cartera</div>
        <div class="v">${valor?'$'+(valor/1e6).toFixed(1).replace('.',',')+' M':'—'}</div>
        <div class="d">precio de publicación</div></div>
      <div class="kpi"><div class="et">Tu BrokerBook</div><div class="v">${ESTADO.brokerbook?'en línea':'—'}</div>
        <div class="d">${ESTADO.brokerbook?'tu perfil verificable, con sello':'se publica solo al subir una propiedad'}</div></div>
    </div>
    <div class="of-rejilla">
      <div class="caja"><h3>${ico('i-carpeta')}Mi cartera<span class="mas">${ESTADO.cargadas.length} propiedad${ESTADO.cargadas.length===1?'':'es'}</span></h3>
        <table class="cartera"><thead><tr><th>Propiedad</th><th>Terreno</th><th>Precio</th><th>Qué dice el analista</th></tr></thead>
        <tbody>${filas}</tbody></table></div>
      <div>
        <div class="caja"><h3>${ico('i-chispa')}Lo que le pedí hoy</h3><div class="linea-tiempo">${hitos}</div></div>
        <div class="caja" style="margin-top:13px"><h3>${ico('i-bajar')}Mis entregas<span class="mas">se abren</span></h3>
          <div class="entregas">${cajas}</div></div>
      </div></div>
    <div class="of-nota">${ico('i-info')}<span><b>El chat y esta oficina son el mismo sistema.</b>
      Lo que le pides por WhatsApp aparece acá sin que hagas nada, y lo que subes acá él ya lo sabe
      en el chat. La oficina es opcional: quien no quiera entrar, no entra.</span></div>`;
  $$('[data-ira]').forEach(b => b.addEventListener('click', () => vista('movil')));
}

/* ════════════════════ 14 · aparatos y escala ════════════════════ */
const TAM = {movil:[390,844], tableta:[1080,760], web:[1240,790], panel:[1280,812]};
let vistaActual = 'movil';

function vista(v){
  vistaActual = v;
  $$('#pestanas button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.vista === v)));
  $$('.aparato').forEach(a => a.hidden = a.dataset.vista !== v);
  if (v === 'panel'){
    const enAlta = !ESTADO.cuenta || !ESTADO.whatsapp;
    $('#alta').hidden = !enAlta;
    $('#oficina').hidden = enAlta;
    if (enAlta){ if (!$('#alta').innerHTML.trim()) pintaAlta(ESTADO.cuenta ? 2 : 1); }
    else pintaPanel();
  } else {
    const caja = $(`[data-caja="${v}"]`);
    if (caja && conversa.parentElement !== caja){ caja.appendChild(conversa); abajo(); }
  }
  escala();
}

function escala(){
  const marco = $('.marco'), cap = $('#escala');
  const med = TAM[vistaActual]; if (!marco || !cap || !med) return;
  const [w,h] = med;
  const dispH = Math.max(380, window.innerHeight - marco.getBoundingClientRect().top - 22);
  const k = Math.min(1, marco.clientWidth / w, dispH / h);
  cap.style.width  = Math.round(w*k)+'px';
  cap.style.height = Math.round(h*k)+'px';
  const vivo = $(`.aparato[data-vista="${vistaActual}"]`);
  if (vivo) vivo.style.transform = `scale(${k.toFixed(4)})`;
}

/* ════════════════════ 15 · el mapa, al pie ════════════════════ */
function pintaMapa(){
  $('#mapa').innerHTML = HERRAMIENTAS.map(h => `
    <div class="h"><b><i>${ico(h.ico)}</i>${h.e} ${h.n}</b>
      <p class="qhace">${h.q}</p>
      <ul>${h.sub.map(s => `<li>${s.n}</li>`).join('')}</ul></div>`).join('') + `
    <div class="h proximo"><b><i>${ico('i-chat')}</i>${PROXIMO.e} ${PROXIMO.n}</b>
      <p class="qhace">${PROXIMO.q}</p>
      <ul><li class="falta">Etapa 2, todavía no existe</li></ul></div>`;
}

/* ════════════════════ 16 · arranque ════════════════════ */
function arranca(){
  const al = (sel, ev, fn, raiz) => { const e = $(sel, raiz); if (e) e.addEventListener(ev, fn); };
  pintaLista(); pintaHilos(); pintaMapa();
  limpiaChat();
  vista('panel');
  pintaAlta(1);

  $$('#pestanas button').forEach(b => b.addEventListener('click', () => vista(b.dataset.vista)));
  $$('#modos button').forEach(b => b.addEventListener('click', () => cambiaModo(b.dataset.modo)));
  al('#enviar', 'click', manda, conversa);
  al('#entrada', 'keydown', e => { if (e.key === 'Enter') manda(); }, conversa);
  al('#entrada', 'keydown', () => { if (MODO === 'auto') cambiaModo('manual'); }, conversa);
  al('#entrada', 'pointerdown', () => { if (MODO === 'auto') cambiaModo('manual'); }, conversa);
  al('#bt-clip', 'click', () => { if (MODO === 'auto') cambiaModo('manual'); abreAdjuntar(); }, conversa);
  al('#bt-reiniciar', 'click', () => { autoVivo++; MODO==='auto' && cambiaModo('manual'); reinicia(true); });

  const reloj = () => { const e = $('#hora-movil'); if (e) e.textContent = hora(); };
  reloj(); setInterval(reloj, 30000);
  window.addEventListener('resize', escala);
  requestAnimationFrame(escala);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(escala);

  /* ?auto=1 abre el emulador ya corriendo el recorrido completo: sirve para
     mandarle el link directo a la demostración sin que nadie toque nada. */
  cambiaModo(new URLSearchParams(location.search).get('auto') ? 'auto' : 'manual');
}

if (document.readyState === 'complete') arranca();
else window.addEventListener('load', arranca, { once:true });
})();
