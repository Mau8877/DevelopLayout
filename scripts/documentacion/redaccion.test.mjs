// Formato de las historias de usuario y sus unidades de trabajo
// (.claude/rules/HISTORIAS_DE_USUARIO.md y UNIDADES_DE_TRABAJO.md). Solo lee Markdown.
//
// * Comprueba la forma, no el contenido: que una historia tenga un solo flujo, que no
// * lleve detalles técnicos o que la evidencia sea cierta lo sigue revisando una persona.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = (ruta) => readFileSync(ruta, 'utf8').replace(/^﻿/, '').replaceAll('\r\n', '\n');

/** Secciones `## ` de un documento, sin confundir las de un bloque de código. */
export function secciones(texto) {
  const lista = [];
  let enCodigo = false;
  for (const linea of texto.split('\n')) {
    if (linea.trimStart().startsWith('```')) enCodigo = !enCodigo;
    if (!enCodigo && linea.startsWith('## ')) lista.push({ titulo: linea.slice(3).trim(), cuerpo: [] });
    else lista.at(-1)?.cuerpo.push(linea);
  }
  return lista.map((s) => ({ titulo: s.titulo, cuerpo: s.cuerpo.join('\n').trim() }));
}

const cuerpoDe = (lista, titulo) => lista.find((s) => s.titulo.startsWith(titulo))?.cuerpo ?? '';

export function problemasDeHistoria(texto) {
  const problemas = [];
  const exigir = (bien, motivo) => bien || problemas.push(motivo);
  const partes = secciones(texto);
  exigir(/\|\s*Id\s*\|\s*Nombre corto de HU\s*\|\s*Prioridad\s*\|\s*PHU\s*\|\s*Estado\s*\|/.test(texto), 'tabla de encabezado');
  const estado = /^\| HU-.*\|\s*([^|]+?)\s*\|$/m.exec(texto)?.[1];
  exigir(['Pendiente', 'En progreso', 'Hecha'].includes(estado), `estado no válido: ${estado}`);
  for (const campo of ['**Como:**', '**Quiero:**', '**Para:**', '**Descripción:**']) exigir(texto.includes(campo), `falta ${campo}`);
  for (const titulo of ['Seguridad', 'Criterios de aceptación', 'Desarrollador']) exigir(cuerpoDe(partes, titulo), `falta la sección ${titulo}`);
  for (const punto of ['Datos sensibles', 'Quién puede hacerlo', 'Abuso previsible']) {
    exigir(cuerpoDe(partes, 'Seguridad').includes(`**${punto}:**`), `Seguridad sin «${punto}»`);
  }
  const criterios = [...cuerpoDe(partes, 'Criterios de aceptación').matchAll(/^- \*\*(CA\d+):\*\*\s*(.+)$/gm)];
  exigir(criterios.length > 0, 'sin criterios numerados');
  exigir(new Set(criterios.map((c) => c[1])).size === criterios.length, 'criterios repetidos');
  for (const [, numero, frase] of criterios) {
    exigir(/^Dad[oa]s? /.test(frase) && /\bdeben?\b/.test(frase), `${numero} sin la forma «Dado que..., ... debe...»`);
  }
  if (estado === 'Hecha') {
    exigir(!texto.includes('> **Avance:**'), 'Hecha con nota de Avance');
    exigir(texto.includes('> **Validación:**'), 'Hecha sin nota de Validación');
  }
  return problemas;
}

const ORDEN = ['Antes de implementar', 'Solicitud de negocio', 'Objetivo', 'Alcance', 'Seguridad',
  'Fuera de alcance', 'Resultado esperado', 'Validación'];

export function problemasDeUnidad(texto, codigo) {
  const problemas = [];
  const exigir = (bien, motivo) => bien || problemas.push(motivo);
  const partes = secciones(texto);
  exigir(texto.includes(`| **Código** | \`${codigo}\` |`), 'el código de la tabla no coincide con el archivo');
  for (const campo of ['Nombre', 'Historia', 'Depende de']) exigir(texto.includes(`| **${campo}** |`), `la tabla no trae «${campo}»`);
  const puestos = ORDEN.map((titulo) => partes.findIndex((s) => s.titulo.startsWith(titulo)));
  ORDEN.forEach((titulo, i) => exigir(puestos[i] >= 0 && cuerpoDe(partes, titulo), `falta la sección «${titulo}»`));
  exigir(puestos.every((p, i) => i === 0 || p < 0 || p > puestos[i - 1]), 'secciones en otro orden');
  exigir(/archivos esperados/i.test(cuerpoDe(partes, 'Alcance')), 'Alcance sin «Archivos esperados»');
  exigir(/^(1\.|-) /m.test(cuerpoDe(partes, 'Validación')), 'Validación sin pasos');
  return problemas;
}

const SECCIONES_DE_INDICE = ['Antes de implementar', 'Seguridad', 'Contrato de datos', 'Orden de ejecución',
  'Criterios de aceptación cubiertos', 'Follow-ups', 'Qué NO incluyen'];

export function problemasDeIndice(texto, unidades) {
  const problemas = [];
  const partes = secciones(texto);
  for (const campo of ['**Historia:**', '**Fuente HU:**', '**Recurso HTTP / contrato:**']) {
    if (!texto.includes(campo)) problemas.push(`falta ${campo}`);
  }
  for (const titulo of SECCIONES_DE_INDICE) if (!cuerpoDe(partes, titulo)) problemas.push(`falta «${titulo}»`);
  for (const archivo of unidades) if (!texto.includes(archivo)) problemas.push(`no está en el índice: ${archivo}`);
  return problemas;
}

/** La tabla de una UT de seguridad. `estadoDeLaHistoria`: el de su ficha. */
export function problemasDeVerificacion(texto, estadoDeLaHistoria) {
  const resultado = cuerpoDe(secciones(texto), 'Resultado de la verificación');
  if (!resultado) return ['sin «Resultado de la verificación»'];
  const filas = new Map([...resultado.matchAll(/^\| (A\d\d|API\d+|[A-Z]{4,10}) \| ([^|]+?) \| ([^|]*?) \|$/gm)]
    .map((m) => [m[1], { estado: m[2], evidencia: m[3].trim() }]));
  const problemas = [];
  for (let i = 1; i <= 10; i++) {
    const control = `A${String(i).padStart(2, '0')}`;
    if (!filas.has(control)) problemas.push(`falta la fila ${control}`);
  }
  for (const [control, { estado, evidencia }] of filas) {
    if (!['Cumple', 'No aplica', 'No cumple', 'No verificado'].includes(estado)) problemas.push(`${control}: estado «${estado}»`);
    if (!evidencia) problemas.push(`${control}: sin evidencia ni motivo`);
  }
  if (estadoDeLaHistoria === 'Hecha') {
    const estados = [...filas.values()].map((f) => f.estado);
    if (estados.includes('No cumple')) problemas.push('Hecha con un «No cumple»');
    if (estados.includes('No verificado') && !/Riesgo aceptado por [^*]+ el \d{4}-\d{2}-\d{2}/.test(resultado)) {
      problemas.push('Hecha con «No verificado» sin riesgo aceptado con nombre y fecha');
    }
  }
  return problemas;
}

const ARCHIVO_DE_PRUEBA = /(\.spec\.ts|\.test\.(ts|tsx|mjs|yml)|_test\.dart)$/;

/** Las citas de pruebas de un texto: clases Java (`XxxTest`) y archivos de pruebas. */
export function pruebasCitadas(texto) {
  const citas = [...texto.matchAll(/`([^`\n]+)`/g)].map((m) => m[1].split(' ')[0]);
  return {
    clases: citas.map((c) => /^([A-Z]\w+Tests?)(\.\w+)?$/.exec(c)?.[1]).filter(Boolean),
    // * `Rls*Test` y rutas con llaves nombran un grupo, no un archivo.
    archivos: citas.filter((c) => ARCHIVO_DE_PRUEBA.test(c) && !/[*{}]/.test(c)),
  };
}

/** `clases`: Map nombre -> cuántas pruebas propias tiene. `existentes`: nombres de archivo de prueba. */
export function evidenciaFalsa(texto, clases, existentes) {
  const citadas = pruebasCitadas(texto);
  return [
    ...citadas.clases.filter((c) => !clases.has(c)).map((c) => `cita ${c}, que no existe`),
    // * Una clase base sin pruebas no demuestra nada.
    ...citadas.clases.filter((c) => clases.get(c) === 0).map((c) => `cita ${c}, que no contiene pruebas`),
    ...citadas.archivos.filter((a) => !existentes.has(basename(a))).map((a) => `cita ${a}, que no existe`),
  ];
}

/** Donde un documento afirma que algo está comprobado. */
export function textoDeEvidencia(texto) {
  const notas = texto.split('\n').filter((l) => l.startsWith('> **Validación:**'));
  return [...notas, cuerpoDe(secciones(texto), 'Resultado de la verificación')].join('\n');
}

function pruebasDelRepositorio() {
  const clases = new Map();
  const existentes = new Set();
  const saltar = new Set(['node_modules', 'target', 'build', '.dart_tool', 'dist', 'ephemeral']);
  const recorrer = (carpeta) => {
    for (const e of existsSync(carpeta) ? readdirSync(carpeta, { withFileTypes: true }) : []) {
      const ruta = join(carpeta, e.name);
      if (e.isDirectory()) {
        if (!saltar.has(e.name)) recorrer(ruta);
      } else if (ARCHIVO_DE_PRUEBA.test(e.name)) {
        existentes.add(e.name);
      } else if (/Tests?\.java$/.test(e.name)) {
        clases.set(e.name.slice(0, -5), leer(ruta).match(/@(Test|ParameterizedTest|RepeatedTest|TestFactory)\b/g)?.length ?? 0);
      }
    }
  };
  for (const carpeta of ['projects', 'scripts', 'infrastructure']) recorrer(join(raiz, carpeta));
  return { clases, existentes };
}

const HISTORIAS = join(raiz, 'docs/HistoriasDeUsuario');
const UNIDADES = join(raiz, 'docs/UnidadesTrabajo');
const markdown = (carpeta) => (existsSync(carpeta) ? readdirSync(carpeta, { recursive: true }) : [])
  .map((r) => join(carpeta, r)).filter((r) => r.endsWith('.md'));
const historias = () => markdown(HISTORIAS).filter((r) => basename(r).startsWith('HU'));
const unidades = () => markdown(UNIDADES).filter((r) => basename(r).startsWith('UT-'));
const nombrados = (rutas, revisar) => rutas.flatMap((ruta) => revisar(ruta).map((p) => `${ruta.slice(raiz.length + 1).replaceAll('\\', '/')}: ${p}`));

describe('redacción de las historias y sus unidades', () => {
  it('cada historia cumple el formato', () => {
    assert.deepEqual(nombrados(historias(), (r) => problemasDeHistoria(leer(r))), []);
  });

  it('cada unidad cumple el formato', () => {
    assert.deepEqual(nombrados(unidades(), (r) => problemasDeUnidad(leer(r), basename(r, '.md'))), []);
  });

  it('cada carpeta de unidades tiene su índice completo', () => {
    const carpetas = [...new Set(unidades().map(dirname))];
    assert.deepEqual(nombrados(carpetas.map((c) => join(c, 'README.md')), (indice) => (existsSync(indice)
      ? problemasDeIndice(leer(indice), unidades().filter((u) => dirname(u) === dirname(indice)).map((u) => basename(u)))
      : ['no existe'])), []);
  });

  it('toda prueba citada como evidencia existe y contiene pruebas', () => {
    const { clases, existentes } = pruebasDelRepositorio();
    assert.ok(clases.size > 50 && existentes.size > 40, `encontradas: ${clases.size} y ${existentes.size}`);

    assert.deepEqual(nombrados([...historias(), ...unidades()],
      (r) => evidenciaFalsa(textoDeEvidencia(leer(r)), clases, existentes)), []);
  });

  it('cada verificación de seguridad trae su tabla, y una historia hecha no oculta pendientes', () => {
    const fichas = unidades().filter((r) => /-SEG-\d+\.md$/.test(r))
      // * La primera auditoría de la plantilla remite al informe en vez de repetir la tabla.
      .filter((r) => !r.endsWith('UT-HUI-BASE-SEG-01.md'));

    assert.deepEqual(nombrados(fichas, (ficha) => {
      const nombre = basename(dirname(dirname(ficha)));
      const historia = join(HISTORIAS, `${nombre}.md`);
      const estado = existsSync(historia) ? /^\| HU-.*\|\s*([^|]+?)\s*\|$/m.exec(leer(historia))?.[1] : undefined;
      return estado ? problemasDeVerificacion(leer(ficha), estado) : [`no existe su historia ${nombre}.md`];
    }), []);
  });
});

describe('la revisión detecta los incumplimientos', () => {
  it('en una historia', () => {
    const mala = '| Id | Nombre corto de HU | Prioridad | PHU | Estado |\n| HU-01 | X | Alta |  | Hecha |\n'
      + '**Como:** a\n## Seguridad\n- algo\n## Criterios de aceptación\n- **CA01:** El sistema responde bien.\n';
    const problemas = problemasDeHistoria(mala).join(' | ');

    for (const esperado of ['**Quiero:**', 'Desarrollador', 'Datos sensibles', 'CA01 sin la forma', 'sin nota de Validación']) {
      assert.ok(problemas.includes(esperado), esperado);
    }
  });

  it('en una unidad con las secciones desordenadas', () => {
    const texto = `| **Código** | \`UT-X\` |\n| **Nombre** | n |\n| **Historia** | h |\n| **Depende de** | — |\n${
      [...ORDEN.slice(0, 4), ...ORDEN.slice(5), 'Seguridad'].map((t) => `## ${t}\nArchivos esperados\n1. paso\n`).join('')}`;

    assert.deepEqual(problemasDeUnidad(texto, 'UT-X'), ['secciones en otro orden']);
  });

  it('en un índice incompleto', () => {
    assert.ok(problemasDeIndice('## Seguridad\nx\n', ['UT-X.md']).includes('no está en el índice: UT-X.md'));
  });

  it('cuando la evidencia citada no existe o no prueba nada', () => {
    const clases = new Map([['UnoTest', 3], ['BaseTest', 0]]);
    const texto = '> **Validación:** `UnoTest`, `BaseTest`, `InventadaTest.metodo` y `e2e/nada.spec.ts`.';

    assert.deepEqual(evidenciaFalsa(textoDeEvidencia(texto), clases, new Set(['sesiones.spec.ts'])), [
      'cita InventadaTest, que no existe', 'cita BaseTest, que no contiene pruebas', 'cita e2e/nada.spec.ts, que no existe']);
  });

  it('en una verificación que no puede cerrar la historia', () => {
    const filas = Array.from({ length: 10 }, (_, i) => `| A${String(i + 1).padStart(2, '0')} | Cumple | prueba |`);
    const ficha = (extra) => `## Resultado de la verificación\n${[...filas, extra].join('\n')}\n`;

    assert.deepEqual(problemasDeVerificacion(ficha('| API1 | No cumple | falla |'), 'Hecha'), ['Hecha con un «No cumple»']);
    assert.equal(problemasDeVerificacion(ficha('| STORAGE | No verificado | falta |'), 'Hecha').length, 1);
    assert.deepEqual(problemasDeVerificacion(
      ficha('| STORAGE | No verificado | falta |\n**Riesgo aceptado por Ana el 2026-01-02.**'), 'Hecha'), []);
    assert.deepEqual(problemasDeVerificacion(ficha('| STORAGE | No verificado | falta |'), 'En progreso'), []);
  });
});
