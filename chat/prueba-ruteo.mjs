// Prueba del ruteo con el CODIGO REAL: se extraen los bloques de app.js, no una copia.
import fs from 'node:fs';
const guiones = fs.readFileSync(new URL('guiones.js',import.meta.url),'utf8');
const app = fs.readFileSync(new URL('app.js',import.meta.url),'utf8');
const corte = (txt, ini, fin) => txt.slice(txt.indexOf(ini), txt.indexOf(fin));
const src = [
  corte(guiones,'const HERRAMIENTAS = [','const ETAPAS'),
  corte(guiones,'const ATAJOS = [','/* ── el prompt'),
  "const LETRAS = 'ABCDEFGHIJ';",
  corte(app,'const pela =','function escribeYRutea'),
].join('\n');
const f = new Function(src + '\n return {rutea, esConsulta, esPedido, pela};');
const {rutea, esConsulta, esPedido, pela} = f();

const CASOS = [
  // [texto, esperado]  null = contesta el modelo, no se abre nada
  ['puedo vender una propiedad que esta hipotecada y acuerdo de representacion? es recomendable', null],
  ['se puede vender una casa hipotecada?', null],
  ['es recomendable firmar con exclusividad?', null],
  ['que pasa si mi inquilino no quiere desalojar', null],
  ['como le explico al dueño que su precio esta alto', null],
  ['conviene pedir arras?', null],
  ['tengo que inscribir la minuta?', null],
  ['hazme el contrato de intermediacion', 'documentos'],
  ['armame el video', 'contenido'],
  ['cuanto vale', 'precios'],
  ['esta cara o barata?', 'precios'],
  ['revisame la partida', 'legal'],
  ['necesito el contrato', 'documentos'],
  ['quiero subir una propiedad nueva', 'gestor'],
  ['analista legal', 'legal'],
  ['creador de documentos', 'documentos'],
  ['menu', 'MENU'],
  ['a ver mi brokerbook', 'brokerbook'],
];
let mal = 0;
for (const [txt, esp] of CASOS){
  const r = rutea(txt);
  const ok = r === esp;
  if (!ok) mal++;
  console.log(`${ok?'  ok ':'FALLA'} | ${String(r).padEnd(11)} esperado ${String(esp).padEnd(11)} | ${txt}`);
}
console.log(mal ? `\n${mal} de ${CASOS.length} FALLAN` : `\nlos ${CASOS.length} casos pasan`);
