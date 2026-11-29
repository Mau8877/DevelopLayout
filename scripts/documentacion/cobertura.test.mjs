// Que nada nuevo se quede sin su revisión de seguridad:
//   - toda historia con trabajo tiene su UT de seguridad, y su tabla cubre lo que toca;
//   - todo módulo de código tiene una historia (docs/MODULOS.md);
//   - todo código de error está documentado.
// Solo lee archivos. El formato lo revisa redaccion.test.mjs.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = (ruta) => readFileSync(ruta, 'utf8').replace(/^﻿/, '').replaceAll('\r\n', '\n');
const carpetas = (ruta) => (existsSync(ruta) ? readdirSync(ruta, { withFileTypes: true }) : [])
  .filter((e) => e.isDirectory()).map((e) => e.name);
const archivos = (ruta, patron) => (existsSync(ruta) ? readdirSync(ruta, { recursive: true }) : [])
  .map(String).filter((a) => patron.test(a)).map((a) => join(ruta, a));

/**
 * ! Lista CERRADA: las historias de la plantilla anteriores a la regla, cuya verificación es
 * ! la auditoría. No se le agrega ninguna historia nueva.
 */
const ANTERIORES_A_LA_REGLA = new Set(['Bitacora', 'CambiarPassword', 'Convenciones', 'Idiomas', 'Login', 'Logout',
  'OlvidePassword', 'PruebasNavegador', 'Refresh', 'Roles', 'Sesiones', 'SesionesAdmin', 'Usuarios']
  .map((n) => `HU-INICIAL-${n}`));

/** ! También cerrada: lo único que puede existir sin historia. */
const SIN_HISTORIA = new Set(['web/home', 'mobile/health']);

const API = Array.from({ length: 10 }, (_, i) => `API${i + 1}`);
const MASVS = ['STORAGE', 'CRYPTO', 'AUTH', 'NETWORK', 'PLATFORM', 'CODE', 'RESILIENCE', 'PRIVACY'];

export const estadoDe = (texto) => /^\| HU-.*\|\s*([^|]+?)\s*\|$/m.exec(texto)?.[1];

/** `historias`: [{ nombre, estado }]. `unidades`: Map nombre -> { capas, seguridad: texto | undefined }. */
export function historiasSinSeguridad(historias, unidades) {
  const problemas = [];
  for (const { nombre, estado } of historias) {
    if (ANTERIORES_A_LA_REGLA.has(nombre) || estado === 'Pendiente') continue;
    if (!unidades.get(nombre)?.seguridad) problemas.push(`${nombre} (${estado}) no tiene su UT de seguridad`);
  }
  const conocidas = new Set(historias.map((h) => h.nombre));
  for (const [nombre, { seguridad }] of unidades) {
    if (!conocidas.has(nombre)) problemas.push(`UnidadesTrabajo/${nombre} no tiene historia con ese nombre`);
    else if (!ANTERIORES_A_LA_REGLA.has(nombre) && !seguridad) problemas.push(`${nombre} tiene unidades y ninguna de seguridad`);
  }
  return [...new Set(problemas)];
}

/** La tabla cubre API Security si hay backend, y MASVS si hay mobile; cada «Cumple» cita algo. */
export function coberturaDeLaTabla(texto, capas) {
  const filas = new Map([...texto.matchAll(/^\| (A\d\d|API\d+|[A-Z]{4,10}) \| ([^|]+?) \| (.*?) \|$/gm)]
    .map((m) => [m[1], { estado: m[2], evidencia: m[3] }]));
  const exigidas = [...(capas.includes('UT-BACKEND') ? API : []), ...(capas.includes('UT-MOBILE') ? MASVS : [])];
  return [
    ...exigidas.filter((c) => !filas.has(c)).map((c) => `falta la fila ${c}`),
    // * Prueba, comando, archivo, criterio o enlace: algo que se pueda ir a mirar.
    ...[...filas].filter(([, f]) => f.estado === 'Cumple' && !/`[^`]+`|CA\d\d|\]\(/.test(f.evidencia))
      .map(([c]) => `${c}: «Cumple» sin citar una prueba, comando, archivo o criterio`),
  ];
}

/** Filas de la tabla de docs/MODULOS.md. */
export function registroDeModulos(texto) {
  return new Map([...texto.matchAll(/^\| (backend|web|mobile) \| `([\w-]+)` \| (.+) \|$/gm)].map((m) => [
    `${m[1]}/${m[2]}`,
    [...m[3].matchAll(/\]\(HistoriasDeUsuario\/([^)#]+)\.md\)/g)].map((h) => decodeURIComponent(h[1])),
  ]));
}

export function modulosSinHistoria(enCodigo, registro, historias, unidades) {
  const problemas = [];
  for (const modulo of enCodigo) {
    if (!registro.has(modulo)) {
      problemas.push(`el módulo ${modulo} no está en docs/MODULOS.md`);
      continue;
    }
    const suyas = registro.get(modulo);
    if (!suyas.length && !SIN_HISTORIA.has(modulo)) problemas.push(`el módulo ${modulo} no tiene historia`);
    for (const nombre of suyas) {
      const historia = historias.find((h) => h.nombre === nombre);
      if (!historia) problemas.push(`${modulo}: no existe la historia ${nombre}`);
      else if (historia.estado === 'Pendiente') problemas.push(`${modulo}: ya hay código y ${nombre} sigue «Pendiente»`);
      else if (!ANTERIORES_A_LA_REGLA.has(nombre) && !unidades.get(nombre)?.seguridad) {
        problemas.push(`${modulo}: ${nombre} no tiene UT de seguridad`);
      }
    }
  }
  for (const modulo of registro.keys()) {
    if (!enCodigo.includes(modulo)) problemas.push(`docs/MODULOS.md nombra ${modulo}, que no existe en el código`);
  }
  return problemas;
}

export function erroresSinDocumentar(codigo, documentos, indice) {
  const definidos = new Set(codigo.match(/ERR_[A-Z]+_\d{2}/g) ?? []);
  return [...definidos].sort().flatMap((e) => [
    ...(new RegExp(`^#{2,3} \`${e}\``, 'm').test(documentos) ? [] : [`${e} sin sección en docs/errors`]),
    ...(indice.includes(e) ? [] : [`${e} sin enlace en docs/errors/README.md`]),
  ]);
}

// ---------------------------------------------------------------- el repositorio
function repositorio() {
  const historias = archivos(join(raiz, 'docs/HistoriasDeUsuario'), /^HU.*\.md$/)
    .map((ruta) => ({ nombre: basename(ruta, '.md'), estado: estadoDe(leer(ruta)) }));
  const base = join(raiz, 'docs/UnidadesTrabajo');
  const unidades = new Map(carpetas(base).map((nombre) => {
    const ficha = archivos(join(base, nombre, 'UT-SEGURIDAD'), /-SEG-\d{2}\.md$/)[0];
    return [nombre, { capas: carpetas(join(base, nombre)), seguridad: ficha ? leer(ficha) : undefined }];
  }));
  return { historias, unidades };
}

function modulosEnCodigo() {
  const java = join(raiz, 'projects/backend/src/main/java');
  // * El paquete cambia con `project:init`: se busca la carpeta `features`.
  const features = readdirSync(java, { recursive: true, withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name === 'features').map((e) => join(e.parentPath, e.name));
  const de = (capa, ruta) => carpetas(ruta).map((m) => `${capa}/${m}`);
  return [
    ...features.flatMap((ruta) => de('backend', ruta)),
    ...de('web', join(raiz, 'projects/frontend/src/features')),
    ...de('mobile', join(raiz, 'projects/mobile/lib/features')),
  ].sort();
}

describe('ninguna historia ni módulo sin su revisión de seguridad', () => {
  const { historias, unidades } = repositorio();

  it('toda historia con trabajo tiene su UT de seguridad', () => {
    assert.ok(historias.length > 10);
    assert.deepEqual(historiasSinSeguridad(historias, unidades), []);
  });

  it('cada tabla cubre los estándares de las capas que toca y cita su evidencia', () => {
    const problemas = [...unidades].filter(([nombre, u]) => u.seguridad && nombre !== 'HU-INICIAL-Base')
      .flatMap(([nombre, u]) => coberturaDeLaTabla(u.seguridad, u.capas).map((p) => `${nombre}: ${p}`));

    assert.deepEqual(problemas, []);
  });

  it('todo módulo del código tiene una historia registrada', () => {
    const enCodigo = modulosEnCodigo();

    assert.ok(enCodigo.length >= 5, enCodigo.join(', '));
    assert.deepEqual(modulosSinHistoria(enCodigo, registroDeModulos(leer(join(raiz, 'docs/MODULOS.md'))), historias, unidades), []);
  });

  it('todo código de error está documentado y en el índice', () => {
    const codigo = archivos(join(raiz, 'projects/backend/src/main/java'), /\.java$/).map(leer).join('\n');
    const documentos = archivos(join(raiz, 'docs/errors'), /ERRORES_.*\.md$/).map(leer).join('\n');

    assert.deepEqual(erroresSinDocumentar(codigo, documentos, leer(join(raiz, 'docs/errors/README.md'))), []);
  });
});

describe('estos controles detectan lo que falta', () => {
  const historias = [{ nombre: 'HU01 - Pedidos', estado: 'En progreso' }, { nombre: 'HU02 - Idea', estado: 'Pendiente' }];

  it('una historia en marcha sin UT de seguridad, también una inicial nueva', () => {
    const problemas = historiasSinSeguridad([...historias, { nombre: 'HU-INICIAL-Nueva', estado: 'Hecha' }], new Map());

    assert.deepEqual(problemas, ['HU01 - Pedidos (En progreso) no tiene su UT de seguridad',
      'HU-INICIAL-Nueva (Hecha) no tiene su UT de seguridad']);
  });

  it('una tabla que omite lo que la historia toca o que dice «Cumple» sin nada que mirar', () => {
    const problemas = coberturaDeLaTabla('| A01 | Cumple | Se revisó y está bien |', ['UT-BACKEND', 'UT-MOBILE']);

    assert.ok(problemas.includes('falta la fila API1') && problemas.includes('falta la fila PRIVACY'));
    assert.ok(problemas.some((p) => p.startsWith('A01: «Cumple» sin citar')));
    assert.deepEqual(coberturaDeLaTabla('| A01 | Cumple | `NotaTest` |', ['UT-FRONTEND']), []);
  });

  it('un módulo sin registrar, sin historia o apoyado en una que sigue pendiente', () => {
    const registro = registroDeModulos('| backend | `pedidos` | [HU02](HistoriasDeUsuario/HU02%20-%20Idea.md) |\n'
      + '| web | `pedidos` | — porque sí |');

    assert.deepEqual(modulosSinHistoria(['backend/pedidos', 'mobile/pedidos', 'web/pedidos'], registro, historias, new Map()), [
      'backend/pedidos: ya hay código y HU02 - Idea sigue «Pendiente»',
      'el módulo mobile/pedidos no está en docs/MODULOS.md',
      'el módulo web/pedidos no tiene historia',
    ]);
  });

  it('un código de error sin documentar', () => {
    assert.deepEqual(erroresSinDocumentar('"ERR_PED_01"', '', ''),
      ['ERR_PED_01 sin sección en docs/errors', 'ERR_PED_01 sin enlace en docs/errors/README.md']);
  });
});
