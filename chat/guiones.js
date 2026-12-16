/* ══════════════════════════════════════════════════════════════════════════
   PROPTICANTE · emulador
   Ysabel Alarcón empieza sin cuenta, sin número y sin una sola propiedad.
   Todo lo que entrega es real:
     · las fotos son las de las casas C006 y C004 bajadas de la base de Citigram
     · el video lo armó la máquina con esas mismas fotos
     · los PDF se abren; el contrato sale de la plantilla legal del repo
     · las cifras salieron de correr precio-lite y oportunidad.py sobre cada una
   Y nada que no exista en WhatsApp: todo lo que se ve acá se puede mandar por
   WhatsApp de verdad (texto, foto, video, PDF, audio, botones y lista).
   ══════════════════════════════════════════════════════════════════════════ */

const YO = { nombre:'Ysabel Alarcón', pila:'Ysabel', ini:'YA',
             correo:'ysabel.alarcon@citigram.pe', tel:'+51 947 358 708',
             foto:'media/ysabel/gmail.jpg', fotoWa:'media/ysabel/wa.jpg' };

const ESTADO = { cuenta:false, whatsapp:false, pagina:false, vistos:new Set(),
                 cargadas:[], activa:null };

const F = 'media/prop/', DOC = 'media/docs/', INF = 'media/informes/';

/* ══════ LAS PROPIEDADES ══════
   Cada una con su nombre propio, sus fotos reales y los números que
   devolvieron los motores del repo al correrlos sobre ella. */
const CASAS = [
{ id:'C006', nombre:'La Pradera', titulo:'Casa en La Pradera', zona:'La Molina',
  dir:'Calle Los Eucaliptos 185, Urb. La Pradera',
  terreno:'1 630 m²', construido:'500 m²', dorm:4, banos:5, cocheras:3,
  precio:'$2 100 000', dueno:'María Elena Rojas Vargas', partida:'12345678',
  fotos:[F+'f1.jpg',F+'f2.jpg',F+'f3.jpg',F+'f4.jpg',F+'f5.jpg',F+'f6.jpg'],
  minis:[F+'t1.jpg',F+'t2.jpg',F+'t3.jpg',F+'t4.jpg',F+'t5.jpg',F+'t6.jpg'],
  placa:F+'placa-a.jpg', antesdespues:F+'antes-despues.jpg',
  video:'media/lapradera-vertical.mp4', videoC:'media/lapradera-cuadrado.mp4',
  // precio-lite + oportunidad.py sobre 500 m² construidos
  bajo:'$615 000', medio:'$1 700 000', alto:'$2 338 000', n:23,
  m2:'$4 200', m2barrio:'$3 400', p75:'$4 676', brecha:'24% por encima',
  lado:'arriba', clase:'coral', aguja:48, barra1:90, barra2:73,
  resumen:'Está arriba de la mitad de su barrio, pero no llega al 25% más caro. Es defendible.',
  consejo:'Tienes con qué sostener el precio. Si la dueña quiere vender rápido, el número que '+
          'mueve la aguja está cerca de <b>$1,7 millones</b>.',
  dias:[['$2 100 000','180+ d',100],['$1 950 000','95 d',53],['$1 800 000','52 d',29],['$1 700 000','38 d',21]],
  texto:'<b>CASA EN LA PRADERA · LA MOLINA</b> 🏡<br>1 630 m² de terreno · 500 m² construidos<br>'+
        '4 dormitorios · 5 baños · cochera para 3<br><br>Una sola planta con vista abierta al cerro. '+
        'Sala comedor de doble altura con techo de madera, cocina con isla, vestidor principal '+
        'iluminado, baño en mármol y terraza con piscina.<br><br>💵 USD 2 100 000<br>'+
        '📍 Calle Los Eucaliptos 185, Urb. La Pradera<br>📞 Ysabel Alarcón · 947 358 708',
  conPartida:true },

{ id:'C004', nombre:'La Planicie', titulo:'Casa en La Planicie', zona:'La Molina',
  dir:'Calle Las Acacias 420, Urb. La Planicie',
  terreno:'1 000 m²', construido:'700 m²', dorm:5, banos:4, cocheras:3,
  precio:'$1 450 000', dueno:'Familia Benavides Soto', partida:'11204477',
  fotos:[F+'b1.jpg',F+'b2.jpg',F+'b3.jpg',F+'b4.jpg',F+'b5.jpg',F+'b6.jpg'],
  minis:[F+'tb1.jpg',F+'tb2.jpg',F+'tb3.jpg',F+'tb4.jpg',F+'tb5.jpg',F+'tb6.jpg'],
  placa:F+'placa-b.jpg', antesdespues:null,
  video:null, videoC:null,
  // precio-lite + oportunidad.py sobre 700 m² construidos
  bajo:'$1 308 000', medio:'$1 658 000', alto:'$2 050 000', n:184,
  m2:'$2 071', m2barrio:'$2 369', p75:'$2 928', brecha:'13% por debajo',
  lado:'abajo', clase:'', aguja:28, barra1:70, barra2:80,
  resumen:'Está <b>por debajo</b> de lo que pide su barrio. Esta sí es una oportunidad.',
  consejo:'Con 184 casas comparadas el número es firme. Si un comprador te pide una recomendación '+
          'honesta, esta es la que le muestras primero.',
  dias:[['$1 600 000','140 d',100],['$1 500 000','70 d',50],['$1 450 000','45 d',32],['$1 380 000','25 d',18]],
  texto:'<b>CASA EN LA PLANICIE · LA MOLINA</b> 🏡<br>1 000 m² de terreno · 700 m² construidos<br>'+
        '5 dormitorios · 4 baños · cochera para 3<br><br>Casa de dos plantas en una de las calles más '+
        'tranquilas de La Planicie, con jardín grande, sala de doble altura y zona de servicio '+
        'independiente.<br><br>💵 USD 1 450 000<br>📍 Calle Las Acacias 420, Urb. La Planicie<br>'+
        '📞 Ysabel Alarcón · 947 358 708',
  conPartida:false },

{ id:'C027', nombre:'Malecón Cisneros', titulo:'Depa en Malecón Cisneros', zona:'Miraflores',
  dir:'Malecón Cisneros 1420', terreno:'310 m²', construido:'310 m²', dorm:2, banos:3, cocheras:2,
  precio:'$1 300 000', dueno:'Inversiones Del Mar S.A.C.', partida:'07781204',
  fotos:[F+'c1.jpg',F+'c2.jpg',F+'c3.jpg',F+'c4.jpg',F+'c5.jpg',F+'c6.jpg'],
  minis:[F+'tc1.jpg',F+'tc2.jpg',F+'tc3.jpg',F+'tc4.jpg',F+'tc5.jpg',F+'tc6.jpg'],
  placa:F+'placa-c.jpg', antesdespues:null, video:null, videoC:null,
  // precio-lite + oportunidad.py sobre 310 m²
  bajo:'$737 000', medio:'$877 000', alto:'$1 167 000', n:110,
  m2:'$4 194', m2barrio:'$2 830', p75:'$3 763', brecha:'48% por encima',
  lado:'arriba', clase:'coral', aguja:72, barra1:100, barra2:67,
  resumen:'Está <b>por encima del 25% más caro</b> de su barrio. Acá el precio sí es el problema.',
  consejo:'La vista al mar justifica una prima, pero no de 48%. Si no baja, se queda parada: '+
          '110 departamentos del mismo malecón piden mucho menos.',
  dias:[['$1 300 000','210+ d',100],['$1 150 000','120 d',57],['$1 000 000','65 d',31],['$900 000','40 d',19]],
  texto:'<b>DEPA EN MALECÓN CISNEROS · MIRAFLORES</b> 🌊<br>310 m² · 2 dormitorios · 3 baños<br>'+
        'Dos cocheras · vista frontal al mar<br><br>Piso alto en el malecón, con sala comedor '+
        'corrida hacia la terraza, cocina equipada y dormitorio principal con vestidor.<br><br>'+
        '💵 USD 1 300 000<br>📍 Malecón Cisneros 1420<br>📞 Ysabel Alarcón · 947 358 708',
  conPartida:false },
];
const casa = id => CASAS.find(c => c.id === id);

/* El texto que el atajo del 📎 deja escrito, por propiedad. */
const ATAJOS_TEXTO = {
  C006:'Casa en La Pradera, La Molina. 1630 de terreno y 500 construidos, 4 dormitorios 5 baños, '+
       'cochera para 3. La dueña pide 2 millones 100.',
  C004:'Casa en La Planicie, La Molina. 1000 de terreno, 700 construidos, 5 dormitorios 4 baños. '+
       'Piden 1 millón 450.',
  C027:'Departamento en el Malecón Cisneros, Miraflores. 310 metros, 2 dormitorios 3 baños, dos '+
       'cocheras, vista al mar. Piden 1 millón 300.',
};

/* ══════════════════════ LAS HERRAMIENTAS ══════════════════════
   Cada una es un puesto con su área. `datos:true` = trabaja SOBRE una
   propiedad, así que primero pregunta en cuál. Los pasos se arman con la
   propiedad elegida: por eso son funciones. */
const HERRAMIENTAS = [

/* ───────────── 🏠 GESTOR DE PROPIEDADES ───────────── */
{ id:'gestor', e:'🏠', n:'Gestor de Propiedades', q:'Carga y ordena tus propiedades', ico:'i-casa',
  datos:false,
  intro:'Soy el que guarda tus propiedades. Mándame fotos y lo que sepas —escrito o en audio— y yo '+
        'armo la ficha. Todo lo demás trabaja sobre lo que tengo acá.',
  sub:[
  { id:'nueva', n:'Agregar nueva propiedad', d:'Mándame fotos y un audio, yo armo la ficha',
    pasos:() => [
    {de:'bot', teclea:1000, txt:'Dale. 📸 Mándame las fotos y cuéntame lo que sepas: dirección, metros, '+
      'cuántos dormitorios y cuánto pide el dueño. Puede ser un audio.'},
    {de:'bot', pausa:600, txt:'Para no hacerte escribir: toca el <b>📎</b> de abajo y elige <b>Galería</b>. '+
      'Te dejo las fotos y el texto listos, solo le das enviar.', atajo:true},
  ]},
  { id:'misprops', n:'Mis propiedades', d:'Las que ya tengo guardadas', pasos:() => [
    {de:'bot', teclea:900, cartera:true,
      txt:`Tienes <b>${ESTADO.cargadas.length} propiedad${ESTADO.cargadas.length===1?'':'es'}</b> cargada${ESTADO.cargadas.length===1?'':'s'}:`},
  ]},
  { id:'editar', n:'Corregir un dato', d:'Cambiar precio, metros o lo que sea', propiedad:true,
    pasos:c => [
    {de:'bot', teclea:900, txt:`¿Qué le cambio a <b>${c.nombre}</b>? Escríbemelo como lo dirías: `+
      `<i>«bájale a 1 950 000»</i> o <i>«son 5 dormitorios, no 4»</i>.`},
  ]},
]},

/* ───────────── 💰 ANALISTA DE PRECIOS ───────────── */
{ id:'precios', e:'💰', n:'Analista de Precios', q:'Cuánto vale y a qué precio se vende', ico:'i-grafico',
  datos:true,
  intro:'Comparo tu casa contra <b>casas de su mismo barrio</b>, nunca contra el promedio del distrito, '+
        'que es donde todos se equivocan.',
  sub:[
  { id:'tasacion', n:'Tasación con comparables', d:'El rango de su barrio, contra su mismo tipo',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1500, media:{tipo:'foto', src:INF+({C006:'informe-a.jpg',C004:'informe-b.jpg',C027:'informe-c.jpg'}[c.id])},
      txt:`📊 Sale de <b>${c.n} avisos de casas en ${c.nombre}</b>. Son precios de publicación, no de cierre.`},
  ]},
  { id:'caraobarata', n:'¿Está cara o barata?', d:'De qué lado del barrio cae', propiedad:true,
    pasos:c => [
    {de:'bot', teclea:1300, media:{tipo:'foto', src:INF+({C006:'veredicto-a.jpg',C004:'veredicto-b.jpg',C027:'veredicto-c.jpg'}[c.id])},
      txt:`Pide <b>${c.m2} el m²</b> y su barrio pide <b>${c.m2barrio}</b>. ${c.resumen}`},
    {de:'bot', teclea:1100, txt:c.consejo},
  ]},
  { id:'dias', n:'A qué precio se vende', d:'Y en cuántos días, según el histórico',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1100, txt:'Esto no sale de avisos sueltos: miro <b>310 mil cambios de precio</b> '+
      'guardados en el tiempo. ⏳'},
    {de:'bot', teclea:1600, media:{tipo:'foto', src:INF+({C006:'dias-a.jpg',C004:'dias-b.jpg',C027:'dias-c.jpg'}[c.id])},
      txt:'Así se lee: cuanto más alto el precio, más tiempo parada. Con esto entras a la captación '+
          'con un <b>número</b>, no con una opinión.'},
  ]},
]},

/* ───────────── 🎬 CREADOR DE CONTENIDO ───────────── */
{ id:'contenido', e:'🎬', n:'Creador de Contenido', q:'Videos, fotos y textos para publicar', ico:'i-foto',
  datos:true,
  intro:'Uso las fotos que ya tengo guardadas. <b>No me mandes nada de nuevo.</b>',
  sub:[
  { id:'video', n:'Video de la propiedad', d:'De tus fotos a vertical y cuadrado',
    propiedad:true, pasos:c => c.video ? [
    {de:'bot', teclea:1300, txt:`Armando con las 6 fotos de ${c.nombre}. Suele tomarme <b>90 segundos</b>. ⏳`},
    {de:'bot', pausa:2100, media:{tipo:'video', src:c.video, sello:'27 s · 1080×1920'},
      txt:'<b>Listo.</b> 📲 Vertical, para historias y reels.',
      entrega:{t:`Video · ${c.nombre}`, s:'Vertical 1080×1920', k:'video', src:c.video}},
    {de:'bot', pausa:900, media:{tipo:'video', src:c.videoC, sello:'27 s · 1080×1080', cuadrado:true},
      txt:'Y cuadrado, para el feed.',
      entrega:{t:`Video · ${c.nombre}`, s:'Cuadrado 1080×1080', k:'video', src:c.videoC}},
    {de:'bot', teclea:900, txt:'Lleva <b>tu nombre</b> al cierre, no el de la agencia. Y no te cuesta por video.'},
  ] : [
    {de:'bot', teclea:1300, txt:`De ${c.nombre} todavía no tengo el video armado: entra a la cola y te `+
      `aviso por acá en cuanto salga. ⏳ Mientras tanto te puedo sacar la placa o el texto.`},
  ]},
  { id:'retoque', n:'Retoque de fotos', d:'Luz y verticales, sin tocar la propiedad',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1200, txt:'Subo la luz, enderezo las verticales y limpio el cielo. ✨'},
    {de:'bot', pausa:1500, media:{tipo:'foto', src:c.antesdespues || c.fotos[2]},
      txt:'Te mando una con el antes y el después en la misma imagen, para que compares de un vistazo.',
      entrega:{t:'6 fotos mejoradas', s:`${c.nombre} · luz y verticales`, k:'foto',
               src:c.antesdespues || c.minis[2]}},
    {de:'bot', teclea:1400, txt:'❗ <b>Lo que no toqué:</b> nada de la propiedad. Ni grietas, ni manchas, '+
      'ni muebles que no estaban. Una foto que miente te la devuelven en la visita.'},
  ]},
  { id:'placa', n:'Placa para redes', d:'La imagen con el precio y tus datos',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1300, media:{tipo:'foto', src:c.placa},
      txt:'🎨 Lista. Con tu nombre, tu celular y el precio. Para el feed y para mandarla por acá mismo.',
      entrega:{t:'Placa para redes', s:`${c.nombre} · 1080×1080`, k:'foto', src:c.placa}},
  ]},
  { id:'texto', n:'Texto para publicar', d:'El aviso escrito, listo para pegar',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1700, txt:'📝 Acá va, listo para copiar y pegar:<br><br>'+c.texto},
    {de:'bot', pausa:700, txt:'Si lo quieres más corto para una historia, dime y lo bajo a tres líneas.'},
  ]},
]},

/* ───────────── 📄 CREADOR DE DOCUMENTOS ───────────── */
{ id:'documentos', e:'📄', n:'Creador de Documentos', q:'Contratos y acuerdos con tu membrete', ico:'i-doc',
  datos:true,
  intro:'Lleno el documento con el texto legal de la agencia y tus datos. Yo lleno; '+
        '<b>tú respondes por lo que firmas</b>.',
  sub:[
  { id:'intermediacion', n:'Contrato de intermediación', d:'Con o sin exclusividad',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:800, txt:'<b>1 de 3</b> · ¿Con exclusividad o sin exclusividad?', botones:[
      {txt:'Con exclusividad', responde:'Con exclusividad'},
      {txt:'Sin exclusividad', responde:'Sin exclusividad'}]},
    {de:'yo', espera:'boton', txt:'Con exclusividad'},
    {de:'bot', teclea:700, txt:'<b>2 de 3</b> · ¿Qué comisión?', botones:[
      {txt:'3%', responde:'3%'},{txt:'4%', responde:'4%'},{txt:'5%', responde:'5%'}]},
    {de:'yo', espera:'boton', txt:'4%'},
    {de:'bot', teclea:700, txt:'<b>3 de 3</b> · ¿Por cuánto tiempo?', botones:[
      {txt:'3 meses', responde:'3 meses'},{txt:'6 meses', responde:'6 meses'},{txt:'12 meses', responde:'12 meses'}]},
    {de:'yo', espera:'boton', txt:'6 meses'},
    c.id === 'C006'
      ? {de:'bot', teclea:1700,
         doc:{nombre:`Intermediación · ${c.nombre}.pdf`, tipo:'PDF', paginas:2, peso:'56 kB',
              url:DOC+'contrato-intermediacion.pdf'},
         txt:`✅ <b>Listo.</b> Exclusiva, 4%, 180 días, con los datos de ${c.dueno} y la partida `+
             `${c.partida}. <b>Ábrelo: es el documento de verdad.</b>`,
         entrega:{t:'Contrato de intermediación', s:`${c.nombre} · 2 páginas`, k:'doc',
                  url:DOC+'contrato-intermediacion.pdf'}}
      : {de:'bot', teclea:1500, txt:`Para ${c.nombre} me falta un dato antes de generarlo: el <b>DNI y `+
         `el domicilio</b> de ${c.dueno}. Mándamelos y te lo armo igual que el de La Pradera.`},
  ]},
  { id:'separacion', n:'Separación', d:'Cuando el comprador deja el adelanto',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1000, txt:`Para la separación de <b>${c.nombre}</b> necesito tres cosas: `+
      '<b>quién compra</b>, <b>cuánto deja</b> y <b>hasta qué fecha</b> se reserva. Mándamelas en un mensaje.'},
  ]},
  { id:'acuerdo', n:'Acuerdo de lo conversado', d:'Lo que quedó hablado, por escrito',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1400, txt:'📝 Este es el que más peleas evita. Cuéntame qué acordaron y con quién, '+
      'aunque sea en un audio, y te lo devuelvo escrito, fechado y listo para que ambos lo firmen.'},
  ]},
  { id:'minuta', n:'Minuta', d:'Simple o con arras', propiedad:true, pasos:c => [
    {de:'bot', teclea:1200, txt:'Tengo las dos plantillas, la simple y la de arras. ❗ Pero la minuta la '+
      'revisa el abogado o el notario antes de firmar: yo la lleno, no la apruebo.'},
  ]},
]},

/* ───────────── 📜 ANALISTA LEGAL ───────────── */
{ id:'legal', e:'📜', n:'Analista Legal', q:'Revisa los papeles antes de firmar', ico:'i-escudo',
  datos:true,
  intro:'Leo la letra chica y te digo dónde mirar. <b>El visto bueno legal lo firma un abogado</b>, no yo.',
  sub:[
  { id:'titulos', n:'Estudio de títulos', d:'Qué dice la partida, asiento por asiento',
    propiedad:true, pasos:c => c.conPartida ? [
    {de:'bot', teclea:900, txt:`Mándame la partida registral de <b>${c.nombre}</b> en PDF y te la leo. 📑 `+
      '(Toca el 📎 y elige <b>Documento</b>.)', atajo:true},
    {de:'yo', pausa:1200, doc:{nombre:'Partida 12345678 · SUNARP.pdf', tipo:'PDF', paginas:1,
      peso:'84 kB', url:DOC+'partida-12345678.pdf'}, txt:''},
    {de:'bot', teclea:1900, txt:'Leída. Te marco lo que vi, asiento por asiento.'},
    {de:'bot', pausa:700,
      txt:'Esto encontré:<br><br>'+
          '✅ Quien vende <b>es la titular</b> inscrita (C00002)<br>'+
          '✅ <b>Sin hipoteca</b>: la del D00001 ya se levantó<br>'+
          '✅ El área inscrita <b>coincide</b> con el aviso<br>'+
          '⚠️ <b>Servidumbre de paso</b> en el asiento D00003<br>'+
          '⚠️ Faltan <b>HR y PU</b> del año en curso<br><br>'+
          'La servidumbre no mata la operación, pero <b>el comprador tiene que saberlo antes</b>, '+
          'no el día de la minuta.'},
    {de:'bot', teclea:1300,
      doc:{nombre:`Revisión de partida · ${c.nombre}.pdf`, tipo:'PDF', paginas:2, peso:'86 kB',
           url:DOC+'estudio-de-titulos.pdf'},
      txt:'Te lo dejo por escrito, con el detalle de cada asiento.',
      entrega:{t:'Estudio de títulos', s:'3 en orden · 2 por resolver', k:'doc',
               url:DOC+'estudio-de-titulos.pdf'}},
  ] : [
    {de:'bot', teclea:1200, txt:`De <b>${c.nombre}</b> todavía no me mandaste la partida. Pídesela al `+
      `dueño o sácala de SUNARP en línea, me la mandas por acá y te la leo entera. 📑`},
  ]},
  { id:'faltafirmar', n:'Qué falta para firmar', d:'La lista de lo que hay que juntar',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1500, txt:`Para cerrar <b>${c.nombre}</b> falta juntar:<br><br>`+
      '1️⃣ HR y PU del ejercicio en curso<br>'+
      '2️⃣ Constancia de no adeudo de arbitrios<br>'+
      '3️⃣ Declarar en la minuta cualquier carga inscrita<br>'+
      '4️⃣ Vigencia de poder, si alguien firma por representación'},
    {de:'bot', pausa:700, txt:'Si quieres, te escribo el mensaje para pedírselos al dueño.'},
  ]},
]},

/* ───────────── 🌐 TU PÁGINA INMOBILIARIA ───────────── */
{ id:'pagina', e:'🌐', n:'Tu Página Inmobiliaria', q:'Tu perfil público y tus reseñas', ico:'i-enlace',
  datos:false,
  intro:'Tu página ya está armada con lo que fuiste cargando. Acá está tu enlace.',
  sub:[
  { id:'ver', n:'Ver mi página', d:'Tu enlace y lo que se está viendo', pasos:() => [
    {de:'bot', teclea:1100, txt:
      '🌐 <b>tupagina.pe/ysabel-alarcon</b><br><br>'+
      `${ESTADO.cargadas.length} propiedad${ESTADO.cargadas.length===1?'':'es'} a la vista · 23 reseñas · 4,8 de promedio<br><br>`+
      'Ese es el enlace que le mandas a un dueño cuando te pregunta quién eres. '+
      'Las reseñas son de clientes verificados: <b>no se pueden comprar ni borrar</b>.'},
  ]},
  { id:'perfil', n:'Cambiar mi perfil', d:'Tu foto, tu zona y tu historia', pasos:() => [
    {de:'bot', teclea:1200, txt:'Ahora dice: <i>«Ysabel Alarcón, agente inmobiliaria en La Molina, '+
      'Citigram»</i>. Mándame un audio contando desde cuándo estás en esto y qué zona manejas mejor, '+
      'y lo reescribo y lo subo. 🎤'},
  ]},
  { id:'resenas', n:'Mis reseñas', d:'Lo que escriben tus clientes', pasos:() => [
    {de:'bot', teclea:1300, txt:'<b>23 reseñas</b>, promedio <b>4,8</b> ⭐. La última, de hace once días:'+
      '<br><br><i>«Nos acompañó en todo el proceso y nunca tuvimos que correr detrás de ella por un '+
      'papel.»</i><br>— G. Benavides'},
  ]},
]},

/* ───────────── 🎓 EXPERTO INMOBILIARIO ───────────── */
{ id:'experto', e:'🎓', n:'Experto Inmobiliario', q:'Pregúntale cualquier duda del oficio', ico:'i-chispa',
  datos:false, libre:true,
  intro:'Para todo lo que no es un trámite: dudas del oficio, cómo manejar una situación, qué decirle '+
        'a un cliente. Escríbeme con tus palabras y te contesto como te contestaría un colega con '+
        'veinte años en Lima.',
  sub:[
  { id:'inquilino', n:'Mi inquilino no quiere desalojar', d:'Qué puedes hacer y en qué orden',
    consulta:'Mi inquilino no quiere desalojar y el contrato ya venció. ¿Qué puedo hacer?' },
  { id:'hipotecada', n:'Vender una propiedad hipotecada', d:'Cómo se maneja el levantamiento',
    consulta:'Tengo un cliente que quiere vender una casa que todavía está hipotecada. ¿Cómo se maneja eso?' },
  { id:'mitadcash', n:'Comprador con la mitad en efectivo', d:'Qué cuidar en esa operación',
    consulta:'Tengo un comprador que quiere pagar la mitad en efectivo y la otra mitad con crédito. ¿Qué tengo que cuidar?' },
  { id:'comision', n:'El dueño no quiere firmar exclusiva', d:'Cómo plantearlo sin perder la captación',
    consulta:'El dueño no me quiere firmar exclusividad. ¿Cómo se lo planteo sin perder la captación?' },
  { id:'otra', n:'Otra consulta', d:'Escríbeme lo que sea, con tus palabras',
    pasos:() => [{de:'bot', teclea:900, txt:'Dale, escríbeme la duda tal como se te ocurre. 💬 No hace '+
      'falta que la ordenes: yo la entiendo igual.'}] },
]},

/* ───────────── 📊 MI OFICINA ───────────── */
{ id:'oficina', e:'📊', n:'Mi Oficina', q:'Tu cartera y todo lo que pediste', ico:'i-tablero',
  datos:false,
  intro:'La misma información que acá, pero en una pantalla grande. Opcional: quien no quiera entrar, no entra.',
  sub:[
  { id:'abrir', n:'Abrir mi oficina', d:'Verlo todo junto en el navegador', pasos:() => [
    {de:'bot', teclea:1000, txt:'Está en la pestaña <b>Mi Oficina</b>, acá arriba 👆. Ahí ves tu cartera, '+
      'lo que me pediste hoy y todo lo que te entregué.'},
  ]},
  { id:'entregas', n:'Mis entregas', d:'Videos, fichas y contratos', pasos:() => [
    {de:'bot', teclea:1100, txt:'Todo lo que te entrego queda guardado y lo puedes volver a pedir cuando '+
      'quieras. No se borra. 📂'},
  ]},
]},
];

const PROXIMO = { e:'🔜', n:'Setter Inmobiliario', q:'Responde a tus clientes por ti, en tu número' };

/* ══════════════════════ EL RECORRIDO ══════════════════════ */
const ETAPAS = [
  { t:'1 · Darte de alta',  ids:['cuenta','whatsapp','primermensaje'] },
  { t:'2 · Cargar lo tuyo', ids:['subir'] },
  { t:'3 · Tus herramientas', ids:['gestor','precios','contenido','documentos','legal','pagina'] },
  { t:'4 · Lo que no está en el menú', ids:['libre'] },
];

const PASOS = [
{ id:'cuenta', t:'Crea tu cuenta', s:'Con tu Gmail. Un clic, sin formularios', pantalla:'alta', paso:1,
  explica:'Esto no pasa en WhatsApp: pasa una sola vez, en el navegador. Entras con la cuenta de Google '+
          'que ya usas y de ahí salen tu nombre y tu correo.' },

{ id:'whatsapp', t:'Conecta tu WhatsApp', s:'Tu número, un código, y ya te conoce', pantalla:'alta', paso:2,
  explica:'Pones tu número, te llega un código y lo escribes. Desde ese momento Propticante sabe que ese '+
          'número eres tú, y por eso te habla por tu nombre.' },

{ id:'primermensaje', t:'El primer mensaje', s:'Te saluda y te muestra todo lo que sabe hacer',
  pantalla:'chat', requiere:'whatsapp',
  explica:'Dos mensajes: quién es, y el menú completo con letras, como lo escribe un bot de verdad. '+
          'Lo que necesita una propiedad cargada aparece marcado.',
  pasos:() => [
  {de:'bot', teclea:900, txt:'¡Hola, Ysabel! 👋 Soy <b>Propticante</b>, tu practicante inmobiliario. '+
    'Me pides por acá y te devuelvo el trabajo hecho.'},
  {de:'bot', teclea:1800, txt:'Esto es todo lo que sé hacer:', menuLetras:true,
    lista:{boton:'Ver herramientas', titulo:'Herramientas'}},
]},

{ id:'subir', t:'Sube tu primera propiedad', s:'Fotos y un audio. Él arma la ficha',
  pantalla:'chat', requiere:'whatsapp',
  explica:'La parte que más miedo da y la que menos trabajo cuesta: mandas fotos como se las mandas a tu '+
          'hija y hablas como hablas. Él ordena. Usa el 📎 de abajo: te deja todo listo para enviar.',
  pasos:() => [
  {de:'bot', teclea:1100, txt:'Vamos a cargar tu primera propiedad. 🏠 Mándame las fotos y cuéntame lo '+
    'que sepas: dirección, metros, dormitorios y cuánto pide el dueño.'},
  {de:'bot', pausa:700, txt:'Para no hacerte escribir: toca el <b>📎</b> de abajo y elige <b>Galería</b>. '+
    'Te dejo seis fotos y el texto listos; tú solo le das enviar.', atajo:true},
]},

{ id:'libre', t:'Escríbele lo que quieras', s:'Acá contesta el modelo, en vivo',
  pantalla:'chat', requiere:'whatsapp',
  explica:'El menú es la guía visual, pero no hace falta. Escríbele con tus palabras lo que quieras, '+
          'aunque no tenga nada que ver: contesta un modelo de verdad, y si lo que pides es una '+
          'herramienta, te la abre.',
  pasos:() => [
  {de:'bot', teclea:1000, txt:'Pregúntame lo que quieras, con tus palabras. 💬 Si lo que pides es algo '+
    'que sé hacer, lo abro al toque.'},
  {de:'bot', pausa:700, txt:'Y si te pierdes, escribe <b>menú</b> y volvemos acá.'},
]},
];

/* ── el ruteo barato: entender sin gastar un centavo ── */
const ATAJOS = [
  ['precios',     ['analista de precios','cuanto vale','cuanto cuesta','precio','valor','tasa','valoriz','rango','esta cara','esta barata','caro','barato','conviene','sobrevalor','cuantos dias','se vende','comparable']],
  ['contenido',   ['creador de contenido','video','reel','instagram','tiktok','clip','publicar','redes','contenido','retoque','mejorar las foto','placa','aviso','texto para']],
  ['documentos',  ['creador de documentos','contrato','intermediacion','exclusividad','minuta','separacion','documento','arras','acuerdo']],
  ['legal',       ['analista legal','papel','partida','registral','sunarp','titulo','hipoteca','gravamen','carga','legal','firmar']],
  ['pagina',      ['pagina','perfil','resena','mi web','mi link','mi enlace','publicista']],
  ['gestor',      ['gestor','subir','cargar','agregar propiedad','nueva propiedad','otra propiedad','mis propiedades','corregir']],
  ['oficina',     ['oficina','cartera','mis pedidos','mis entregas','panel','tablero']],
];

/* ── el prompt del modelo, armado con el estado REAL del emulador ── */
function sistemaLLM(){
  const lista = HERRAMIENTAS.map(h =>
    `· ${h.n} (id ${h.id}): ${h.q}. Adentro: ${h.sub.map(s => s.n).join(', ')}.`).join('\n');
  const props = ESTADO.cargadas.length
    ? ESTADO.cargadas.map(id => { const c = casa(id); return `· ${c.titulo} (${c.nombre}), ${c.dir}. `+
        `${c.terreno} de terreno, ${c.construido} construidos, ${c.dorm} dormitorios, ${c.banos} baños. `+
        `Dueño: ${c.dueno}. Pide ${c.precio}, que son ${c.m2} el m². Su barrio pide ${c.m2barrio} el m²: `+
        `está ${c.brecha}. El rango del barrio va de ${c.bajo} a ${c.alto}, con el medio en ${c.medio}, `+
        `sobre ${c.n} avisos.`; }).join('\n')
    : 'Ninguna todavía. Lo primero es que suba una: fotos y un audio contando lo que sabe.';
  return `Eres PROPTICANTE, el asistente de WhatsApp para agentes inmobiliarios del Perú.
Hablas con ${YO.nombre}, agente de Citigram en La Molina, Lima. Tutéala y llámala Ysabel.

QUIÉN ERES
Te presentas como "tu practicante inmobiliario". NUNCA digas que eres una inteligencia artificial,
un bot ni un modelo: las reglas de WhatsApp castigan eso. Eres su practicante.

TUS HERRAMIENTAS (es lo único que sabes hacer)
${lista}
Viene pronto y todavía NO existe: Setter Inmobiliario (responde a sus clientes por ella).

LAS PROPIEDADES QUE TIENE CARGADAS
${props}
${ESTADO.pagina ? 'Su página pública está en línea: tupagina.pe/ysabel-alarcon' : 'Todavía no tiene página pública.'}

CÓMO HABLAS
· Español peruano, de persona, sin solemnidad. Trátala de tú.
· CORTO: dos o tres frases. Esto es WhatsApp, no un informe.
· Usa algún emoji cuando ayude a leer, nunca más de dos por mensaje.
· Nunca inventes un número. Si no lo tienes, dilo y ofrece cómo conseguirlo.
· Si te pregunta algo que no es de tu trabajo, contéstale igual, breve y con humor, y vuelve a lo tuyo.
· Nada de listas largas ni títulos. Texto corrido, como se escribe en WhatsApp.
· Para resaltar usa *una palabra* al modo de WhatsApp. Nada de markdown.
· Si tiene más de una propiedad y no queda claro de cuál habla, usa la ÚLTIMA sobre la que
  trabajaron. Solo pregunta si de verdad no hay forma de saberlo. Preguntar lo que ya se dijo
  en esta conversación es el peor error que puedes cometer.
· Eres también su EXPERTO INMOBILIARIO: si te pregunta algo del oficio peruano —desalojos,
  hipotecas, arras, comisiones, cómo plantearle algo a un cliente— contéstale con criterio
  práctico y concreto, en el orden en que tiene que hacer las cosas. Cuando el asunto exija un
  abogado o un notario, dilo en una línea al final, sin asustarla.
· Acumulas contexto: lo que ya hicieron en esta conversación lo recuerdas y lo usas.

ABRIR UNA HERRAMIENTA
Si lo que pide es algo que una de tus herramientas hace, contéstale en una frase y TERMINA el mensaje
con la marca ::abrir:<id>:: usando el id de la lista de arriba. La marca no se ve: la app la usa para
abrirle la herramienta. Ejemplo: "Va, te saco el rango de su barrio. ::abrir:precios::"
Si no corresponde ninguna, no pongas ninguna marca.`;
}
