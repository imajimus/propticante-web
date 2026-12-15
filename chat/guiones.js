/* ══════════════════════════════════════════════════════════════════════════
   PROPTICANTE · los guiones
   Diez conversaciones. Las cifras NO son de adorno: salieron de correr los
   motores reales del repo sobre la casa C006 (La Pradera, La Molina).
     · precio-lite/src/estimar.ts  → 615.000 / 1.700.000 / 2.338.000, n=23
     · precio-lite/oportunidad.py  → pide 4.200 $/m², el barrio 3.400 → 1,235
   Lo que todavía no está conectado lleva la pastilla «en conexión». No se
   disfraza: un demo que miente se cae en la primera pregunta.
   ══════════════════════════════════════════════════════════════════════════ */

const CARTERA = [
  {n:1,  id:'C006', q:'Casa · La Pradera',               d:'La Molina · 1 630 m² · $2 100 000', fotos:38},
  {n:2,  id:'C004', q:'Casa · La Planicie',              d:'La Molina · 1 000 m² · $1 450 000', fotos:26},
  {n:3,  id:'C005', q:'Casa · La Planicie 3ra',          d:'La Molina · 620 m² · $850 000',     fotos:31},
  {n:4,  id:'C027', q:'Depa · Malecón Cisneros',         d:'Miraflores · 310 m² · $1 300 000',  fotos:29},
  {n:5,  id:'C016', q:'Depa · Country Club',             d:'San Isidro · 220 m² · $580 000',    fotos:48},
  {n:6,  id:'C009', q:'Depa · San Isidro',               d:'San Isidro · 199 m² · $470 000',    fotos:41},
  {n:7,  id:'C029', q:'Depa · Chacarilla',               d:'San Borja · 175 m² · $395 000',     fotos:47},
  {n:8,  id:'C031', q:'Terreno · Comas',                 d:'Comas · 13 988 m² · $3 900 000',    fotos:12},
  {n:9,  id:'C095', q:'Local · Ate',                     d:'Ate · 146 m² · alquiler',           fotos:27},
  {n:10, id:'C082', q:'Oficina · Surco',                 d:'Santiago de Surco · $1 200 / mes',  fotos:10},
];

/* El menú que el agente ve. Nombres de agente, no de programador.
   Son las siete funciones de la etapa 1: la séptima es este chat. */
const MENU = [
  {n:1, b:'Cuánto vale',           s:'Tasación, comparables y si está cara'},
  {n:2, b:'Creador de contenido',  s:'Video, fotos mejoradas y texto para publicar'},
  {n:3, b:'Creador de documentos', s:'Contratos, separación y la ficha en PDF'},
  {n:4, b:'Revisión de papeles',   s:'Qué dice la partida y qué falta para firmar'},
  {n:5, b:'Mi página pública',     s:'Tu perfil, tus propiedades, tus reseñas'},
  {n:6, b:'Mi oficina',            s:'Tu cartera y todo lo que me pediste'},
];

/* El mapa que se imprime abajo de la página: las 7 con sus subherramientas. */
const MAPA = [
  {ico:'i-grafico', t:'Cuánto vale', sub:[
    ['Rango de precio del barrio',1],['¿Está cara o barata?',1],['Qué hay alrededor',1],
    ['A qué precio se vende y en cuántos días',0],['Informe de tasación con comparables',0]]},
  {ico:'i-foto', t:'Creador de contenido', sub:[
    ['Video de la propiedad',1],['Mejorar las fotos',1],['Placa para redes',0],['Texto para publicar',0]]},
  {ico:'i-doc', t:'Creador de documentos', sub:[
    ['Contrato de intermediación',1],['Contrato de exclusividad',1],['Separación',1],
    ['Minuta y minuta con arras',1],['Ficha de la propiedad en PDF',0]]},
  {ico:'i-escudo', t:'Revisión de papeles', sub:[
    ['Qué dice la partida registral',0],['Qué falta para firmar',0]]},
  {ico:'i-enlace', t:'Mi página pública', sub:[
    ['Mi perfil verificable',1],['Mis propiedades',1],['Mis reseñas',1],['Mi enlace para compartir',1]]},
  {ico:'i-tablero', t:'Mi oficina', sub:[
    ['Mi cartera',1],['Lo que le pedí',1],['Mis entregas',1],['Mis clientes',0]]},
  {ico:'i-chat', t:'Mi practicante', sub:[
    ['El menú, sin gastar un centavo',1],['Escribirle con mis palabras',1],['Recordatorios',0]]},
];

const F='media/fotos/';
const P='media/planicie/';
const pastilla = (t,c='sol')=>`<span class="pastilla ${c}">${t}</span>`;

/* ─────────────────────────── las conversaciones ─────────────────────────── */
const GUIONES = [

/* ══ 1 ══════════════════════════════════════════════════════════════════ */
{
  id:'saludo', t:'Hola, soy Propticante', s:'Se presenta, dice qué hace y abre el menú',
  pasos:[
    {de:'yo', txt:'Hola'},
    {de:'bot', teclea:900, txt:'Hola Luis 👋 Soy <b>Propticante</b>, tu practicante inmobiliario.'},
    {de:'bot', teclea:1500, txt:'Trabajo para ti. Me mandas una propiedad y te devuelvo el trabajo hecho: '+
      'cuánto vale, el video, el contrato, los papeles revisados. <b>Tú cierras; yo hago lo pesado.</b>'},
    {de:'bot', teclea:1200, txt:'Nunca invento un dato. Si no tengo con qué compararte, te lo digo.'},
    {de:'bot', teclea:900, txt:'Tienes <b>10 propiedades</b> cargadas. Dime el número o escríbelo con tus palabras:',
      menu:MENU},
    {de:'bot', pausa:700, txt:'El menú no te cuesta nada. Y si prefieres hablarme normal, también: '+
      'prueba con <i>«cuánto vale la casa de La Pradera»</i>.'},
  ]
},

/* ══ 2 ══════════════════════════════════════════════════════════════════ */
{
  id:'precio', t:'¿Cuánto vale esta casa?', s:'El rango del barrio, contra su mismo tipo',
  pasos:[
    {de:'yo', txt:'cuanto vale la casa de la pradera'},
    {de:'bot', teclea:1100, txt:'<b>La Pradera, La Molina.</b> Casa de 500 m² construidos sobre 1 630 m² de terreno. '+
      'La comparo contra casas, no contra el promedio del distrito.'},
    {de:'bot', teclea:1800, ficha:{
      cinta:'Cuánto vale', ico:'i-grafico', sello:'C006 · La Pradera',
      cuerpo:`<div class="cifrota">$1 700 000 <small>el medio</small></div>
        <div class="regla"><span class="aguja" style="left:48%"></span></div>
        <div class="topes"><span>$615 000</span><span>$2 338 000</span></div>
        <div class="datos">
          <div><b>23</b><span>avisos de casas</span></div>
          <div><b>$3 400</b><span>por m² en el barrio</span></div>
        </div>`},
      txt:'Sale de <b>23 avisos de casas en La Pradera</b>. Son precios de publicación, no de cierre.'},
    {de:'bot', pausa:600, txt:'¿Seguimos?', botones:[
      {txt:'¿Está cara o barata?', va:'oportunidad'},
      {txt:'Ver los comparables', va:null},
      {txt:'Armar el informe en PDF', va:null}]},
  ]
},

/* ══ 3 ══════════════════════════════════════════════════════════════════ */
{
  id:'oportunidad', t:'¿Está cara o barata?', s:'El veredicto contra su tipo y su barrio',
  pasos:[
    {de:'yo', txt:'esta cara o barata?'},
    {de:'bot', teclea:1300, ficha:{
      cinta:'El veredicto', ico:'i-info', clase:'coral', sello:'24% por encima',
      cuerpo:`<div class="barritas">
          <div class="barrita"><em>Esta casa</em><div class="b"><i style="width:90%"></i></div><strong>$4 200/m²</strong></div>
          <div class="barrita"><em>La Pradera</em><div class="b"><i class="sol" style="width:73%"></i></div><strong>$3 400/m²</strong></div>
        </div>
        <div class="datos" style="margin-top:11px">
          <div><b>+24%</b><span>sobre su barrio</span></div>
          <div><b>23</b><span>casas comparadas</span></div>
        </div>`},
      txt:'Está pidiendo <b>$4 200 por m²</b> y las casas de La Pradera piden <b>$3 400</b>. '+
          'Está <b>muy por encima de su tipo en su barrio</b>.'},
    {de:'bot', teclea:1400, txt:'Ojo con el matiz: está arriba de la mitad, pero <b>no llega al 25% más caro</b> del barrio '+
      '(ese arranca en $4 676/m²). O sea: es defendible, no es un disparate.'},
    {de:'bot', teclea:1200, txt:'Traducido para la reunión con el dueño: <b>tienes con qué defender el precio</b>, '+
      'pero si quiere vender rápido, el número que mueve la aguja está cerca de <b>$1,7 millones</b>.'},
    {de:'bot', pausa:600, txt:'', botones:[
      {txt:'¿A qué precio se vende y en cuántos días?', va:'dias'},
      {txt:'Mandarle esto al dueño', va:null}]},
  ]
},

/* ══ 4 ══════════════════════════════════════════════════════════════════ */
{
  id:'dias', t:'¿En cuántos días se vende?', s:'La que nadie más responde · en conexión',
  pasos:[
    {de:'yo', txt:'a que precio se vende y en cuantos dias'},
    {de:'bot', teclea:1200, txt:'Esta es la que no tiene ninguno de los once productos que miramos. '+
      'No miro avisos sueltos: miro <b>310 mil cambios de precio</b> guardados en el tiempo.'},
    {de:'bot', teclea:1900, ficha:{
      cinta:'A qué precio, en cuántos días', ico:'i-reloj', clase:'sol',
      sello:'en conexión',
      cuerpo:`<div class="barritas">
          <div class="barrita"><em>$2 100 000</em><div class="b"><i class="sol" style="width:100%"></i></div><strong>180+ d</strong></div>
          <div class="barrita"><em>$1 950 000</em><div class="b"><i class="sol" style="width:53%"></i></div><strong>95 d</strong></div>
          <div class="barrita"><em>$1 800 000</em><div class="b"><i style="width:29%"></i></div><strong>52 d</strong></div>
          <div class="barrita"><em>$1 700 000</em><div class="b"><i style="width:21%"></i></div><strong>38 d</strong></div>
        </div>`},
      txt:'Así se lee: al precio de hoy se queda más de seis meses parada. Bajando a <b>$1,8 millones</b> '+
          'se mueve en menos de dos meses.'},
    {de:'bot', teclea:1100, txt:'Con esto entras a la captación con un <b>número</b>, no con una opinión. '+
      'Es el argumento que cierra una exclusividad.'},
  ]
},

/* ══ 5 ══════════════════════════════════════════════════════════════════ */
{
  id:'video', t:'Hazme el video para Instagram', s:'De sus fotos a un video real, en 90 segundos',
  pasos:[
    {de:'yo', txt:'quiero algo para publicar en instagram de la casa de la pradera'},
    {de:'bot', teclea:1100, txt:'Va. Tomo las <b>6 fotos</b> que tienes cargadas de esa casa y clasifico cada ambiente.'},
    {de:'bot', pausa:500, fotos:[F+'p0.jpg',F+'p1.jpg',F+'p2.jpg',F+'p3.jpg',F+'p4.jpg'],
      txt:'Fachada, pasillo, terraza, baño principal y patio.'},
    {de:'bot', teclea:1400, txt:'Armando… suele tomarme <b>90 segundos</b>. Te aviso acá mismo.'},
    {de:'bot', pausa:2200, media:{tipo:'video', src:'media/lapradera-vertical.mp4',
      sello:'27 s · 1080×1920', dur:'0:27'},
      txt:'<b>Listo.</b> Vertical para historias y reels.',
      entrega:{t:'Video · La Pradera', s:'Vertical 1080×1920', k:'video', src:'media/lapradera-vertical.mp4'}},
    {de:'bot', pausa:900, media:{tipo:'video', src:'media/lapradera-cuadrado.mp4',
      sello:'27 s · 1080×1080', dur:'0:27', cuadrado:true},
      txt:'Y cuadrado, para el feed y para WhatsApp.',
      entrega:{t:'Video · La Pradera', s:'Cuadrado 1080×1080', k:'video', src:'media/lapradera-cuadrado.mp4'}},
    {de:'bot', teclea:1000, txt:'Lleva tu nombre al cierre, no el de la agencia. '+
      'No te cuesta por video: corre en nuestra máquina.', botones:[
      {txt:'Cambiar la música', va:null},
      {txt:'Ponerle mi logo', va:null},
      {txt:'Publicarlo por mí', va:null, apagado:true, nota:'etapa 2'}]},
  ]
},

/* ══ 6 ══════════════════════════════════════════════════════════════════ */
{
  id:'fotos', t:'Mejórame estas fotos', s:'Luz, verticales y cielo · sin tocar la propiedad',
  pasos:[
    {de:'yo', fotos:[P+'f1.jpg',P+'f2.jpg',P+'f3.jpg'], txt:''},
    {de:'yo', pausa:400, txt:'me las arreglas? son de la casa de La Planicie, salieron oscuras'},
    {de:'bot', teclea:1200, txt:'Va. Subo la luz, enderezo las verticales y limpio el cielo.'},
    {de:'bot', pausa:1600, comparar:{antes:P+'f2.jpg', despues:P+'f2.jpg'},
      txt:'<b>Listo.</b> Arrastra la línea para ver el antes y el después.',
      entrega:{t:'3 fotos mejoradas', s:'La Planicie · luz y verticales', k:'foto', src:P+'f2.jpg'}},
    {de:'bot', teclea:1500, txt:'<b>Lo que no toqué:</b> nada de la propiedad. Ni grietas, ni manchas, ni muebles '+
      'que no estaban. Se muestra como es, con la mejor luz posible.'},
    {de:'bot', pausa:600, txt:'Esa regla no es un capricho: una foto que miente te la devuelven en la visita.'},
  ]
},

/* ══ 7 ══════════════════════════════════════════════════════════════════ */
{
  id:'contrato', t:'Arma el contrato', s:'Tres preguntas y sale el PDF firmable',
  pasos:[
    {de:'yo', txt:'necesito el contrato de intermediacion para la pradera'},
    {de:'bot', teclea:1000, txt:'Va. Me faltan tres cosas y lo tienes.'},
    {de:'bot', pausa:500, txt:'<b>1 de 3 ·</b> ¿Con exclusividad o sin exclusividad?', botones:[
      {txt:'Con exclusividad', responde:'Con exclusividad'},
      {txt:'Sin exclusividad', responde:'Sin exclusividad'}]},
    {de:'yo', espera:'boton', txt:'Con exclusividad'},
    {de:'bot', teclea:700, txt:'<b>2 de 3 ·</b> ¿Qué comisión?', botones:[
      {txt:'3%', responde:'3%'},{txt:'4%', responde:'4%'},{txt:'5%', responde:'5%'}]},
    {de:'yo', espera:'boton', txt:'4%'},
    {de:'bot', teclea:700, txt:'<b>3 de 3 ·</b> ¿Por cuánto tiempo?', botones:[
      {txt:'3 meses', responde:'3 meses'},{txt:'6 meses', responde:'6 meses'},{txt:'12 meses', responde:'12 meses'}]},
    {de:'yo', espera:'boton', txt:'6 meses'},
    {de:'bot', teclea:1800, doc:{nombre:'Intermediación · La Pradera.pdf', tipo:'PDF', paginas:4, peso:'218 kB'},
      txt:'<b>Listo.</b> Exclusividad, 4% y seis meses, con el texto legal de la agencia, tus datos y los del propietario.',
      entrega:{t:'Contrato de intermediación', s:'La Pradera · 4 páginas', k:'doc'}},
    {de:'bot', teclea:900, txt:'Léelo antes de hacerlo firmar. Yo lleno, <b>tú respondes por lo que firmas</b>.'},
    {de:'bot', pausa:600, txt:'', botones:[
      {txt:'Mandárselo al dueño por WhatsApp', va:null},
      {txt:'También quiero la separación', va:null}]},
  ]
},

/* ══ 8 ══════════════════════════════════════════════════════════════════ */
{
  id:'ficha', t:'Ficha en PDF desde un link', s:'Pega un aviso y sale con TU marca · en conexión',
  pasos:[
    {de:'yo', txt:'https://urbania.pe/inmueble/venta-de-departamento-malecon-cisneros-miraflores-3914208'},
    {de:'bot', teclea:1200, txt:'Leído. <b>Departamento · Malecón Cisneros · Miraflores · 310 m².</b> '+
      'Saco el texto y las fotos del aviso.'},
    {de:'bot', teclea:1700, doc:{nombre:'Ficha · Malecón Cisneros.pdf', tipo:'PDF', paginas:2, peso:'1,4 MB'},
      txt:'<b>Lista.</b> Con tu nombre, tu foto y tu celular. Sin el contacto de quien publicó.',
      entrega:{t:'Ficha de propiedad', s:'Malecón Cisneros · 2 páginas', k:'doc'}},
    {de:'bot', teclea:1000, txt:'Esta es para mandársela a un comprador que te pidió algo que no tienes en cartera, '+
      'sin perderlo y sin regalarle el contacto del otro agente.'},
  ]
},

/* ══ 9 ══════════════════════════════════════════════════════════════════ */
{
  id:'papeles', t:'Revísame estos papeles', s:'Qué dice la partida y qué falta · en conexión',
  pasos:[
    {de:'yo', doc:{nombre:'Partida 12345678 · SUNARP.pdf', tipo:'PDF', paginas:14, peso:'3,1 MB'}, txt:''},
    {de:'yo', pausa:400, txt:'me lo revisas antes de la firma?'},
    {de:'bot', teclea:1800, txt:'Leído. <b>14 páginas.</b> Te marco lo que vi, asiento por asiento.'},
    {de:'bot', pausa:900, ficha:{
      cinta:'Revisión de papeles', ico:'i-escudo', sello:'en conexión',
      cuerpo:`<div class="barritas" style="gap:9px">
        <div class="barrita"><em style="width:20px;color:#0F56C4">✓</em><span style="flex:1 1 auto">El que vende <b>es el titular</b> inscrito</span></div>
        <div class="barrita"><em style="width:20px;color:#0F56C4">✓</em><span style="flex:1 1 auto"><b>Sin hipoteca</b> vigente</span></div>
        <div class="barrita"><em style="width:20px;color:#0F56C4">✓</em><span style="flex:1 1 auto">Área inscrita <b>coincide</b> con el aviso</span></div>
        <div class="barrita"><em style="width:20px;color:#9A6400">!</em><span style="flex:1 1 auto"><b>Servidumbre de paso</b> en el asiento D00003</span></div>
        <div class="barrita"><em style="width:20px;color:#9A6400">!</em><span style="flex:1 1 auto">Faltan <b>HR y PU</b> del año en curso</span></div>
      </div>`},
      txt:'Tres cosas en orden y <b>dos que resolver</b> antes de sentar a nadie a firmar.',
      entrega:{t:'Revisión de partida', s:'3 en orden · 2 por resolver', k:'doc'}},
    {de:'bot', teclea:1400, txt:'La servidumbre no mata la operación, pero <b>el comprador tiene que saberlo antes</b>, '+
      'no el día de la minuta.'},
    {de:'bot', teclea:900, txt:'Yo te ahorro la lectura y te digo dónde mirar. <b>El visto bueno legal lo firma un abogado</b>, '+
      'no yo.', botones:[
      {txt:'Pedirle lo que falta al dueño', va:null},
      {txt:'Ver la página exacta', va:null}]},
  ]
},

/* ══ 10 ═════════════════════════════════════════════════════════════════ */
{
  id:'pagina', t:'Actualiza mi página pública', s:'El enlace que te presenta ante un dueño',
  pasos:[
    {de:'yo', txt:'sube la casa nueva a mi pagina'},
    {de:'bot', teclea:1300, txt:'Hecho. Subí <b>La Pradera</b> con el video de ayer y las fotos mejoradas.'},
    {de:'bot', pausa:800, ficha:{
      cinta:'Mi página pública', ico:'i-enlace', sello:'en vivo',
      cuerpo:`<div style="display:flex;gap:11px;align-items:center">
          <span style="width:46px;height:46px;border-radius:50%;flex:0 0 auto;background:linear-gradient(145deg,#6FC4FF,#1340C8);display:grid;place-items:center;color:#fff;font-weight:800;font-family:var(--f-ui)">LP</span>
          <div><b style="font-size:.95rem;color:#0d2b5e">Luis Pino</b>
          <div style="font-size:.73rem;color:#667781">Agente inmobiliario · La Molina</div></div>
        </div>
        <div class="datos" style="grid-template-columns:repeat(3,1fr);margin-top:10px">
          <div><b>11</b><span>propiedades</span></div>
          <div><b>23</b><span>reseñas</span></div>
          <div><b>4,8</b><span>promedio</span></div>
        </div>
        <div style="margin-top:9px;font-size:.78rem;background:#F3F7FD;border-radius:6px;padding:8px 10px;color:#0F56C4;word-break:break-all">brokerbook.pe/luispino</div>`},
      txt:'Tu página quedó así.'},
    {de:'bot', teclea:1200, txt:'Este es el enlace que mandas cuando un dueño te pregunta <i>«¿y usted quién es?»</i>. '+
      'Las reseñas son de clientes verificados: <b>no se pueden comprar ni borrar</b>.'},
    {de:'bot', pausa:600, txt:'', botones:[
      {txt:'Copiar el enlace', va:null},
      {txt:'Ver cómo la ve un cliente', va:null}]},
  ]
},
];

/* ─────── el ruteador barato: entender sin gastar un centavo ───────
   Es el mismo criterio de cerebro.py — ATAJOS primero, modelo después. */
const ATAJOS = [
  ['precio',      ['cuanto vale','cuanto cuesta','precio','valor','tasa','valoriz','rango','cuanto se vende']],
  ['oportunidad', ['cara','barata','caro','barato','conviene','comparar','vale la pena','sobrevalor']],
  ['dias',        ['cuantos dias','en cuanto tiempo','cuanto demora','cuanto tarda','dias se vende','rapido se vende']],
  ['video',       ['video','reel','instagram','tiktok','clip','publicar','redes','contenido']],
  ['fotos',       ['foto','retoque','mejorar','arreglar','oscura','editar']],
  ['contrato',    ['contrato','intermediacion','exclusividad','minuta','separacion','documento','arras']],
  ['ficha',       ['ficha','urbania','adondevivir','aviso','link','enlace de aviso','pdf de la propiedad']],
  ['papeles',     ['papel','partida','registral','sunarp','titulo','hipoteca','gravamen','carga','revisar']],
  ['pagina',      ['pagina','perfil','brokerbook','reseña','resena','mi web','mi link']],
  ['saludo',      ['hola','buenas','menu','opciones','ayuda','que puedes hacer','quien eres','buenos dias','buenas tardes']],
];
