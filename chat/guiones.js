/* ══════════════════════════════════════════════════════════════════════════
   PROPTICANTE · el recorrido completo de una agente nueva
   La agente es Ysabel Alarcón y empieza SIN NADA: sin cuenta, sin número
   vinculado y sin una sola propiedad cargada. Todo lo que pasa después pasa
   en ese orden, porque es el orden real.

   Las cifras del Analista de Precios salieron de correr los motores del repo
   sobre la casa que Ysabel carga en el paso 4 (La Pradera, La Molina):
     · precio-lite/src/estimar.ts  → 615.000 / 1.700.000 / 2.338.000, n=23
     · precio-lite/oportunidad.py  → pide 4.200 $/m², el barrio 3.400 → 1,235
   ══════════════════════════════════════════════════════════════════════════ */

const YO = { nombre:'Ysabel Alarcón', pila:'Ysabel', ini:'YA',
             correo:'ysabel.alarcon@citigram.pe', tel:'+51 987 412 663' };

/* El estado del demo. Cambia de verdad según lo que va pasando: hay
   herramientas que NO se pueden usar hasta que exista una propiedad. */
const ESTADO = { cuenta:false, whatsapp:false, propiedades:0, pagina:false };

const F = 'media/fotos/';
const P = 'media/planicie/';

/* ══════════ EL EQUIPO ══════════
   Cada herramienta es un PROFESIONAL con un puesto y un área. Adentro tiene
   sus propias herramientas. Lo que necesita una propiedad cargada lo dice. */
const EQUIPO = [
  { id:'precios', n:'Analista de Precios', q:'Cuánto vale y a qué precio se vende', ico:'i-grafico',
    datos:true, sub:[
      {id:'tasacion', n:'Tasación con comparables', d:'El rango de su barrio, contra su mismo tipo'},
      {id:'caraobarata', n:'¿Está cara o barata?', d:'De qué lado del barrio cae'},
      {id:'dias', n:'A qué precio se vende', d:'Y en cuántos días, según el histórico'},
    ]},
  { id:'contenido', n:'Creador de Contenido', q:'Videos, fotos y textos para publicar', ico:'i-foto',
    datos:true, sub:[
      {id:'video', n:'Video de la propiedad', d:'De tus fotos a vertical y cuadrado'},
      {id:'retoque', n:'Retoque de fotos', d:'Luz y verticales, sin tocar la propiedad'},
      {id:'placa', n:'Placa para redes', d:'La imagen con el precio y tus datos'},
      {id:'texto', n:'Texto para publicar', d:'El aviso escrito, listo para pegar'},
    ]},
  { id:'documentos', n:'Creador de Documentos', q:'Contratos y acuerdos con tu membrete', ico:'i-doc',
    datos:false, sub:[
      {id:'intermediacion', n:'Contrato de intermediación', d:'Con o sin exclusividad'},
      {id:'exclusividad', n:'Contrato de exclusividad', d:'El plazo y la comisión'},
      {id:'separacion', n:'Separación', d:'Cuando el comprador deja el adelanto'},
      {id:'acuerdo', n:'Acuerdo de lo conversado', d:'Lo que quedó hablado, por escrito'},
      {id:'minuta', n:'Minuta', d:'Simple o con arras'},
    ]},
  { id:'legal', n:'Analista Legal', q:'Revisa los papeles antes de firmar', ico:'i-escudo',
    datos:false, sub:[
      {id:'titulos', n:'Estudio de títulos', d:'Qué dice la partida, asiento por asiento'},
      {id:'faltafirmar', n:'Qué falta para firmar', d:'La lista de lo que hay que juntar'},
    ]},
  { id:'pagina', n:'Tu Página Inmobiliaria', q:'Tu perfil público y tus reseñas', ico:'i-enlace',
    datos:false, sub:[
      {id:'perfil', n:'Mi perfil', d:'Tu foto, tu zona y tu historia'},
      {id:'misprops', n:'Mis propiedades', d:'Las que se ven en tu página'},
      {id:'resenas', n:'Mis reseñas', d:'De clientes verificados'},
      {id:'enlace', n:'Mi enlace', d:'El que le mandas a un dueño'},
    ]},
  { id:'oficina', n:'Mi Oficina', q:'Tu cartera y todo lo que pediste', ico:'i-tablero',
    datos:false, sub:[
      {id:'cartera', n:'Mi cartera', d:'Tus propiedades, en una lista'},
      {id:'pedidos', n:'Lo que pedí', d:'El historial de hoy'},
      {id:'entregas', n:'Mis entregas', d:'Videos, fichas y contratos'},
    ]},
];

const PROXIMO = { n:'Setter Inmobiliario', q:'Responde a tus clientes por ti, en tu número' };

/* ══════════ EL RECORRIDO ══════════ */
const ETAPAS = [
  { t:'1 · Darte de alta',   ids:['cuenta','whatsapp','primermensaje'] },
  { t:'2 · Cargar lo tuyo',  ids:['subir','pagina'] },
  { t:'3 · Tu equipo',       ids:['precios','contenido','documentos','legal'] },
  { t:'4 · Y lo que no está en el menú', ids:['libre'] },
];

const GUIONES = [

/* ══ 1 · CREAR LA CUENTA ══ pasa en el navegador, no en WhatsApp ══ */
{
  id:'cuenta', t:'Crea tu cuenta', s:'Con tu Gmail. Un clic, sin formularios',
  pantalla:'alta', paso:1,
  explica:'Esto no pasa en WhatsApp: pasa una sola vez, en el navegador. '+
          'Entra con la cuenta de Google que ya usas y de ahí salen tu nombre y tu correo.',
},

/* ══ 2 · VINCULAR WHATSAPP ══ */
{
  id:'whatsapp', t:'Conecta tu WhatsApp', s:'Tu número, un código, y ya te conoce',
  pantalla:'alta', paso:2,
  explica:'Pones tu número, te llega un código por WhatsApp y lo escribes. Desde ese momento '+
          'Propticante sabe que ese número eres tú, y por eso te puede hablar por tu nombre.',
},

/* ══ 3 · EL PRIMER MENSAJE ══ */
{
  id:'primermensaje', t:'El primer mensaje', s:'Te saluda por tu nombre y va al grano',
  pantalla:'chat', requiere:'whatsapp',
  explica:'Dos mensajes, no diez. Te dice quién es y qué necesita de ti para poder servirte.',
  pasos:[
    {de:'bot', teclea:900, txt:'Hola Ysabel 👋 Soy <b>Propticante</b>, tu practicante inmobiliario. '+
      'Me pides por acá y te devuelvo el trabajo hecho.'},
    {de:'bot', teclea:1600, txt:'Todavía no tienes ninguna propiedad cargada, así que empecemos por ahí. '+
      '<b>Mándame las fotos de una</b> y cuéntame lo que sepas, aunque sea en un audio.',
      lista:{boton:'Ver mi equipo', titulo:'Tu equipo'}},
  ]
},

/* ══ 4 · SUBIR LA PRIMERA PROPIEDAD ══ */
{
  id:'subir', t:'Sube tu primera propiedad', s:'Fotos y un audio. Él arma la ficha',
  pantalla:'chat', requiere:'whatsapp',
  explica:'La parte que más miedo da y la que menos trabajo cuesta: mandas fotos como le mandas fotos '+
          'a tu hija, y hablas como hablas. Él ordena. Si prefieres, también se puede desde la web.',
  pasos:[
    {de:'yo', fotos:[F+'p0.jpg',F+'p1.jpg',F+'p2.jpg',F+'p3.jpg',F+'p4.jpg',P+'f1.jpg'], txt:''},
    {de:'yo', pausa:500, voz:{dur:'0:14'}},
    {de:'bot', teclea:1900, txt:'Escuché el audio. Entendí esto, dime si está bien:'},
    {de:'bot', pausa:700, ficha:{
      cinta:'Ficha armada', ico:'i-casa', sello:'6 fotos',
      cuerpo:`<div class="datos" style="grid-template-columns:1fr 1fr">
          <div><b>Casa</b><span>tipo</span></div>
          <div><b>La Pradera</b><span>urbanización</span></div>
          <div><b>1 630 m²</b><span>terreno</span></div>
          <div><b>500 m²</b><span>construido</span></div>
          <div><b>4 / 5</b><span>dorm. / baños</span></div>
          <div><b>$2 100 000</b><span>lo que pide el dueño</span></div>
        </div>`},
      txt:'<b>La Molina.</b> Clasifiqué cada foto sola: fachada, pasillo, terraza, baño y patio.'},
    {de:'bot', pausa:600, txt:'', botones:[
      {txt:'Está bien, guárdala', responde:'Está bien, guárdala'},
      {txt:'Corregir un dato', responde:'Corregir un dato'}]},
    {de:'yo', espera:'boton', txt:'Está bien, guárdala'},
    {de:'bot', teclea:1100, txt:'Guardada. <b>Ya tienes 1 propiedad.</b> Con esto se te abrieron '+
      'el <b>Analista de Precios</b> y el <b>Creador de Contenido</b>, que antes no podían hacer nada.',
      efecto:'propiedad'},
    {de:'bot', pausa:800, txt:'Si alguna vez prefieres cargarlas desde la computadora, también puedes: '+
      'es la misma oficina, <b>mioficina.propticante.pe</b>. Lo que subas ahí yo ya lo sé acá.'},
  ]
},

/* ══ 5 · LA PÁGINA SE PUBLICA SOLA ══ */
{
  id:'pagina', t:'Tu página queda publicada', s:'Sin que la pidas, con lo que acabas de subir',
  pantalla:'chat', requiere:'propiedad',
  explica:'Esto es lo que le gusta a un agente que no es de computadoras: no tuvo que armar ninguna '+
          'página. La subió sola con lo que ya había.',
  pasos:[
    {de:'bot', teclea:1300, txt:'Aproveché y te armé tu página pública con esa propiedad. '+
      '<b>No tienes que hacer nada</b>, ya está en línea.'},
    {de:'bot', pausa:800, ficha:{
      cinta:'Tu Página Inmobiliaria', ico:'i-enlace', sello:'en vivo',
      cuerpo:`<div style="display:flex;gap:11px;align-items:center">
          <span style="width:46px;height:46px;border-radius:50%;flex:0 0 auto;background:linear-gradient(115deg,#2BA8FF,#4FE0D8 40%,#9BF08A 70%,#FFE873);display:grid;place-items:center;color:#06122a;font-weight:800;font-family:var(--f-ui)">YA</span>
          <div><b style="font-size:.95rem;color:#0d2b5e">Ysabel Alarcón</b>
          <div style="font-size:.73rem;color:#667781">Agente inmobiliaria · La Molina</div></div>
        </div>
        <div style="margin-top:10px;font-size:.78rem;background:#F3F7FD;border-radius:6px;padding:8px 10px;color:#027EB5;word-break:break-all">tupagina.pe/ysabel-alarcon</div>`},
      txt:'Este es el enlace que le mandas a un dueño cuando te pregunta quién eres.',
      efecto:'pagina'},
    {de:'bot', teclea:1200, txt:'Cada propiedad que subas entra ahí sola, y cada cliente contento '+
      'te deja una reseña que <b>no se puede comprar ni borrar</b>. Por eso vale.'},
  ]
},

/* ══ 6 · ANALISTA DE PRECIOS ══ */
{
  id:'precios', t:'Analista de Precios', s:'Tasación, veredicto y a qué precio se vende',
  pantalla:'chat', requiere:'propiedad', profesional:'precios',
  explica:'El primero de tu equipo. Compara tu casa contra casas de su barrio, nunca contra el '+
          'promedio del distrito, que es donde todos se equivocan.',
  pasos:[
    {de:'yo', txt:'Analista de Precios'},
    {de:'bot', teclea:900, txt:'Acá estoy. ¿Qué necesitas de La Pradera?',
      lista:{boton:'Ver qué puedo hacer', titulo:'Analista de Precios', equipo:'precios'}},
    {de:'yo', espera:'boton', txt:'Tasación con comparables'},
    {de:'bot', teclea:1700, ficha:{
      cinta:'Analista de Precios', ico:'i-grafico', sello:'La Pradera · casa',
      cuerpo:`<div class="cifrota">$1 700 000 <small>el medio</small></div>
        <div class="regla"><span class="aguja" style="left:48%"></span></div>
        <div class="topes"><span>$615 000</span><span>$2 338 000</span></div>
        <div class="datos">
          <div><b>23</b><span>casas comparadas</span></div>
          <div><b>$3 400</b><span>por m² en el barrio</span></div>
        </div>`},
      txt:'Sale de <b>23 avisos de casas en La Pradera</b>. Son precios de publicación, no de cierre.'},
    {de:'bot', pausa:600, txt:'El dueño pide $2 100 000. ¿Te digo de qué lado cae?', botones:[
      {txt:'Sí, ¿está cara o barata?', responde:'¿Está cara o barata?'},
      {txt:'Después', responde:'Después'}]},
    {de:'yo', espera:'boton', txt:'¿Está cara o barata?'},
    {de:'bot', teclea:1300, ficha:{
      cinta:'El veredicto', ico:'i-info', clase:'coral', sello:'24% por encima',
      cuerpo:`<div class="barritas">
          <div class="barrita"><em>Tu casa</em><div class="b"><i style="width:90%"></i></div><strong>$4 200/m²</strong></div>
          <div class="barrita"><em>La Pradera</em><div class="b"><i class="sol" style="width:73%"></i></div><strong>$3 400/m²</strong></div>
        </div>`},
      txt:'Pide <b>$4 200 el m²</b> y las casas de su barrio piden <b>$3 400</b>. Está arriba, '+
          'pero <b>no llega al 25% más caro</b> (ese empieza en $4 676). Es defendible.'},
    {de:'bot', teclea:1200, txt:'Para la reunión con el dueño: <b>tienes con qué sostener el precio</b>. '+
      'Si quiere vender rápido, el número que mueve la aguja está cerca de <b>$1,7 millones</b>.'},
  ]
},

/* ══ 7 · CREADOR DE CONTENIDO ══ */
{
  id:'contenido', t:'Creador de Contenido', s:'El video sale de las fotos que ya mandaste',
  pantalla:'chat', requiere:'propiedad', profesional:'contenido',
  explica:'No hace falta volver a mandar nada: usa las fotos que ya subiste en el paso anterior. '+
          'Eso es lo que quiere decir que el sistema aprende de lo que vas cargando.',
  pasos:[
    {de:'yo', txt:'quiero algo para publicar en instagram'},
    {de:'bot', teclea:1100, txt:'Va. Uso las <b>6 fotos</b> de La Pradera que ya tengo. No me mandes nada.',
      lista:{boton:'Ver qué puedo hacer', titulo:'Creador de Contenido', equipo:'contenido'}},
    {de:'yo', espera:'boton', txt:'Video de la propiedad'},
    {de:'bot', teclea:1400, txt:'Armando. Suele tomarme <b>90 segundos</b>.'},
    {de:'bot', pausa:2300, media:{tipo:'video', src:'media/lapradera-vertical.mp4',
      sello:'27 s · 1080×1920', dur:'0:27'},
      txt:'<b>Listo.</b> Vertical para historias y reels.',
      entrega:{t:'Video · La Pradera', s:'Vertical 1080×1920', k:'video', src:'media/lapradera-vertical.mp4'}},
    {de:'bot', pausa:900, media:{tipo:'video', src:'media/lapradera-cuadrado.mp4',
      sello:'27 s · 1080×1080', dur:'0:27', cuadrado:true},
      txt:'Y cuadrado, para el feed.',
      entrega:{t:'Video · La Pradera', s:'Cuadrado 1080×1080', k:'video', src:'media/lapradera-cuadrado.mp4'}},
    {de:'bot', teclea:1000, txt:'Lleva <b>tu nombre</b> al cierre, no el de la agencia. '+
      'Y no te cuesta por video: corre en nuestra máquina.', botones:[
      {txt:'Ahora retoca las fotos', responde:'Retoque de fotos'},
      {txt:'Escribe el aviso', responde:'Texto para publicar'}]},
    {de:'yo', espera:'boton', txt:'Retoque de fotos'},
    {de:'bot', pausa:1700, comparar:{antes:P+'f2.jpg', despues:P+'f2.jpg'},
      txt:'Subí la luz, enderecé las verticales y limpié el cielo. <b>Arrastra la línea.</b>',
      entrega:{t:'6 fotos mejoradas', s:'La Pradera · luz y verticales', k:'foto', src:P+'f2.jpg'}},
    {de:'bot', teclea:1400, txt:'<b>Lo que no toqué:</b> nada de la propiedad. Ni grietas, ni manchas, '+
      'ni muebles que no estaban. Una foto que miente te la devuelven en la visita.'},
  ]
},

/* ══ 8 · CREADOR DE DOCUMENTOS ══ */
{
  id:'documentos', t:'Creador de Documentos', s:'Tres preguntas y sale el PDF',
  pantalla:'chat', profesional:'documentos',
  explica:'Este no necesita que tengas nada cargado: funciona desde el primer día. Por eso en el '+
          'menú aparece disponible aunque la cartera esté vacía.',
  pasos:[
    {de:'yo', txt:'necesito un contrato'},
    {de:'bot', teclea:900, txt:'¿Cuál de todos?',
      lista:{boton:'Ver los documentos', titulo:'Creador de Documentos', equipo:'documentos'}},
    {de:'yo', espera:'boton', txt:'Contrato de intermediación'},
    {de:'bot', teclea:800, txt:'<b>1 de 3 ·</b> ¿Con exclusividad o sin exclusividad?', botones:[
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
      txt:'<b>Listo.</b> Exclusividad, 4% y seis meses, con tus datos y los del propietario.',
      entrega:{t:'Contrato de intermediación', s:'La Pradera · 4 páginas', k:'doc'}},
    {de:'bot', teclea:900, txt:'Léelo antes de hacerlo firmar. Yo lleno; <b>tú respondes por lo que firmas</b>.'},
  ]
},

/* ══ 9 · ANALISTA LEGAL ══ */
{
  id:'legal', t:'Analista Legal', s:'Lee la partida y te dice qué falta',
  pantalla:'chat', profesional:'legal',
  explica:'El que más tiempo ahorra y el que más susto quita: lee catorce páginas de letra chica '+
          'y te dice en diez líneas qué está en orden y qué no.',
  pasos:[
    {de:'yo', doc:{nombre:'Partida 12345678 · SUNARP.pdf', tipo:'PDF', paginas:14, peso:'3,1 MB'}, txt:''},
    {de:'yo', pausa:400, txt:'me lo revisas antes de la firma?'},
    {de:'bot', teclea:1800, txt:'Leído, <b>14 páginas</b>. Te marco lo que vi, asiento por asiento.'},
    {de:'bot', pausa:900, ficha:{
      cinta:'Analista Legal', ico:'i-escudo', sello:'en conexión',
      cuerpo:`<div class="barritas" style="gap:9px">
        <div class="barrita"><em style="width:20px;color:#1E9E57">✓</em><span style="flex:1 1 auto">El que vende <b>es el titular</b> inscrito</span></div>
        <div class="barrita"><em style="width:20px;color:#1E9E57">✓</em><span style="flex:1 1 auto"><b>Sin hipoteca</b> vigente</span></div>
        <div class="barrita"><em style="width:20px;color:#1E9E57">✓</em><span style="flex:1 1 auto">El área inscrita <b>coincide</b> con el aviso</span></div>
        <div class="barrita"><em style="width:20px;color:#B57F00">!</em><span style="flex:1 1 auto"><b>Servidumbre de paso</b> en el asiento D00003</span></div>
        <div class="barrita"><em style="width:20px;color:#B57F00">!</em><span style="flex:1 1 auto">Faltan <b>HR y PU</b> del año en curso</span></div>
      </div>`},
      txt:'Tres cosas en orden y <b>dos que resolver</b> antes de sentar a nadie a firmar.',
      entrega:{t:'Estudio de títulos', s:'3 en orden · 2 por resolver', k:'doc'}},
    {de:'bot', teclea:1400, txt:'La servidumbre no mata la operación, pero <b>el comprador tiene que '+
      'saberlo antes</b>, no el día de la minuta.'},
    {de:'bot', teclea:900, txt:'Yo te ahorro la lectura y te digo dónde mirar. '+
      '<b>El visto bueno legal lo firma un abogado</b>, no yo.'},
  ]
},

/* ══ 10 · LO QUE NO ESTÁ EN EL MENÚ ══ */
{
  id:'libre', t:'Escríbele lo que quieras', s:'Acá contesta el modelo de verdad, en vivo',
  pantalla:'chat', libre:true,
  explica:'Hasta acá viste el camino guiado. Ahora escríbele cualquier cosa en la barra de abajo, '+
          'aunque no tenga nada que ver: contesta un modelo de verdad, conectado en este momento.',
  pasos:[
    {de:'bot', teclea:1000, txt:'Hasta acá te llevé de la mano. <b>Ahora pregúntame lo que quieras</b>, '+
      'con tus palabras, aunque no esté en el menú.'},
    {de:'bot', pausa:700, txt:'Si te pierdes, escribe <b>menú</b> y volvemos al principio.'},
  ]
},
];

/* ── el ruteo barato: entender sin gastar un centavo (igual que cerebro.py) ── */
const ATAJOS = [
  ['precios',     ['analista de precios','cuanto vale','cuanto cuesta','precio','valor','tasa','valoriz','rango','cara','barata','caro','barato','conviene','sobrevalor','cuantos dias','se vende']],
  ['contenido',   ['creador de contenido','video','reel','instagram','tiktok','clip','publicar','redes','contenido','foto','retoque','mejorar','placa','aviso']],
  ['documentos',  ['creador de documentos','contrato','intermediacion','exclusividad','minuta','separacion','documento','arras','acuerdo']],
  ['legal',       ['analista legal','papel','partida','registral','sunarp','titulo','hipoteca','gravamen','carga','legal','firmar']],
  ['pagina',      ['pagina','perfil','resena','mi web','mi link','mi enlace','publicista']],
  ['subir',       ['subir','cargar','agregar propiedad','nueva propiedad','primera propiedad']],
  ['oficina',     ['oficina','cartera','mis pedidos','mis entregas','panel']],
];

/* ── el prompt del modelo. Se arma con el estado REAL del demo ── */
function sistemaLLM(){
  const lista = EQUIPO.map(e => `· ${e.n}: ${e.q}. Adentro tiene: ` +
    e.sub.map(s => s.n).join(', ') + '.').join('\n');
  return `Eres PROPTICANTE, el asistente de WhatsApp para agentes inmobiliarios del Perú.
Hablas con ${YO.nombre}, agente de Citigram en La Molina, Lima. Tutéala y llámala Ysabel.

QUIÉN ERES
Te presentas como "tu practicante inmobiliario". NUNCA digas que eres una inteligencia
artificial, un bot ni un modelo: las reglas de WhatsApp castigan eso. Eres su practicante.

TU EQUIPO (son las únicas cosas que sabes hacer)
${lista}
Y viene pronto, todavía no existe: Setter Inmobiliario (responde a sus clientes por ella).

LO QUE YSABEL TIENE AHORA MISMO
${ESTADO.propiedades ? `· ${ESTADO.propiedades} propiedad cargada: una casa en La Pradera, La Molina.
  1 630 m² de terreno, 500 m² construidos, 4 dormitorios, 5 baños, 6 fotos.
  El dueño pide USD 2 100 000, que son 4 200 el m². Las casas de ese barrio piden 3 400 el m²,
  o sea que está 24% por encima de su barrio, aunque sin llegar al 25% más caro.
  El rango del barrio para esa casa va de 615 000 a 2 338 000, con el medio en 1 700 000,
  y sale de 23 avisos de casas de La Pradera.`
  : '· Ninguna propiedad cargada todavía. Lo primero es que suba una: fotos y un audio contando lo que sabe.'}
${ESTADO.pagina ? '· Su página pública ya está en línea: tupagina.pe/ysabel-alarcon' : '· Todavía no tiene página pública.'}

CÓMO HABLAS
· Español peruano, de persona, sin solemnidad. Trátala de tú.
· CORTO: dos o tres frases. Esto es WhatsApp, no un informe.
· Nunca inventes un número. Si no lo tienes, dilo y ofrece cómo conseguirlo.
· Si te pregunta algo que no es de tu trabajo (el clima, una receta, qué opinas de algo),
  contéstale igual, breve y con humor, y vuelve con naturalidad a lo tuyo. No la regañes.
· Si no sabes a cuál de tu equipo mandarla, dile que escriba "menú".
· Nada de listas con viñetas largas ni títulos. Texto corrido, como se escribe en WhatsApp.
· No uses asteriscos ni markdown. Si quieres resaltar algo, usa *una palabra* al modo de WhatsApp.`;
}
