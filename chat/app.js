/* ══════════════════════════════════════════════════════════════════════════
   PROPTICANTE · el motor de la simulación
   Tres cosas que la hacen de verdad y no una maqueta:
     1 · el ESTADO avanza: sin cuenta no hay chat, sin propiedad no hay
         Analista de Precios. Las herramientas se van abriendo solas.
     2 · los menús son los componentes REALES de WhatsApp (mensaje de lista
         con su hoja desde abajo, y botones de respuesta). Nada inventado.
     3 · lo que no calza con el menú lo contesta un modelo de verdad, por
         el worker de propticante.isdo.pe/api/chat.
   ══════════════════════════════════════════════════════════════════════════ */
(() => {
'use strict';

const $  = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const ico = (n,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24"><use href="#${n}"/></svg>`;
const dormir = ms => new Promise(r=>setTimeout(r,ms));
const hora = ()=>{const d=new Date();return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');};
const CARA = `<img src="propti.png" alt="Propticante">`;
/* El cerebro vive en el worker del dominio. Desde el espejo de GitHub Pages
   y desde la máquina de desarrollo se le habla por la dirección completa; el
   worker ya tiene esos dos orígenes en su lista. */
const API = location.hostname === 'propticante.isdo.pe'
  ? '/api/chat' : 'https://propticante.isdo.pe/api/chat';

let corrida = 0, guionActivo = null, ultimo = null, esperandoBoton = null;
const entregas = [], pedidos = [], historial = [];

/* ════════════════════ 1 · el armazón de la conversación ════════════════════ */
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
  <div class="ch-pie">
    <span class="ico">${ico('i-emoji')}</span>
    <span class="ico">${ico('i-clip')}</span>
    <div class="campo"><input id="entrada" placeholder="Escribe un mensaje" autocomplete="off" spellcheck="false"></div>
    <button class="enviar" id="enviar" aria-label="Enviar">${ico('i-enviar')}</button>
  </div>`;
const cuerpo = $('#cuerpo', conversa), entrada = $('#entrada', conversa);

/* ════════════════════ 2 · piezas de mensaje ════════════════════ */
const pie = mio => `<span class="pie">${hora()}${
  mio?'<svg class="leido" viewBox="0 0 18 13"><use href="#i-tic2"/></svg>':''}</span>`;

const hazFicha = f => `<div class="ficha ${f.clase||''}">
  <div class="cinta">${ico(f.ico||'i-chispa')}<b>${f.cinta}</b>${f.sello?`<span>${f.sello}</span>`:''}</div>
  <div class="cuerpo">${f.cuerpo}</div></div>`;

function hazMedia(m){
  if (m.tipo !== 'video') return `<span class="lienzo"><img src="${m.src}" alt=""></span>`;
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

const hazDoc = d => `<span class="doc">
  <span class="hoja" style="color:#D93A32">${ico('i-doc')}<b>${d.tipo||'PDF'}</b></span>
  <span class="q"><b>${d.nombre}</b><span>${d.paginas?d.paginas+' páginas · ':''}${d.peso||''}</span></span>
  <span class="baja">${ico('i-bajar')}</span></span>`;

function hazVoz(v){
  const barras = Array.from({length:28},(_,i)=>
    `<i style="height:${5+Math.round(14*Math.abs(Math.sin(i*1.7)))}px"></i>`).join('');
  return `<span class="voz"><span class="bot">${ico('i-play')}</span>
    <span class="onda">${barras}</span><span class="dur">${v.dur}</span></span>`;
}

function hazComparar(c){
  const id = 'c'+Math.random().toString(36).slice(2,8);
  return `<span class="lienzo" id="${id}" style="touch-action:none;cursor:ew-resize">
    <img src="${c.despues}" alt="después" style="display:block;width:100%">
    <span data-antes style="position:absolute;inset:0;width:50%;overflow:hidden">
      <img src="${c.antes}" alt="antes" style="display:block;width:200%;max-width:none;
           filter:brightness(.68) saturate(.72) contrast(.92)"></span>
    <span data-riel style="position:absolute;top:0;bottom:0;left:50%;width:2px;background:#fff;
      box-shadow:0 0 7px rgba(0,0,0,.5);pointer-events:none">
      <span style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:30px;height:30px;
        border-radius:50%;background:#fff;box-shadow:0 2px 7px rgba(0,0,0,.4);display:grid;place-items:center;
        color:#0B1230;font-size:.7rem;font-weight:800">⇄</span></span>
    <span class="sello" style="left:7px">antes</span>
    <span class="sello" style="left:auto;right:7px;background:rgba(43,168,255,.85)">después</span></span>`;
}

/* el mensaje de lista de WhatsApp: SOLO el botón; la hoja sube al tocarlo */
const hazLista = l => `<span class="wbtn-lista"><button type="button" data-lista='${
  JSON.stringify(l).replace(/'/g,'&#39;')}'>${ico('i-lista')}${l.boton}</button></span>`;

const hazBotones = bs => `<span class="wlista">${bs.map((b,i)=>
  `<button type="button" data-boton="${i}" ${b.apagado?'disabled':''}>${ico('i-flecha')}${b.txt}${
    b.nota?` <span class="pastilla gris" style="margin-left:auto">${b.nota}</span>`:''}</button>`).join('')}</span>`;

/* ════════════════════ 3 · la hoja de opciones ════════════════════ */
function abreHoja(def){
  cierraHoja();
  const equipo = def.equipo ? EQUIPO.find(e => e.id === def.equipo) : null;
  let secciones;
  if (equipo){
    secciones = [{t:equipo.n, filas: equipo.sub.map(s => ({id:s.id, n:s.n, d:s.d}))}];
  } else {
    const libres = EQUIPO.filter(e => !e.datos || ESTADO.propiedades > 0);
    const presos = EQUIPO.filter(e =>  e.datos && ESTADO.propiedades === 0);
    secciones = [{t:'Tu equipo', filas: libres.map(e => ({id:e.id, n:e.n, d:e.q}))}];
    if (presos.length) secciones.push({t:'Necesitan una propiedad cargada',
      filas: presos.map(e => ({id:e.id, n:e.n, d:e.q, preso:true}))});
    secciones.push({t:'Próximamente', filas:[{id:'', n:PROXIMO.n, d:PROXIMO.q, preso:true}]});
  }
  const fondo = document.createElement('div');
  fondo.className = 'hoja-fondo';
  fondo.innerHTML = `<div class="hoja">
    <span class="asa"></span>
    <div class="titulo"><b>${def.titulo||'Opciones'}</b><span class="x">${ico('i-cerrar')}</span></div>
    <div class="rollo">${secciones.map(s => `
      <div class="seccion">${s.t}</div>
      ${s.filas.map(f => `<div class="fila" data-fila="${f.id}" data-txt="${f.n}" ${f.preso?'data-preso="1"':''}>
        <span class="q"><b>${f.n}</b><span>${f.d}</span></span>
        <span class="radio"></span></div>`).join('')}`).join('')}</div></div>`;
  conversa.appendChild(fondo);
  fondo.addEventListener('click', e => { if (e.target === fondo) cierraHoja(); });
  $('.titulo .x', fondo).addEventListener('click', cierraHoja);
  $$('.fila', fondo).forEach(f => f.addEventListener('click', () => {
    cierraHoja();
    if (f.dataset.preso){ avisaPreso(f.dataset.txt); return; }
    eligeDeLista(f.dataset.fila, f.dataset.txt);
  }));
}
const cierraHoja = () => $$('.hoja-fondo', conversa).forEach(h => h.remove());

async function avisaPreso(nombre){
  corrida++;
  pinta({de:'yo', txt:nombre});
  await dormir(500);
  const t = tecleando(); await dormir(1100); dejaDeTeclear(t);
  pinta({de:'bot', txt:`<b>${nombre}</b> trabaja sobre una propiedad tuya, y todavía no tienes `+
    `ninguna cargada. Súbeme una y lo abro al toque.`,
    botones:[{txt:'Subir mi primera propiedad', va:'subir'}]});
}

function eligeDeLista(id, txt){
  if (esperandoBoton){ resuelveBoton(txt); return; }
  const prof = EQUIPO.find(e => e.id === id);
  if (prof){ toca(prof.id, txt); return; }
  escribeYRutea(txt, txt);
}

/* ════════════════════ 4 · pintar un paso ════════════════════ */
function pinta(paso){
  const mio = paso.de === 'yo';
  let dentro = '', clases = paso.llm ? 'llm' : '';

  if (paso.ficha)     dentro += hazFicha(paso.ficha);
  if (paso.media)   { dentro += hazMedia(paso.media);   clases += ' media'; }
  if (paso.fotos)   { dentro += hazFotos(paso.fotos);   clases += ' media'; }
  if (paso.comparar){ dentro += hazComparar(paso.comparar); clases += ' media'; }
  if (paso.doc)       dentro += hazDoc(paso.doc);
  if (paso.voz)       dentro += hazVoz(paso.voz);

  if (paso.txt) dentro += (clases.includes('media') ? `<span class="rotulo">${paso.txt}</span>` : paso.txt);
  dentro += pie(mio);
  if (paso.lista)   dentro += hazLista(paso.lista);
  if (paso.botones) dentro += hazBotones(paso.botones);

  const b = document.createElement('div');
  b.className = 'glo ' + (mio?'sale':'entra') + (clases?' '+clases.trim():'');
  b.innerHTML = dentro;
  cuerpo.appendChild(b);
  abajo();

  if (paso.txt) historial.push({role: mio?'user':'assistant',
    content: paso.txt.replace(/<[^>]+>/g,'').slice(0,600)});
  else if (paso.voz)  historial.push({role:'user', content:'(mandó una nota de voz describiendo la propiedad)'});
  else if (paso.fotos) historial.push({role:'user', content:'(mandó fotos de una propiedad)'});

  $$('[data-reproduce]', b).forEach(p => p.addEventListener('click', () => {
    const v = $('#'+p.dataset.reproduce, b); if (!v) return;
    p.remove(); v.setAttribute('controls',''); v.play().catch(()=>{});
  }));
  if ($('[data-riel]', b)) activaComparar(b);
  $$('[data-lista]', b).forEach(bt => bt.addEventListener('click',
    () => abreHoja(JSON.parse(bt.dataset.lista))));
  $$('[data-boton]', b).forEach(bt => bt.addEventListener('click', () => {
    const def = paso.botones[+bt.dataset.boton];
    if (def.responde) return resuelveBoton(def.responde);
    if (def.va) return toca(def.va);
    escribeYRutea(def.txt, def.txt);
  }));

  if (paso.entrega) anota(paso.entrega);
  if (paso.efecto === 'propiedad'){ ESTADO.propiedades = 1; refrescaTodo(); }
  if (paso.efecto === 'pagina')   { ESTADO.pagina = true;  refrescaTodo(); }
  return b;
}

function activaComparar(raiz){
  const caja = $('.lienzo[id]', raiz);
  if (!caja || caja.dataset.listo) return;
  caja.dataset.listo = '1';
  const antes = $('[data-antes]', caja), riel = $('[data-riel]', caja);
  const mueve = e => {
    const r = caja.getBoundingClientRect();
    const p = Math.max(.02, Math.min(.98, ((e.clientX ?? 0) - r.left) / r.width));
    antes.style.width = (p*100)+'%';
    antes.firstElementChild.style.width = (100/p)+'%';
    riel.style.left = (p*100)+'%';
  };
  let arrastra = false;
  caja.addEventListener('pointerdown', e => { arrastra = true; caja.setPointerCapture(e.pointerId); mueve(e); });
  caja.addEventListener('pointermove', e => arrastra && mueve(e));
  caja.addEventListener('pointerup',   () => arrastra = false);
  caja.addEventListener('pointercancel',()=> arrastra = false);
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

async function reproduce(guion, pasos){
  const mio = ++corrida;
  guionActivo = guion;
  for (const paso of (pasos || guion.pasos || [])){
    if (mio !== corrida) return;
    if (paso.espera === 'boton'){
      const elegido = await new Promise(res => {
        esperandoBoton = res;
        setTimeout(() => { if (esperandoBoton === res){ esperandoBoton = null; res(null); } }, 5200);
      });
      if (mio !== corrida) return;
      pinta({de:'yo', txt: elegido || paso.txt});
      await dormir(420);
      continue;
    }
    if (paso.teclea){
      await dormir(Math.min(520, paso.teclea/3));
      if (mio !== corrida) return;
      const t = tecleando();
      await dormir(paso.teclea);
      dejaDeTeclear(t);
    } else {
      await dormir(paso.pausa != null ? paso.pausa : 480);
    }
    if (mio !== corrida) return;
    pinta(paso);
  }
  guionActivo = null;
}

/* ════════════════════ 6 · lo que el agente escribe ════════════════════ */
const pela = s => (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();

function rutea(texto){
  const t = pela(texto);
  if (['menu','opciones','ayuda','hola','buenas','volver','inicio','menu principal'].includes(t)) return 'MENU';
  for (const [id, palabras] of ATAJOS)
    if (palabras.some(p => t.includes(pela(p)))) return id;
  return null;
}

function escribeYRutea(valor, visible){ entrada.value = visible || valor; manda(); }

async function manda(){
  const txt = entrada.value.trim();
  if (!txt) return;
  entrada.value = '';
  if (esperandoBoton){ resuelveBoton(txt); return; }

  corrida++; guionActivo = null;
  pinta({de:'yo', txt});
  await dormir(420);

  const destino = rutea(txt);

  if (destino === 'MENU'){
    const t = tecleando(); await dormir(800); dejaDeTeclear(t);
    pinta({de:'bot', txt:'Este es tu equipo. Elige con quién quieres trabajar.',
      lista:{boton:'Ver mi equipo', titulo:'Tu equipo'}});
    return;
  }
  if (destino === 'oficina'){
    const t = tecleando(); await dormir(900); dejaDeTeclear(t);
    pinta({de:'bot', txt:'Tu oficina está en la pestaña <b>Mi Oficina</b>, acá arriba. '+
      'Ahí ves tu cartera, lo que me pediste y todo lo que te entregué.'});
    return;
  }
  const g = destino && GUIONES.find(x => x.id === destino);
  if (g){
    if (g.requiere === 'propiedad' && !ESTADO.propiedades) return avisaPreso(g.t);
    ultimo = g; marcaLista(g.id); muestraExplicacion(g);
    return reproduce(g, (g.pasos||[]).slice(1));   // el agente ya escribió lo suyo
  }
  await preguntaAlModelo();
}

/* ── el modelo de verdad, por el worker ── */
async function preguntaAlModelo(){
  const t = tecleando();
  let d = null;
  try {
    const r = await fetch(API, {
      method:'POST', headers:{'content-type':'application/json'},
      body: JSON.stringify({ sistema: sistemaLLM(), mensajes: historial.slice(-10) }),
    });
    d = await r.json();
  } catch (e) { /* se resuelve abajo */ }
  dejaDeTeclear(t);
  if (d && d.texto){
    const limpio = d.texto
      .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
      .replace(/(^|\s)\*([^*\n]+?)\*(?=\s|$|[.,;:!?])/g,'$1<b>$2</b>')
      .replace(/\n/g,'<br>');
    pinta({de:'bot', txt:limpio, llm:!d.freno});
  } else {
    pinta({de:'bot', txt:'Se me cayó la conexión un segundo. Escribe <b>menú</b> y seguimos.'});
  }
}

/* ════════════════════ 7 · el recorrido (columna izquierda) ════════════════════ */
function puedeCorrer(g){
  if (g.requiere === 'whatsapp')  return ESTADO.whatsapp;
  if (g.requiere === 'propiedad') return ESTADO.propiedades > 0;
  return true;
}

function pintaLista(){
  let n = 0;
  $('#lista').innerHTML = ETAPAS.map(et => `<li class="etapa">${et.t}</li>` + et.ids.map(id => {
      const g = GUIONES.find(x => x.id === id); if (!g) return '';
      n++; const libre = puedeCorrer(g);
      return `<li><button type="button" data-guion="${g.id}" aria-current="false" data-bloq="${libre?0:1}">
        <span class="n">${n}</span>
        <span class="tx"><b>${g.t}</b><span>${g.s}</span></span>
        ${libre?'':`<svg class="candado" viewBox="0 0 24 24"><use href="#i-candado"/></svg>`}
      </button></li>`;
    }).join('')).join('');
  $$('#lista button').forEach(b => b.addEventListener('click', () => toca(b.dataset.guion)));

  const hechos = [ESTADO.cuenta, ESTADO.whatsapp, ESTADO.propiedades>0, ESTADO.pagina];
  $('#progreso').innerHTML = hechos.map(h => `<i class="${h?'ok':''}"></i>`).join('');
  $('#quien-soy').innerHTML = ESTADO.cuenta
    ? `<span class="ini">${YO.ini}</span><div><b>${YO.nombre}</b>
       <span>${ESTADO.whatsapp ? YO.tel : 'número sin conectar'}</span></div>
       <em>${ESTADO.propiedades} propiedad${ESTADO.propiedades===1?'':'es'}<br>${ESTADO.pagina?'página en línea':'sin página'}</em>`
    : `<span class="ini" style="background:rgba(156,174,220,.2);color:var(--niebla)">?</span>
       <div><b>Nadie, todavía</b><span>el demo arranca sin cuenta</span></div>`;
}

const marcaLista = id => $$('#lista button').forEach(b =>
  b.setAttribute('aria-current', String(b.dataset.guion === id)));

function muestraExplicacion(g){
  const e = $('#explica');
  e.innerHTML = g.explica ? `<b>${g.t}.</b> ${g.explica}` : '';
  e.hidden = !g.explica;
}

function toca(id, textoEntrada){
  const g = GUIONES.find(x => x.id === id);
  if (!g) return;
  if (!puedeCorrer(g)) return toca(g.requiere === 'whatsapp' ? 'whatsapp' : 'subir');

  ultimo = g; corrida++; guionActivo = null;
  marcaLista(g.id); muestraExplicacion(g);

  if (g.pantalla === 'alta'){ vista('panel'); pintaAlta(g.paso); return; }

  if (vistaActual === 'panel') vista('movil'); else vista(vistaActual);
  limpiaChat();
  if (textoEntrada){
    pinta({de:'yo', txt:textoEntrada});
    reproduce(g, (g.pasos||[]).slice(1));
  } else {
    reproduce(g);
  }
}

function limpiaChat(){
  corrida++; guionActivo = null; esperandoBoton = null;
  cierraHoja();
  historial.length = 0;
  cuerpo.innerHTML = `<div class="dia">HOY</div>
    <div class="aviso-cifrado">${ico('i-candado')} Los mensajes están cifrados de extremo a extremo.</div>`;
  abajo();
}

/* ════════════════════ 8 · el alta (pasa en el navegador) ════════════════════ */
const RIELES = [
  ['1','Crea tu cuenta','con tu Gmail, sin contraseñas nuevas'],
  ['2','Conecta tu WhatsApp','el número de siempre'],
  ['3','Sube tu primera propiedad','fotos y un audio, nada más'],
  ['4','Usa a tu equipo','y cada vez sabe más de ti'],
];

function pintaAlta(paso){
  const marca = `<span class="marca-p">${CARA}</span>`;
  const hecho = [ESTADO.cuenta, ESTADO.whatsapp, ESTADO.propiedades>0, ESTADO.pagina];
  const vivo = Math.round(paso);
  let centro;

  if (paso === 1 && !ESTADO.cuenta){
    centro = `<div class="tarjeta-alta">${marca}
      <h4>Entra a Propticante</h4>
      <p>No hay formularios ni contraseñas nuevas. Entra con el correo que ya usas todos los días.</p>
      <button class="btn-goo" id="bt-google">
        <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.6z"/><path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3C3.7 20.9 7.6 23.5 12 23.5z"/><path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4l3.8-3z"/><path fill="#EA4335" d="M12 5.1c1.7 0 3.2.6 4.4 1.7l3.3-3.3C17.7 1.6 15.1.5 12 .5 7.6.5 3.7 3.1 1.8 6.8l3.8 3C6.5 7.1 9 5.1 12 5.1z"/></svg>
        Continuar con Google</button>
      <p class="nota-alta">De tu cuenta solo tomamos tu nombre y tu correo. Nada más.</p></div>`;
  } else if (paso < 2.5 && !ESTADO.whatsapp){
    centro = `<div class="tarjeta-alta">${marca}
      <h4>Conecta tu WhatsApp</h4>
      <p>Es el número por el que Propticante va a trabajar contigo. El de siempre, el que ya usas.</p>
      <div class="cuenta-goo"><span class="ini">${YO.ini}</span>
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
    await dormir(900);
    ESTADO.cuenta = true; pintaLista(); pintaAlta(2);
  });
  const c = $('#bt-codigo');
  if (c) c.addEventListener('click', async () => {
    c.disabled = true; c.textContent = 'Mandando…';
    await dormir(950); pintaAlta(2.5); escribeCodigo();
  });
  const al = $('#bt-alchat');
  if (al) al.addEventListener('click', () => toca('primermensaje'));
}

async function escribeCodigo(){
  const num = '482915';
  const cajas = $$('#codigo i');
  for (let i = 0; i < 6; i++){
    await dormir(250);
    if (!cajas[i] || !cajas[i].isConnected) return;
    cajas[i].textContent = num[i]; cajas[i].classList.add('lleno');
  }
  const b = $('#bt-verificar'); if (!b) return;
  b.disabled = false;
  b.addEventListener('click', async () => {
    b.disabled = true; b.textContent = 'Verificando…';
    await dormir(900);
    ESTADO.whatsapp = true; pintaLista(); pintaAlta(3);
  });
}

/* ════════════════════ 9 · la lista de chats ════════════════════ */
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

/* ════════════════════ 10 · Mi Oficina ════════════════════ */
function anota(e){
  entregas.unshift({...e, t_hora: hora()});
  pedidos.unshift({t:e.t, s:e.s, hora: hora(), k:e.k});
  refrescaTodo();
}
function refrescaTodo(){ pintaLista(); if (!$('#oficina').hidden) pintaPanel(); }

function pintaPanel(){
  const of = $('#of-cuerpo'); if (!of) return;
  $('#of-pedidos-n').textContent = pedidos.length;
  $('#of-cartera-n').textContent = ESTADO.propiedades;
  const hoy = new Date().toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long'});

  const filas = ESTADO.propiedades ? `
    <tr><td><span class="prop"><img src="${F}p0.jpg" alt="">
      <span><b>Casa · La Pradera</b><span>La Molina · 6 fotos</span></span></span></td>
      <td class="num">1 630 m²</td><td class="num">$2 100 000</td>
      <td><span class="pastilla coral">24% sobre su barrio</span></td></tr>`
    : `<tr><td colspan="4" style="padding:28px 16px;text-align:center;color:#7389AE;font-size:.82rem">
        Todavía no hay ninguna propiedad.<br>
        <b style="color:#0B1F45">Súbele una por WhatsApp</b> y aparece acá sola.</td></tr>`;

  const hitos = (pedidos.length ? pedidos
      : [{t:'Todavía no le pediste nada', s:'Lo que pidas por el chat aparece acá', hora:hora(), k:'vacio'}])
    .slice(0,6).map((p,i) => `<div class="hito">
      <span class="pto ${p.k==='vacio'?'gris':(i===0?'':'sol')}">${ico(
        p.k==='doc'?'i-doc':p.k==='foto'?'i-foto':p.k==='video'?'i-foto':'i-reloj')}</span>
      <span class="q"><b>${p.t}</b><span>${p.s}</span><span class="t">${p.hora}</span></span></div>`).join('');

  const cajas = entregas.length ? entregas.slice(0,6).map(e => `
    <div class="entrega ${e.k==='doc'?'papel':''}"><div class="mini">${
      e.k==='video' ? `<video src="${e.src}#t=1.5" preload="metadata" muted></video><span class="pz">${ico('i-play')}</span>`
      : e.k==='foto' ? `<img src="${e.src}" alt="">` : ico('i-doc')}</div>
      <div class="et"><b>${e.t}</b><span>${e.s.replace(' 1080×1920',' · vertical').replace(' 1080×1080',' · cuadrado')}</span></div>
    </div>`).join('')
    : `<p style="grid-column:1/-1;margin:0;padding:6px 0 10px;font-size:.78rem;color:#7389AE">
        Acá caen los videos, las fichas y los contratos que te entrega por el chat.</p>`;

  of.innerHTML = `
    <div class="of-cabeza">
      <div><h2>Buenas, ${YO.pila}</h2><p>${hoy[0].toUpperCase()+hoy.slice(1)} · Citigram La Molina</p></div>
      <div class="accion">
        <button class="plano" type="button">${ico('i-carpeta')}Subir propiedad</button>
        <button type="button" data-ira="movil">${ico('i-chat')}Hablar con Propticante</button>
      </div></div>
    <div class="kpis">
      <div class="kpi"><div class="et">Propiedades</div><div class="v">${ESTADO.propiedades}</div>
        <div class="d">${ESTADO.propiedades?'lista para salir':'ninguna todavía'}</div></div>
      <div class="kpi"><div class="et">Le pedí hoy</div><div class="v">${pedidos.length}</div>
        <div class="d">${pedidos.length?'todo entregado':'nada todavía'}</div></div>
      <div class="kpi sol"><div class="et">Lo que vale tu cartera</div>
        <div class="v">${ESTADO.propiedades?'$2,1 M':'—'}</div><div class="d">precio de publicación</div></div>
      <div class="kpi"><div class="et">Tu página</div><div class="v">${ESTADO.pagina?'en línea':'—'}</div>
        <div class="d">${ESTADO.pagina?'tupagina.pe/ysabel-alarcon':'se publica sola al subir una propiedad'}</div></div>
    </div>
    <div class="of-rejilla">
      <div class="caja"><h3>${ico('i-carpeta')}Mi cartera<span class="mas">${ESTADO.propiedades} propiedad${ESTADO.propiedades===1?'':'es'}</span></h3>
        <table class="cartera"><thead><tr><th>Propiedad</th><th>Terreno</th><th>Precio</th><th>Qué dice el analista</th></tr></thead>
        <tbody>${filas}</tbody></table></div>
      <div>
        <div class="caja"><h3>${ico('i-chispa')}Lo que le pedí hoy</h3><div class="linea-tiempo">${hitos}</div></div>
        <div class="caja" style="margin-top:13px"><h3>${ico('i-bajar')}Mis entregas</h3>
          <div class="entregas">${cajas}</div></div>
      </div></div>
    <div class="of-nota">${ico('i-info')}<span><b>El chat y esta oficina son el mismo sistema.</b>
      Lo que le pides por WhatsApp aparece acá sin que hagas nada, y lo que subes acá él ya lo sabe
      en el chat. La oficina es opcional: quien no quiera entrar, no entra.</span></div>`;
  $$('[data-ira]').forEach(b => b.addEventListener('click', () => vista('movil')));
}

/* ════════════════════ 11 · aparatos y escala ════════════════════ */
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
    if (enAlta) { if (!$('#alta').innerHTML.trim()) pintaAlta(ESTADO.cuenta ? 2 : 1); }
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

/* ════════════════════ 12 · el mapa del equipo, al pie ════════════════════ */
function pintaMapa(){
  $('#mapa').innerHTML = EQUIPO.map(e => `
    <div class="h"><b><i>${ico(e.ico)}</i>${e.n}</b>
      <p class="qhace">${e.q}</p>
      <ul>${e.sub.map(s => `<li>${s.n}</li>`).join('')}</ul></div>`).join('') + `
    <div class="h proximo"><b><i>${ico('i-chat')}</i>${PROXIMO.n}</b>
      <p class="qhace">${PROXIMO.q}</p>
      <ul><li class="falta">Etapa 2, todavía no existe</li></ul></div>`;
}

/* ════════════════════ 13 · arranque ════════════════════ */
function arranca(){
  pintaLista(); pintaHilos(); pintaMapa();
  limpiaChat();
  vista('panel');

  // engancha solo si el elemento existe. Cloudflare inyecta un script propio
  // en isdo.pe y el momento de ejecución no es el mismo que en GitHub Pages:
  // un enganche a ciegas tumbaba el arranque entero y la página quedaba muda.
  const al = (sel, ev, fn, raiz) => { const e = $(sel, raiz); if (e) e.addEventListener(ev, fn); };

  $$('#pestanas button').forEach(b => b.addEventListener('click', () => vista(b.dataset.vista)));
  al('#enviar', 'click', manda, conversa);
  al('#entrada', 'keydown', e => { if (e.key === 'Enter') manda(); }, conversa);
  al('#bt-repetir', 'click', () => { const g = guionActivo || ultimo; if (g) toca(g.id); });
  al('#bt-reiniciar', 'click', () => {
    ESTADO.cuenta = ESTADO.whatsapp = ESTADO.pagina = false; ESTADO.propiedades = 0;
    entregas.length = 0; pedidos.length = 0;
    limpiaChat(); pintaLista(); marcaLista(null);
    $('#explica').hidden = true;
    $('#alta').innerHTML = '';
    vista('panel'); pintaAlta(1);
  });

  const reloj = () => { const e = $('#hora-movil'); if (e) e.textContent = hora(); };
  reloj(); setInterval(reloj, 30000);
  window.addEventListener('resize', escala);
  requestAnimationFrame(escala);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(escala);

  setTimeout(() => toca('cuenta'), 350);
}

/* Se arranca con la página entera cargada. En isdo.pe, con el script que
   mete Cloudflare, «interactive» llegaba antes de tiempo. */
if (document.readyState === 'complete') arranca();
else window.addEventListener('load', arranca, { once:true });
})();
