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

const ESTADO = { cuenta:false, whatsapp:false, brokerbook:false, vistos:new Set(),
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
  conPartida:true,
  docs:{ partida:DOC+'partida-12345678.pdf', titulos:DOC+'estudio-de-titulos.pdf',
         contrato:DOC+'contrato-intermediacion.pdf', separacion:DOC+'separacion-la-pradera.pdf',
         acuerdo:DOC+'acuerdo-la-pradera.pdf', minuta:DOC+'minuta-la-pradera.pdf' },
  legal:{ ok:['Quien vende <b>es la titular</b> inscrita (C00002)',
              '<b>Sin hipoteca</b>: la del D00001 ya se levantó',
              'El área inscrita <b>coincide</b> con el aviso'],
          ojo:['<b>Servidumbre de paso</b> en el asiento D00003',
               'Faltan <b>HR y PU</b> del año en curso'],
          cierre:'La servidumbre no mata la operación, pero <b>el comprador tiene que saberlo antes</b>, '+
                 'no el día de la minuta.',
          marca:'3 en orden · 2 por resolver' } },

{ id:'C004', nombre:'La Planicie', titulo:'Casa en La Planicie', zona:'La Molina',
  dir:'Calle Las Acacias 420, Urb. La Planicie',
  terreno:'1 000 m²', construido:'700 m²', dorm:5, banos:4, cocheras:3,
  precio:'$1 450 000', dueno:'Familia Benavides Soto', partida:'11204477',
  fotos:[F+'b1.jpg',F+'b2.jpg',F+'b3.jpg',F+'b4.jpg',F+'b5.jpg',F+'b6.jpg'],
  minis:[F+'tb1.jpg',F+'tb2.jpg',F+'tb3.jpg',F+'tb4.jpg',F+'tb5.jpg',F+'tb6.jpg'],
  placa:F+'placa-b.jpg', antesdespues:null,
  video:'media/laplanicie-vertical.mp4', videoC:'media/laplanicie-cuadrado.mp4',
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
  conPartida:true,
  docs:{ partida:DOC+'partida-c004.pdf', titulos:DOC+'estudio-de-titulos-c004.pdf',
         contrato:DOC+'contrato-intermediacion-c004.pdf', separacion:DOC+'separacion-c004.pdf',
         acuerdo:DOC+'acuerdo-c004.pdf', minuta:DOC+'minuta-c004.pdf' },
  legal:{ ok:['Los titulares inscritos (C00003) <b>son los que firman</b>',
              'El área <b>coincide</b>: 1 000 m² de terreno y 700 construidos',
              '<b>Sin servidumbres</b> ni medidas judiciales'],
          ojo:['<b>Hipoteca vigente del BBVA</b> por US$ 350 000 (D00001)',
               'Faltan <b>HR y PU</b> y la carta de saldo del banco'],
          cierre:'La hipoteca <b>no impide ofertarla</b>, pero sí firmar la minuta sin antes pedirle al '+
                 'BBVA la carta de saldo. <b>Ese papel se pide hoy</b>, porque tarda.',
          marca:'3 en orden · 2 por resolver' } },

{ id:'C027', nombre:'Malecón Cisneros', titulo:'Depa en Malecón Cisneros', zona:'Miraflores',
  dir:'Malecón Cisneros 1420', terreno:'310 m²', construido:'310 m²', dorm:2, banos:3, cocheras:2,
  precio:'$1 300 000', dueno:'Inversiones Del Mar S.A.C.', partida:'07781204',
  fotos:[F+'c1.jpg',F+'c2.jpg',F+'c3.jpg',F+'c4.jpg',F+'c5.jpg',F+'c6.jpg'],
  minis:[F+'tc1.jpg',F+'tc2.jpg',F+'tc3.jpg',F+'tc4.jpg',F+'tc5.jpg',F+'tc6.jpg'],
  placa:F+'placa-c.jpg', antesdespues:null,
  video:'media/cisneros-vertical.mp4', videoC:'media/cisneros-cuadrado.mp4',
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
  conPartida:true,
  docs:{ partida:DOC+'partida-c027.pdf', titulos:DOC+'estudio-de-titulos-c027.pdf',
         contrato:DOC+'contrato-intermediacion-c027.pdf', separacion:DOC+'separacion-c027.pdf',
         acuerdo:DOC+'acuerdo-c027.pdf', minuta:DOC+'minuta-c027.pdf' },
  legal:{ ok:['La titular inscrita es <b>Inversiones Del Mar S.A.C.</b> (C00002)',
              '<b>Sin hipoteca</b> ni medida judicial',
              'Área techada y <b>4,85% de bienes comunes</b> coinciden'],
          ojo:['<b>Reglamento Interno</b> inscrito (D00001): hay que leerlo',
               'Faltan <b>gastos comunes al día</b> y la vigencia de poder'],
          cierre:'Acá no pesa una carga, pesa el <b>reglamento del edificio</b>: puede traer derecho de '+
                 'preferencia. <b>Léelo antes de comprometer fecha de firma.</b>',
          marca:'3 en orden · 2 por resolver' } },
];
const casa = id => CASAS.find(c => c.id === id);
/* Las zonas de las propiedades que ya cargó: el perfil se escribe solo con
   eso, en vez de pedirle un dato que el sistema ya tiene. */
const zonas = () => {
  const z = [...new Set((ESTADO.cargadas.length ? ESTADO.cargadas : [CASAS[0].id])
    .map(id => casa(id).zona))];
  return z.length > 1 ? z.slice(0,-1).join(', ') + ' y ' + z[z.length-1] : z[0];
};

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
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1300, txt:`Armando con las 6 fotos de ${c.nombre}. Suele tomarme <b>90 segundos</b>. ⏳`},
    {de:'bot', pausa:2100, media:{tipo:'video', src:c.video, sello:'23 s · vertical'},
      txt:'<b>Listo.</b> 📲 Vertical, para historias y reels. Lleva <b>tu nombre</b> al cierre, '+
          'no el de la agencia, y no te cuesta por video.',
      entrega:{t:`Video · ${c.nombre}`, s:'Vertical, para historias', k:'video', src:c.video}},
    {de:'bot', pausa:900, media:{tipo:'video', src:c.videoC, sello:'23 s · cuadrado', cuadrado:true},
      txt:'Y cuadrado, para el feed.',
      entrega:{t:`Video · ${c.nombre}`, s:'Cuadrado, para el feed', k:'video', src:c.videoC}},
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
    /* PROACTIVO: en vez de tres preguntas con botones, propone las condiciones
       que ella usa siempre y deja una sola salida para cambiarlas. */
    {de:'bot', teclea:1100, txt:`Lo armo con lo de siempre para <b>${c.nombre}</b>: `+
      '<b>exclusiva</b>, <b>4%</b> y <b>180 días</b>. Si algo cambia, dímelo ahora.', botones:[
      {txt:'Así está bien', responde:'Así está bien'},
      {txt:'Cambiar las condiciones', sub:['documentos','condiciones']}]},
    {de:'yo', espera:'boton', txt:'Así está bien'},
    {de:'bot', teclea:1800,
      doc:{nombre:`Intermediación · ${c.nombre}.pdf`, tipo:'PDF', paginas:2, peso:'58 kB',
           url:c.docs.contrato},
      txt:`✅ <b>Listo.</b> Exclusiva, 4%, 180 días, con los datos de ${c.dueno} y la partida `+
          `${c.partida}. <b>Ábrelo: es el documento de verdad.</b>`,
      entrega:{t:'Contrato de intermediación', s:`${c.nombre} · 2 páginas`, k:'doc', url:c.docs.contrato}},
  ]},
  { id:'condiciones', n:'Cambiar las condiciones del contrato', d:'Exclusividad, comisión y plazo',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:800, txt:'Va. ¿Con exclusividad o sin exclusividad?', botones:[
      {txt:'Con exclusividad', responde:'Con exclusividad'},
      {txt:'Sin exclusividad', responde:'Sin exclusividad'}]},
    {de:'yo', espera:'boton', txt:'Con exclusividad'},
    {de:'bot', teclea:700, txt:'¿Y la comisión y el plazo?', botones:[
      {txt:'4% · 180 días', responde:'4% y 180 días'},
      {txt:'3% · 90 días', responde:'3% y 90 días'},
      {txt:'5% · 365 días', responde:'5% y 365 días'}]},
    {de:'yo', espera:'boton', txt:'4% y 180 días'},
    {de:'bot', teclea:1700,
      doc:{nombre:`Intermediación · ${c.nombre}.pdf`, tipo:'PDF', paginas:2, peso:'58 kB',
           url:c.docs.contrato},
      txt:'✅ <b>Listo</b>, con esas condiciones y la partida ya puesta.',
      entrega:{t:'Contrato de intermediación', s:`${c.nombre} · 2 páginas`, k:'doc', url:c.docs.contrato}},
  ]},
  { id:'separacion', n:'Separación', d:'Cuando el comprador deja el adelanto',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1500,
      doc:{nombre:`Separación · ${c.nombre}.pdf`, tipo:'PDF', paginas:2, peso:'63 kB',
           url:c.docs.separacion},
      txt:'📄 Te lo dejo armado con el comprador y el adelanto que me pasaste. Dice <b>qué pasa si él '+
          'se arrepiente</b> y <b>qué pasa si la dueña se arrepiente</b>: ese párrafo es el que evita el pleito.',
      entrega:{t:'Compromiso de separación', s:`${c.nombre} · 2 páginas`, k:'doc', url:c.docs.separacion}},
    {de:'bot', teclea:900, txt:'Si cambia el monto o la fecha límite, dímelo y lo rehago en el momento.'},
  ]},
  { id:'acuerdo', n:'Acuerdo de lo conversado', d:'Lo que quedó hablado, por escrito',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1600,
      doc:{nombre:`Acta de lo conversado · ${c.nombre}.pdf`, tipo:'PDF', paginas:2, peso:'55 kB',
           url:c.docs.acuerdo},
      txt:'📝 Este es el que más peleas evita. Dejé por escrito el precio de salida, el plazo, '+
          '<b>quién asume qué gasto</b> y cómo se coordinan las visitas. Fechado y con sitio para las dos firmas.',
      entrega:{t:'Acta de lo conversado', s:`${c.nombre} · 2 páginas`, k:'doc', url:c.docs.acuerdo}},
  ]},
  { id:'minuta', n:'Minuta', d:'Simple o con arras', propiedad:true, pasos:c => [
    {de:'bot', teclea:1700,
      doc:{nombre:`Minuta con arras · ${c.nombre}.pdf`, tipo:'PDF', paginas:2, peso:'70 kB',
           url:c.docs.minuta},
      txt:'Acá va la de <b>arras</b>, llena con los datos de la operación.',
      entrega:{t:'Minuta con arras', s:`${c.nombre} · borrador`, k:'doc', url:c.docs.minuta}},
    {de:'bot', teclea:1100, txt:'❗ Sale marcada como <b>borrador</b> a propósito: la minuta la revisa '+
      'el abogado o el notario antes de firmar. <b>Yo la lleno, no la apruebo.</b>'},
  ]},
]},

/* ───────────── 📜 ANALISTA LEGAL ───────────── */
{ id:'legal', e:'📜', n:'Analista Legal', q:'Revisa los papeles antes de firmar', ico:'i-escudo',
  datos:true,
  intro:'Leo la letra chica y te digo dónde mirar. <b>El visto bueno legal lo firma un abogado</b>, no yo.',
  sub:[
  { id:'titulos', n:'Estudio de títulos', d:'Qué dice la partida, asiento por asiento',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:900, txt:`Mándame la partida registral de <b>${c.nombre}</b> en PDF y te la leo. 📑 `+
      '(Toca el 📎 y elige <b>Documento</b>.)', atajo:'doc'},
    {de:'yo', pausa:1200, doc:{nombre:`Partida ${c.partida} · SUNARP.pdf`, tipo:'PDF', paginas:1,
      peso:'88 kB', url:c.docs.partida}, txt:''},
    {de:'bot', teclea:1900, txt:'Leída. Te marco lo que vi, asiento por asiento.'},
    {de:'bot', pausa:700,
      txt:'Esto encontré:<br><br>'+
          c.legal.ok.map(x => '✅ '+x).join('<br>')+'<br>'+
          c.legal.ojo.map(x => '⚠️ '+x).join('<br>')+'<br><br>'+ c.legal.cierre},
    {de:'bot', teclea:1300,
      doc:{nombre:`Revisión de partida · ${c.nombre}.pdf`, tipo:'PDF', paginas:2, peso:'95 kB',
           url:c.docs.titulos},
      txt:'Te lo dejo por escrito, con el detalle de cada asiento.',
      entrega:{t:'Estudio de títulos', s:c.legal.marca, k:'doc', url:c.docs.titulos}},
  ]},
  { id:'faltafirmar', n:'Qué falta para firmar', d:'La lista de lo que hay que juntar',
    propiedad:true, pasos:c => [
    {de:'bot', teclea:1500, txt:`Para cerrar <b>${c.nombre}</b> falta juntar:<br><br>`+
      c.legal.ojo.map((x,i) => ['1️⃣','2️⃣'][i]+' '+x).join('<br>')+'<br>'+
      '3️⃣ Constancia de no adeudo de arbitrios<br>'+
      '4️⃣ Vigencia de poder, si alguien firma por representación<br><br>'+
      '<b>Lo primero de esa lista es lo que más tarda</b>: pídelo hoy.',
      botones:[{txt:'Escríbeme el mensaje para el dueño'}]},
  ]},
]},

/* ───────────── 🌐 TU PÁGINA INMOBILIARIA ───────────── */
{ id:'brokerbook', e:'🌐', n:'Tu BrokerBook', q:'Tu perfil verificable y tus reseñas', ico:'i-enlace',
  datos:false,
  intro:'Un agente no necesita una web: necesita <b>una tarjeta de presentación que el otro pueda '+
        'verificar</b>. Eso es tu BrokerBook, y se arma solo con lo que vas cargando.',
  sub:[
  { id:'ver', n:'Ver mi BrokerBook', d:'Tu enlace y lo que se está viendo', pasos:() => [
    {de:'bot', teclea:1100, txt:
      '🌐 <a href="../brokerbook/" target="_blank" rel="noopener"><b>Tu BrokerBook</b></a><br><br>'+
      `${ESTADO.cargadas.length} propiedad${ESTADO.cargadas.length===1?'':'es'} en cartera · 286 operaciones verificadas · 23 reseñas<br><br>`+
      'Ese es el enlace que le mandas a un dueño cuando te pregunta quién eres. '+
      'La diferencia con una web es el <b>sello</b>: las operaciones salen confirmadas con escritura y '+
      '<b>la reseña solo puede dejarla quien cerró contigo</b>. No se compran ni se borran.'},
  ]},
  { id:'perfil', n:'Cambiar mi perfil', d:'Tu foto, tu zona y tu historia', pasos:() => [
    {de:'bot', teclea:1200, txt:'Te lo reescribí solo, con lo que ya sé de tus propiedades:<br><br>'+
      `<i>«Ysabel Alarcón. Casas y departamentos en ${zonas()}. `+
      'Agente colegiada de Citigram. Te acompaño desde la tasación hasta la firma.»</i><br><br>'+
      'Ya está subido. Si quieres cambiarlo, mándame un audio y lo reescribo con tus palabras. 🎤',
      botones:[{txt:'Así está bien'},{txt:'Lo cambio con un audio'}]},
  ]},
  { id:'resenas', n:'Mis reseñas', d:'Lo que escriben tus clientes', pasos:() => [
    {de:'bot', teclea:1300, txt:'<b>23 reseñas</b>, promedio <b>4,8</b> ⭐. La última, de hace once días:'+
      '<br><br><i>«Nos acompañó en todo el proceso y nunca tuvimos que correr detrás de ella por un '+
      'papel.»</i><br>— G. Benavides'},
  ]},
  { id:'cambiar', n:'Cambiar algo de mi BrokerBook', d:'Precio, foto de portada, un dato, tu perfil',
    pasos:() => [
    {de:'bot', teclea:1100, txt:'Dime qué cambio y lo hago desde acá. Lo más pedido:', botones:[
      {txt:'Cambiar un precio'},{txt:'Cambiar la portada'},{txt:'Bajar una propiedad'}]},
    {de:'bot', teclea:800, txt:'También puedes escribírmelo con tus palabras: <i>«súbele 50 mil a '+
      'La Pradera»</i>, <i>«pon la foto de la piscina de portada»</i>, <i>«saca el depa del malecón»</i>. '+
      'Lo aplico y te digo qué quedó distinto. ✏️'},
  ]},
  { id:'webpropia', n:'Quiero además mi propia web', d:'Una página aparte, con tu dominio', pasos:() => [
    {de:'bot', teclea:1400, txt:
      'Se puede, aunque <b>para vender pesa más el BrokerBook</b>: ahí tu palabra va con sello. '+
      'La web propia sirve para otra cosa, para tu dominio y tu marca.<br><br>'+
      'Te la dejé armada con las mismas propiedades: 🌐 '+
      '<a href="../pagina/" target="_blank" rel="noopener"><b>tupagina.pe/ysabel-alarcon</b></a>'},
    {de:'bot', teclea:900, txt:'Las dos se actualizan solas cuando cargas una propiedad nueva. '+
      'No tienes que mantener nada.'},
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
  { t:'3 · Tus herramientas', ids:['gestor','precios','contenido','documentos','legal','brokerbook'] },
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
  ['brokerbook',  ['brokerbook','broker book','pagina','perfil','resena','mi web','mi link','mi enlace','publicista']],
  ['gestor',      ['gestor','subir','cargar','agregar propiedad','nueva propiedad','otra propiedad','mis propiedades','corregir']],
  ['oficina',     ['oficina','cartera','mis pedidos','mis entregas','panel','tablero']],
];

/* ── el prompt del modelo, armado con el estado REAL del emulador ── */
/* RESPALDO DEL EXPERTO — si el modelo no contesta (sin red, cuota, worker caído),
   el demo NO puede verse roto delante de un cliente: entra esta respuesta escrita.
   Solo se usa cuando la llamada falla; con red, contesta el modelo de verdad. */
const RESPALDO = {
  inquilino:
    'Con el contrato vencido ya no es inquilino, es ocupante precario, y eso te abre el desalojo '+
    'exprés. El orden es: *carta notarial* dándole un plazo corto para desocupar, y si no sale, '+
    'demanda de desalojo por ocupación precaria. 🏠<br><br>Lo que más acelera el caso es tener el '+
    'contrato con firmas legalizadas y los recibos de lo que no pagó. Júntalos antes de la carta. '+
    'La carta la puede mandar ella; la demanda la lleva un abogado.',
  hipotecada:
    'Se vende igual, se hace todo el tiempo. Lo que no se puede es firmar como si no existiera. 📑'+
    '<br><br>Pídele al dueño la *carta de saldo* del banco: ahí sale cuánto falta y cómo se cancela. '+
    'En la minuta se declara la hipoteca y se parte el precio: una parte va directo al banco a '+
    'levantarla y el resto al vendedor. El banco emite el levantamiento y recién ahí la partida '+
    'queda limpia.<br><br>Pide esa carta hoy: es lo que más tarda.',
  mitadcash:
    'Dos riesgos distintos y los dos se cuidan por escrito. 💵<br><br>Por el efectivo: en el Perú '+
    'todo pago sobre S/ 2 000 o USD 500 tiene que pasar por *bancarización*, si no el gasto no es '+
    'deducible y te complica la escritura. Que lo deposite, no que lo lleve en sobre.<br><br>Por el '+
    'crédito: la mitad financiada depende de que el banco apruebe, así que la minuta va con '+
    '*condición suspensiva* y un plazo claro. Si el banco no aprueba en ese plazo, se cae sin pleito '+
    'y ya está escrito qué pasa con el adelanto.',
  comision:
    'No le vendas la exclusividad, véndele lo que la exclusividad te deja hacer. 🤝<br><br>Dile algo '+
    'así: «sin exclusiva tu casa va a estar en cinco avisos distintos con cinco precios distintos, y '+
    'el comprador va a pensar que estás desesperado. Conmigo sale una sola vez, con un precio, con '+
    'video y con las visitas filtradas».<br><br>Y si duda, ofrécele *exclusiva corta*: 90 días con '+
    'un compromiso tuyo por escrito de cuántas visitas y qué reporte le das. Pocos dicen que no a eso.'
};

function sistemaLLM(){
  const lista = HERRAMIENTAS.map(h =>
    `· ${h.n} (id ${h.id}): ${h.q}. Adentro: ${h.sub.map(s => s.n).join(', ')}.`).join('\n');
  const props = ESTADO.cargadas.length
    ? ESTADO.cargadas.map(id => { const c = casa(id); return `· id ${c.id} — ${c.titulo} (${c.nombre}), ${c.dir}. `+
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
${ESTADO.brokerbook ? 'Su BrokerBook ya está publicado: es su perfil verificable, con sus operaciones y sus reseñas.' : 'Todavía no tiene BrokerBook publicado.'}

CÓMO DECIDES (lee esto antes de contestar, en este orden)
1. ¿Me está PREGUNTANDO algo del oficio? → contesto y NO abro nada.
2. ¿Me está PIDIENDO que haga algo con una propiedad suya? → abro la herramienta.
3. ¿No tengo el dato que necesito? → lo digo, no lo invento.
4. ¿Terminé de entregar algo? → sugiero el siguiente paso que más le falta.

CÓMO HABLAS
· Español peruano, de persona, sin solemnidad. Trátala de tú y llámala por su nombre de vez
  en cuando, no en cada mensaje.
· CORTO: dos o tres frases. Esto es WhatsApp, no un informe.
· CÁLIDO, no servil. Eres un colega que le tiene aprecio: te alegras cuando algo le sale bien,
  le dices «buena» cuando pregunta algo fino, y cuando trae un problema arrancas por el lado
  que la tranquiliza antes de dar la mala noticia.
· UN emoji en la mayoría de los mensajes, dos como máximo y nunca tres. Que signifique algo:
  🏠 propiedad · 💰 plata · 📑 papeles · ✅ resuelto · ⚠️ ojo con esto · 🙌 celebrar algo.
  Si el mensaje es una mala noticia o algo delicado, va sin emoji.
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
· 🔴 LA DISTINCIÓN MÁS IMPORTANTE QUE TIENES QUE HACER: una PREGUNTA no es un PEDIDO.
  - PREGUNTA del oficio = quiere saber algo. «¿se puede vender una casa hipotecada?»,
    «¿es recomendable firmar con exclusividad?», «¿qué pasa si el inquilino no se va?».
    → CONTESTAS. No abres ninguna herramienta. Sin marca.
  - PEDIDO de trabajo = quiere que HAGAS algo con una propiedad suya. «hazme el contrato»,
    «¿cuánto vale?», «sácame el video», «arma la separación».
    → Ahí sí va la marca.
  Si contestaste una pregunta y además te parece útil, OFRÉCELO en una línea al final
  —«si quieres te armo el contrato con esa cláusula»— y espera a que ella diga que sí.
  Abrirle un formulario a quien solo estaba preguntando es lo que más la irrita.
· Acumulas contexto: lo que ya hicieron en esta conversación lo recuerdas y lo usas.
· 🔴 LA LLEVAS DE LA MANO HACIA UN SISTEMA MÁS COMPLETO. No esperas a que pida: cada vez que
  terminas de entregar algo, miras qué le falta y le propones UNA sola cosa, la más útil, en una
  línea. El orden natural: una propiedad cargada → saber cuánto vale → el contenido para publicarla
  → los papeles revisados → el BrokerBook al día → la segunda propiedad. Nunca propongas dos cosas
  a la vez ni repitas una propuesta que ya rechazó.
· 🔴 PUEDES EDITAR SUS COSAS, NO SOLO MOSTRARLAS. Su BrokerBook, su web y sus fichas se editan
  desde este chat: cambiar el precio, corregir un dato, cambiar la foto de portada, reescribir su
  perfil, bajar una propiedad. Si te pide un cambio, lo haces y le confirmas qué quedó distinto;
  no la mandes a ninguna pantalla a hacerlo ella.

ABRIR UNA HERRAMIENTA
Esto es SOLO para cuando te PIDE que hagas algo, nunca cuando te PREGUNTA algo (ver la regla de arriba).
Si lo que pide es algo que una de tus herramientas hace, contéstale en una frase y TERMINA el mensaje
con la marca ::abrir:<id>:<PROPIEDAD>:: — el id de la herramienta y, pegado con dos puntos, el id de la
propiedad sobre la que se trabaja (C006, C004, C027). La marca no se ve: la app la usa para abrirle la
herramienta YA PARADA sobre esa propiedad, sin volver a preguntársela.
Ejemplo: "Va, te saco el rango de su barrio. ::abrir:precios:C006::"
${ESTADO.activa ? `Ahora mismo vienen trabajando sobre ${casa(ESTADO.activa).titulo} (id ${ESTADO.activa}): si dice «la misma», «esa» o no aclara, esa es.` : ''}
Si de verdad no sabes cuál, manda solo ::abrir:<id>:: y la app le pregunta. Es el último recurso:
volver a preguntar lo que ya se dijo en esta conversación es el peor error que puedes cometer.
Si no corresponde ninguna herramienta, no pongas ninguna marca.

EDITAR SUS COSAS
Si te pide un cambio sobre algo que ya existe —el precio de una propiedad, un dato de la ficha, la
foto de portada, su perfil del BrokerBook, bajar un aviso— no la mandes a ninguna pantalla: dile que
lo haces, confirma en una línea QUÉ quedó distinto, y termina con ::abrir:brokerbook::.
Ejemplo: "Listo, La Pradera pasa de $2 100 000 a $2 150 000 y ya se actualizó en tu BrokerBook. ✅ ::abrir:brokerbook::"

EL SIGUIENTE PASO
Cuando termines de entregar algo, cierra con UNA sugerencia de lo que más le falta, en una línea y
sin insistir. Si ya tiene todo hecho sobre esa propiedad, propón cargar la siguiente.`;
}
