/* ══════════════════════════════════════════════════════════════════════════
   PROPTICANTE · el motor de la simulación
   Una sola conversación que se muda entre los tres aparatos, un reproductor
   de guiones con tiempos de verdad, y un panel que se entera de lo que pasa
   en el chat — porque en el producto real son el mismo sistema.
   ══════════════════════════════════════════════════════════════════════════ */
(() => {
'use strict';

const $  = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const ico = (n,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24"><use href="#${n}"/></svg>`;
const dormir = ms => new Promise(r=>setTimeout(r,ms));
const hora = ()=>{const d=new Date();return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');};

let corrida = 0;          // token de cancelación del reproductor
let guionActivo = null;
let ultimo = null;          // el último guión tocado, para el botón Repetir
const entregas = [];      // lo que el chat le dejó al panel
const pedidos  = [];      // la bitácora que ve Mi Oficina

/* ════════════════════ 1 · el armazón de la conversación ════════════════════ */
const conversa = document.createElement('div');
conversa.className = 'conversa';
conversa.innerHTML = `
  <div class="ch-cabeza">
    <span class="volver">${ico('i-volver')}</span>
    <span class="cara"><svg><use href="#propti"/></svg></span>
    <div class="quien">
      <b>Propticante${'<svg class="verificado" viewBox="0 0 24 24"><use href="#i-verificado"/></svg>'}</b>
      <span class="vivo" id="estado-bot">en línea</span>
    </div>
    <span class="util">
      ${ico('i-video')}${ico('i-fono')}${ico('i-buscar')}${ico('i-mas')}
    </span>
  </div>
  <div class="ch-cuerpo" id="cuerpo"></div>
  <div class="ch-pie">
    <span class="ico">${ico('i-emoji')}</span>
    <span class="ico">${ico('i-clip')}</span>
    <div class="campo"><input id="entrada" placeholder="Escribe un mensaje" autocomplete="off" spellcheck="false"></div>
    <button class="enviar" id="enviar" aria-label="Enviar">${ico('i-enviar')}</button>
  </div>`;

const cuerpo = $('#cuerpo', conversa);
const entrada = $('#entrada', conversa);

/* ════════════════════ 2 · piezas de mensaje ════════════════════ */

function pie(mio){
  return `<span class="pie">${hora()}${mio?`<svg class="leido" viewBox="0 0 18 13"><use href="#i-tic2"/></svg>`:''}</span>`;
}

function burbuja(mio, dentro, extra=''){
  const d = document.createElement('div');
  d.className = 'glo ' + (mio ? 'sale' : 'entra') + (extra ? ' '+extra : '');
  d.innerHTML = dentro;
  return d;
}

function hazFicha(f){
  return `<div class="ficha ${f.clase||''}">
    <div class="cinta">${ico(f.ico||'i-chispa')}<b>${f.cinta}</b>${f.sello?`<span>${f.sello}</span>`:''}</div>
    <div class="cuerpo">${f.cuerpo}</div>
  </div>`;
}

function hazMedia(m){
  if (m.tipo === 'video'){
    const id = 'v'+Math.random().toString(36).slice(2,8);
    return `<span class="lienzo">
      <video id="${id}" ${m.cuadrado?'style="aspect-ratio:1/1;object-fit:cover"':''}
             src="${m.src}" playsinline preload="metadata" muted></video>
      <span class="play" data-reproduce="${id}"><i>${ico('i-play')}</i></span>
      ${m.sello?`<span class="sello">${ico('i-video')}${m.sello}</span>`:''}
    </span>`;
  }
  return `<span class="lienzo"><img src="${m.src}" alt="" loading="lazy"></span>`;
}

function hazFotos(lista){
  if (lista.length === 1) return `<span class="lienzo"><img src="${lista[0]}" alt="" loading="lazy"></span>`;
  const n = Math.min(lista.length, 4);
  const resto = lista.length - n;
  const celdas = lista.slice(0,n).map((s,i)=>
    `<span style="position:relative;overflow:hidden;border-radius:4px;aspect-ratio:1/1">
       <img src="${s}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block">
       ${(i===n-1 && resto>0)?`<span style="position:absolute;inset:0;background:rgba(7,17,51,.55);display:grid;place-items:center;color:#fff;font-size:1.2rem;font-weight:700">+${resto}</span>`:''}
     </span>`).join('');
  return `<span class="lienzo" style="display:grid;grid-template-columns:1fr 1fr;gap:3px;background:transparent">${celdas}</span>`;
}

function hazDoc(d){
  return `<span class="doc">
    <span class="hoja" style="color:#D93A32">${ico('i-doc')}<b>${d.tipo||'PDF'}</b></span>
    <span class="q"><b>${d.nombre}</b><span>${d.paginas?d.paginas+' páginas · ':''}${d.peso||''}</span></span>
    <span class="baja">${ico('i-bajar')}</span>
  </span>`;
}

function hazComparar(c){
  const id = 'c'+Math.random().toString(36).slice(2,8);
  return `<span class="lienzo" id="${id}" style="touch-action:none;cursor:ew-resize">
    <img src="${c.despues}" alt="después" style="display:block;width:100%">
    <span data-antes style="position:absolute;inset:0;width:50%;overflow:hidden">
      <img src="${c.antes}" alt="antes"
           style="display:block;width:${100*(1/.5)}%;max-width:none;filter:brightness(.68) saturate(.72) contrast(.92)">
    </span>
    <span data-riel style="position:absolute;top:0;bottom:0;left:50%;width:2px;background:#fff;
          box-shadow:0 0 7px rgba(0,0,0,.5);pointer-events:none">
      <span style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:30px;height:30px;
            border-radius:50%;background:#fff;box-shadow:0 2px 7px rgba(0,0,0,.4);display:grid;place-items:center;
            color:#0B1F45;font-size:.7rem;font-weight:800">⇄</span></span>
    <span class="sello" style="left:7px">antes</span>
    <span class="sello" style="left:auto;right:7px;background:rgba(42,123,255,.85)">después</span>
  </span>`;
}

function hazMenu(items){
  return `<span class="menu-bot">${items.map(m=>
    `<button type="button" data-menu="${m.n}"><span class="n">${m.n}</span>
      <span class="t"><b>${m.b}</b><span>${m.s}</span></span></button>`).join('')}</span>`;
}

function hazBotones(bs){
  return `<span class="wlista">${bs.map((b,i)=>
    `<button type="button" data-boton="${i}" ${b.apagado?'disabled':''}>${ico('i-flecha')}${b.txt}${
      b.nota?` <span class="pastilla gris" style="margin-left:auto">${b.nota}</span>`:''}</button>`).join('')}</span>`;
}

/* ════════════════════ 3 · pintar un paso ════════════════════ */

function pinta(paso){
  const mio = paso.de === 'yo';
  let dentro = '', clases = '';

  if (paso.ficha)    dentro += hazFicha(paso.ficha);
  if (paso.media)  { dentro += hazMedia(paso.media); clases = 'media'; }
  if (paso.fotos)  { dentro += hazFotos(paso.fotos); clases = 'media'; }
  if (paso.comparar){dentro += hazComparar(paso.comparar); clases = 'media'; }
  if (paso.doc)      dentro += hazDoc(paso.doc);

  if (paso.txt) dentro += (clases==='media' ? `<span class="rotulo">${paso.txt}</span>` : paso.txt);
  dentro += pie(mio);
  if (paso.menu)    dentro += hazMenu(paso.menu);
  if (paso.botones) dentro += hazBotones(paso.botones);

  const b = burbuja(mio, dentro, clases);
  cuerpo.appendChild(b);
  abajo();

  // el reproductor de video, el comparador y los botones quedan vivos
  $$('[data-reproduce]', b).forEach(p => p.addEventListener('click', () => {
    const v = $('#'+p.dataset.reproduce, b);
    if (!v) return;
    p.remove(); v.setAttribute('controls',''); v.play().catch(()=>{});
  }));
  $$('[data-riel]', b).forEach(() => activaComparar(b));
  $$('[data-menu]', b).forEach(bt => bt.addEventListener('click', () => {
    const m = MENU.find(x => x.n === +bt.dataset.menu);
    escribeYRutea(String(m.n), m.b);
  }));
  $$('[data-boton]', b).forEach(bt => bt.addEventListener('click', () => {
    const def = paso.botones[+bt.dataset.boton];
    if (def.responde) { resuelveBoton(def.responde); return; }
    if (def.va) { toca(def.va); return; }
    escribeYRutea(def.txt, def.txt);
  }));

  if (paso.entrega) anota(paso.entrega);
  return b;
}

function activaComparar(raiz){
  const caja = $('.lienzo[id]', raiz);
  if (!caja || caja.dataset.listo) return;
  caja.dataset.listo = '1';
  const antes = $('[data-antes]', caja), riel = $('[data-riel]', caja);
  const mueve = e => {
    const r = caja.getBoundingClientRect();
    const x = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width;
    const p = Math.max(.02, Math.min(.98, x));
    antes.style.width = (p*100)+'%';
    antes.firstElementChild.style.width = (100/p)+'%';
    riel.style.left = (p*100)+'%';
  };
  let arrastra = false;
  caja.addEventListener('pointerdown', e => { arrastra = true; caja.setPointerCapture(e.pointerId); mueve(e); });
  caja.addEventListener('pointermove', e => { if (arrastra) mueve(e); });
  caja.addEventListener('pointerup',   () => arrastra = false);
  caja.addEventListener('pointercancel',()=> arrastra = false);
}

function abajo(){ cuerpo.scrollTop = cuerpo.scrollHeight; }

function tecleando(){
  const t = document.createElement('div');
  t.className = 'tecleando';
  t.innerHTML = '<i></i><i></i><i></i>';
  cuerpo.appendChild(t); abajo();
  $('#estado-bot', conversa).textContent = 'escribiendo…';
  return t;
}
function dejaDeTeclear(t){
  t && t.remove();
  $('#estado-bot', conversa).textContent = 'en línea';
}

/* ════════════════════ 4 · el reproductor ════════════════════ */

let esperandoBoton = null;
function resuelveBoton(txt){
  if (esperandoBoton) { const f = esperandoBoton; esperandoBoton = null; f(txt); }
}

async function reproduce(guion){
  const mio = ++corrida;
  guionActivo = guion;
  marcaLista(guion.id);
  apunta(guion);

  for (const paso of guion.pasos){
    if (mio !== corrida) return;

    if (paso.espera === 'boton'){
      const elegido = await new Promise(res => {
        esperandoBoton = res;
        // si nadie toca en 4,5 s, el guión sigue solo con la opción del libreto
        setTimeout(() => { if (esperandoBoton === res) { esperandoBoton = null; res(null); } }, 4500);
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
      if (mio !== corrida) return;
    } else {
      await dormir(paso.pausa != null ? paso.pausa : 480);
      if (mio !== corrida) return;
    }
    pinta(paso);
  }
  guionActivo = null;
}

function saltaAlFinal(){
  const g = guionActivo || ultimo;
  if (!g) return;
  corrida++;                       // corta la reproducción en curso
  limpia(false);
  $$('.tecleando', cuerpo).forEach(x=>x.remove());
  $('#estado-bot', conversa).textContent = 'en línea';
  esperandoBoton = null;
  g.pasos.forEach(p => { if (p.espera === 'boton') pinta({de:'yo', txt:p.txt}); else pinta(p); });
  guionActivo = null;
  abajo();
}

/* ════════════════════ 5 · entrada libre ════════════════════ */

const pela = s => (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();

function rutea(texto){
  const t = pela(texto);
  if (/^\d+$/.test(t)){
    const m = MENU.find(x => x.n === +t);
    if (m) return mapaMenu[m.n] || 'saludo';
  }
  for (const [id, palabras] of ATAJOS)
    if (palabras.some(p => t.includes(pela(p)))) return id;
  return null;
}
const mapaMenu = {1:'precio', 2:'video', 3:'contrato', 4:'papeles', 5:'pagina', 6:'oficina'};

function escribeYRutea(valor, visible){
  entrada.value = visible || valor;
  manda();
}

async function manda(){
  const txt = entrada.value.trim();
  if (!txt) return;
  entrada.value = '';
  if (esperandoBoton){ resuelveBoton(txt); return; }

  corrida++;                                   // lo que el agente escribe manda
  guionActivo = null;
  pinta({de:'yo', txt});

  const destino = rutea(txt);
  await dormir(500);

  if (destino === 'oficina'){
    const t = tecleando(); await dormir(900); dejaDeTeclear(t);
    pinta({de:'bot', txt:'Tu oficina está acá: abre la pestaña <b>Mi Oficina</b> arriba. '+
      'Ahí ves tu cartera, lo que me pediste y todo lo que te entregué.'});
    return;
  }
  const g = GUIONES.find(x => x.id === destino);
  if (!g){
    const t = tecleando(); await dormir(1100); dejaDeTeclear(t);
    pinta({de:'bot', txt:'Eso todavía no lo sé hacer, y prefiero decírtelo a inventarte una respuesta.'});
    pinta({de:'bot', txt:'Esto sí puedo:', menu:MENU});
    return;
  }
  // se salta el primer paso: el agente ya escribió lo suyo
  await reproduce({...g, pasos: g.pasos.slice(1)});
}

/* ════════════════════ 6 · la lista de guiones ════════════════════ */

function pintaLista(){
  $('#lista').innerHTML = GUIONES.map((g,i)=>
    `<li><button type="button" data-guion="${g.id}" aria-current="false">
      <span class="n">${i+1}</span>
      <span class="tx"><b>${g.t}</b><span>${g.s}</span></span>
    </button></li>`).join('');
  $$('#lista button').forEach(b => b.addEventListener('click', () => toca(b.dataset.guion)));
}
function marcaLista(id){
  $$('#lista button').forEach(b => b.setAttribute('aria-current', String(b.dataset.guion === id)));
}

function toca(id){
  const g = GUIONES.find(x => x.id === id);
  if (!g) return;
  ultimo = g;
  corrida++;
  limpia(false);
  reproduce(g);
}

function limpia(todo=true){
  corrida++;
  guionActivo = null;
  cuerpo.innerHTML = `<div class="dia">HOY</div>
    <div class="aviso-cifrado">${ico('i-candado')} Los mensajes están cifrados de extremo a extremo.</div>`;
  if (todo) marcaLista(null);
  abajo();
}

/* ════════════════════ 7 · la lista de chats (tableta y web) ════════════════════ */

const OTROS = [
  {ini:'MR', n:'María Rojas · dueña Pradera', p:'¿Alguna visita esta semana?', h:'9:12', c:'#F08A3C'},
  {ini:'CG', n:'Carlos (comprador Surco)',    p:'Me interesa el de Chacarilla', h:'8:47', c:'#2A7BFF', no:2},
  {ini:'EQ', n:'Equipo Citigram',             p:'Ysabel: mando los papeles hoy', h:'Ayer', c:'#1FA855'},
  {ini:'JP', n:'Jim Pino',                    p:'¿Probaste el video nuevo?',    h:'Ayer', c:'#1340C8'},
  {ini:'NO', n:'Notaría Paino',               p:'Minuta lista para revisión',   h:'Vie',  c:'#667781'},
];

function pintaHilos(){
  $$('[data-hilos]').forEach(cont => {
    cont.innerHTML = `
      <div class="hilo vivo">
        <span class="cara"><svg><use href="#propti"/></svg></span>
        <span class="q">
          <span class="l1"><b>Propticante</b><span class="hora">${hora()}</span></span>
          <span class="l2"><p><svg viewBox="0 0 18 13" style="color:#53BDEB"><use href="#i-tic2"/></svg>Tu practicante inmobiliario</p></span>
        </span>
      </div>` + OTROS.map(o=>`
      <div class="hilo">
        <span class="cara" style="background:${o.c}">${o.ini}</span>
        <span class="q">
          <span class="l1"><b>${o.n}</b><span class="hora">${o.h}</span></span>
          <span class="l2"><p>${o.p}</p>${o.no?`<span class="globito">${o.no}</span>`:''}</span>
        </span>
      </div>`).join('');
  });
}

/* ════════════════════ 8 · Mi Oficina ════════════════════ */

function anota(e){
  entregas.unshift({...e, t_hora: hora()});
  pedidos.unshift({t:e.t, s:e.s, hora: hora(), k:e.k});
  $('#of-pedidos-n').textContent = pedidos.length;
  pintaPanel();
}

function pintaPanel(){
  const hechos = pedidos.length;
  const hoy = new Date().toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long'});

  const filas = CARTERA.slice(0,7).map((p,i)=>{
    const est = i===0 ? ['ok','Lista para salir'] : i===1 ? ['sol','Falta el video'] :
                i===2 ? ['ok','Lista para salir'] : i===3 ? ['coral','Precio alto'] :
                i===4 ? ['gris','En captación'] : i===5 ? ['ok','Lista para salir'] : ['sol','Faltan papeles'];
    return `<tr>
      <td><span class="prop">
        <img src="${F}p${i%5}.jpg" alt="">
        <span><b>${p.q}</b><span>${p.id} · ${p.fotos} fotos</span></span></span></td>
      <td style="font-size:.73rem;color:#5B749F">${p.d.split(' · ')[0]}</td>
      <td class="num">${p.d.split(' · ').slice(-1)[0]}</td>
      <td><span class="pastilla ${est[0]}">${est[1]}</span></td>
    </tr>`;
  }).join('');

  const hitos = (pedidos.length ? pedidos : [
      {t:'Todavía no le pediste nada hoy', s:'Abre una conversación en el chat y vuelve acá', hora:hora(), k:'vacio'}
    ]).slice(0,6).map((p,i)=>`
    <div class="hito">
      <span class="pto ${p.k==='vacio'?'gris':(i===0?'':'sol')}">${ico(
        p.k==='video'?'i-foto':p.k==='doc'?'i-doc':p.k==='foto'?'i-foto':'i-reloj')}</span>
      <span class="q"><b>${p.t}</b><span>${p.s}</span><span class="t">${p.hora}</span></span>
    </div>`).join('');

  const cajas = entregas.length ? entregas.slice(0,6).map(e=>`
    <div class="entrega ${e.k==='doc'?'papel':''}">
      <div class="mini">${
        e.k==='video' ? `<video src="${e.src}#t=1.5" preload="metadata" muted></video><span class="pz">${ico('i-play')}</span>`
        : e.k==='foto' ? `<img src="${e.src}" alt="">`
        : ico('i-doc')}</div>
      <div class="et"><b>${e.t}</b><span>${e.s.replace(' 1080×1920',' · vertical').replace(' 1080×1080',' · cuadrado')}</span></div>
    </div>`).join('') :
    `<p style="grid-column:1/-1;margin:0;padding:6px 0 10px;font-size:.78rem;color:#7389AE">
      Acá caen los videos, las fichas y los contratos que te entrego por el chat. Todavía no hay ninguno de hoy.</p>`;

  $('#of-cuerpo').innerHTML = `
    <div class="of-cabeza">
      <div><h2>Buenas, Luis</h2><p>${hoy[0].toUpperCase()+hoy.slice(1)} · Citigram La Molina</p></div>
      <div class="accion">
        <button class="plano" type="button">${ico('i-carpeta')}Subir propiedad</button>
        <button type="button" data-ira="movil">${ico('i-chat')}Hablar con Propticante</button>
      </div>
    </div>

    <div class="kpis">
      <div class="kpi"><div class="et">Propiedades activas</div><div class="v">10</div>
        <div class="d">3 listas para salir</div></div>
      <div class="kpi"><div class="et">Le pedí hoy</div><div class="v">${hechos}</div>
        <div class="d">${hechos ? 'todo entregado' : 'nada todavía'}</div></div>
      <div class="kpi sol"><div class="et">Valor de la cartera</div><div class="v">$11,2 M</div>
        <div class="d">precio de publicación</div></div>
      <div class="kpi"><div class="et">Mi página</div><div class="v">4,8</div>
        <div class="d"><b>23 reseñas</b> verificadas</div></div>
    </div>

    <div class="of-rejilla">
      <div class="caja">
        <h3>${ico('i-carpeta')}Mi cartera<span class="mas">10 propiedades · ver todas</span></h3>
        <table class="cartera">
          <thead><tr><th>Propiedad</th><th>Distrito</th><th>Precio</th><th>Estado</th></tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
      <div>
        <div class="caja">
          <h3>${ico('i-chispa')}Lo que le pedí hoy</h3>
          <div class="linea-tiempo">${hitos}</div>
        </div>
        <div class="caja" style="margin-top:13px">
          <h3>${ico('i-bajar')}Mis entregas</h3>
          <div class="entregas">${cajas}</div>
        </div>
      </div>
    </div>

    <div class="of-nota">${ico('i-info')}
      <span><b>El chat y este panel son el mismo sistema.</b> Lo que le pides a Propticante por WhatsApp
      aparece acá sin que hagas nada, y lo que subes acá él ya lo sabe en el chat.
      El panel es opcional: el agente que no quiera entrar, no entra.</span></div>`;

  $$('[data-ira]').forEach(b => b.addEventListener('click', () => vista('movil')));
  $('#of-cartera-n').textContent = CARTERA.length;
}

/* ════════════════════ 9 · aparatos, escala y arranque ════════════════════ */

let vistaActual = 'movil';

function vista(v){
  vistaActual = v;
  $$('#pestanas button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.vista === v)));
  $$('.aparato').forEach(a => a.hidden = a.dataset.vista !== v);
  const caja = $(`[data-caja="${v}"]`);
  if (caja && conversa.parentElement !== caja){ caja.appendChild(conversa); abajo(); }
  escala();
}

/* El tamaño de cada aparato es FIJO y se declara acá: medirlo con
   getBoundingClientRect devuelve el tamaño YA escalado y el cálculo nunca
   converge (bucle del ResizeObserver). Esto es la regla del primer
   pantallazo: el 100% lo calcula la máquina, no el que mira. */
const TAM = {movil:[390,844], tableta:[1080,760], web:[1240,790], panel:[1280,812]};

function escala(){
  const marco = $('.marco'), cap = $('#escala');
  const med = TAM[vistaActual];
  if (!marco || !cap || !med) return;
  const [w,h] = med;
  const dispW = marco.clientWidth;
  const dispH = Math.max(380, window.innerHeight - marco.getBoundingClientRect().top - 22);
  const k = Math.min(1, dispW / w, dispH / h);
  // el envoltorio ocupa el tamaño YA escalado; el aparato es el que se encoge
  cap.style.width  = Math.round(w * k) + 'px';
  cap.style.height = Math.round(h * k) + 'px';
  const vivo = $(`.aparato[data-vista="${vistaActual}"]`);
  if (vivo) vivo.style.transform = `scale(${k.toFixed(4)})`;
}

function pintaMapa(){
  $('#mapa').innerHTML = MAPA.map(h=>`
    <div class="h">
      <b><i>${ico(h.ico)}</i>${h.t}</b>
      <ul>${h.sub.map(([s,ok])=>`<li class="${ok?'':'falta'}">${s}</li>`).join('')}</ul>
    </div>`).join('');
}

function apunta(){ /* reservado: telemetría del demo */ }

function arranca(){
  pintaLista(); pintaHilos(); pintaMapa(); pintaPanel();
  vista('movil');
  limpia();

  $$('#pestanas button').forEach(b => b.addEventListener('click', () => vista(b.dataset.vista)));
  $('#enviar', conversa).addEventListener('click', manda);
  entrada.addEventListener('keydown', e => { if (e.key === 'Enter') manda(); });
  $('#bt-repetir').addEventListener('click', () => { const g = guionActivo || ultimo; if (g) toca(g.id); });
  $('#bt-saltar').addEventListener('click', saltaAlFinal);
  $('#bt-limpiar').addEventListener('click', () => limpia());

  const reloj = () => { const e = $('#hora-movil'); if (e) e.textContent = hora(); };
  reloj(); setInterval(reloj, 30000);

  window.addEventListener('resize', escala);
  // dos pasadas: una ya y otra cuando las fuentes terminan de cargar
  requestAnimationFrame(escala);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(escala);

  // arranca con la presentación: es lo primero que Jim pidió ver
  setTimeout(() => toca('saludo'), 450);
}

document.readyState === 'loading'
  ? document.addEventListener('DOMContentLoaded', arranca)
  : arranca();
})();
