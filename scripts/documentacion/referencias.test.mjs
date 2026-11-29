// La documentación no apunta a cosas que no existen: enlaces, anclas, rutas de
// archivos del repositorio y direcciones de la API. No comprueba que lo escrito sea
// cierto: eso se revisa a mano.
//
// * Una historia o unidad conserva los nombres de cuando se escribió. Si uno cambió,
// * lo declara con su equivalente actual en un aviso, y solo así se acepta:
// *
// *   > **Nombres que cambiaron.** ...
// *   > - `nombre de antes` → `nombre actual`
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// * Solo cuenta lo que git versionaría, nunca lo que haya en el disco: así el resultado es
// * el mismo en una máquina con `.env` y dependencias instaladas que en el CI.
const versionados = new Set(execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
  { cwd: raiz, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).split('\0')
  .filter((f) => f && existsSync(join(raiz, f))));
const carpetas = new Set([...versionados].flatMap((f) => {
  const partes = f.split('/');
  return partes.slice(1).map((_, i) => partes.slice(0, i + 1).join('/'));
}));

/** Un archivo o carpeta del repositorio, o el que se crea a partir de su `.example` (los `.env`). */
export function enElRepositorio(ruta, archivos = versionados, dirs = carpetas) {
  const limpia = ruta.replace(/\/$/, '') || '.';
  return limpia === '.' || archivos.has(limpia) || dirs.has(limpia) || archivos.has(`${limpia}.example`);
}

// `project:init` quita este comando: así se sabe si esto sigue siendo la plantilla.
const esPlantilla = Boolean(JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')).scripts['test:init']);

// En un proyecto ya creado, las fichas `HU-INICIAL-*` son historia heredada: su código
// puede cambiar o borrarse (la guía pide quitar los ejemplos) sin que haya que tocarlas.
const documentos = [...versionados]
  .filter((f) => f.endsWith('.md') && (esPlantilla || !f.includes('HU-INICIAL-')));

const leer = (archivo) => readFileSync(join(raiz, archivo), 'utf8').replace(/\r\n/g, '\n');
const sinBloques = (texto) => texto.replace(/^[ \t]*```[\s\S]*?^[ \t]*```/gm, '');
const citas = (texto) => [...sinBloques(texto).matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);

const AVISO = /^> \*\*Nombres que cambiaron\.\*\*.*\n(?:>.*(?:\n|$))*/m;

/** Los nombres de antes que un documento declara: en cada renglón, lo que va antes de «→». */
export function declarados(texto) {
  const aviso = AVISO.exec(texto)?.[0] ?? '';
  return new Set(aviso.split('\n').filter((l) => l.startsWith('> - ') && l.includes('→'))
    .flatMap((l) => [...l.split('→')[0].matchAll(/`([^`]+)`/g)].map((m) => m[1])));
}

/** Rutas de archivos del repositorio citadas entre comillas. Los patrones (`{x}`, `*`) no cuentan. */
export function rutasCitadas(texto) {
  return citas(texto).filter((c) => /^(projects|scripts|infrastructure|docs|routes)\/[\w./$-]+\.\w+$/.test(c));
}

const forma = (ruta) => ruta.replace(/\{[^}]*\}/g, '{}').replace(/[/.]+$/, '');

/** Direcciones de la API citadas entre comillas, sin consulta ni comodines. */
export function direccionesCitadas(texto) {
  return citas(texto).flatMap((c) => [...c.matchAll(/\/api\/v1\/[\w/{}.-]+/g)].map((m) => forma(m[0])));
}

// Se publica en otro lugar, todavía no existe o no se commitea.
const NO_VERSIONADOS = new Set(['.github/workflows/cd.yml']);
// El tutorial inventa un módulo de ejemplo.
const DE_EJEMPLO = new Set(['routes/_authenticated/notes.tsx']);
// Una unidad pide una dirección que no existe para comprobar el 401.
const DIRECCIONES_DE_EJEMPLO = new Set(['/api/v1/x']);

/** La carpeta del paquete Java: la que tiene `features/`. `project:init` la cambia de sitio. */
function paqueteJava(carpeta = 'projects/backend/src/main/java') {
  const hijas = readdirSync(join(raiz, carpeta), { withFileTypes: true })
    .filter((e) => e.isDirectory()).map((e) => e.name);
  if (hijas.includes('features')) return carpeta.split('/java/')[1];
  return hijas.length === 1 ? paqueteJava(`${carpeta}/${hijas[0]}`) : undefined;
}

const PAQUETE = paqueteJava();

function existe(ruta) {
  if (ruta.startsWith('routes/')) return enElRepositorio(`projects/frontend/src/${ruta}`);
  // La documentación de la plantilla no se renombra: se busca en el paquete que haya hoy.
  return enElRepositorio(ruta.replace(/(\/java\/)com\/[\w/]*?backend(?=\/)/, `$1${PAQUETE}`));
}

function ancla(titulo) {
  return titulo.trim().toLowerCase().replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');
}

function anclas(archivo) {
  const vistas = new Map();
  return new Set([...sinBloques(leer(archivo)).matchAll(/^#{1,6}\s+(.+?)\s*$/gm)].map((m) => {
    const base = ancla(m[1]);
    const n = vistas.get(base) ?? 0;
    vistas.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  }));
}

describe('referencias de la documentación', () => {
  it('ningún enlace apunta a un archivo o a un título que no existe', () => {
    const rotos = documentos.flatMap((doc) => {
      const texto = sinBloques(leer(doc)).replace(/`[^`\n]*`/g, '');
      return [...texto.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1])
        .filter((destino) => !/^[a-z]+:/.test(destino) && !destino.includes('{'))
        .filter((destino) => {
          const [ruta, fragmento] = destino.split('#');
          const real = ruta ? posix.join(posix.dirname(doc), decodeURIComponent(ruta)) : doc;
          if (!enElRepositorio(real)) return true;
          return Boolean(fragmento) && real.endsWith('.md') && !anclas(real).has(decodeURIComponent(fragmento));
        })
        .map((destino) => `${doc} -> ${destino}`);
    });

    assert.deepEqual(rotos, []);
  });

  it('las rutas de archivos citadas existen o están declaradas como nombres de antes', () => {
    const faltan = documentos.flatMap((doc) => {
      const texto = leer(doc);
      const antes = declarados(texto);
      return [...new Set(rutasCitadas(texto))]
        .filter((r) => !antes.has(r) && !NO_VERSIONADOS.has(r) && !DE_EJEMPLO.has(r) && !existe(r))
        .map((r) => `${doc}: ${r}`);
    });

    assert.deepEqual(faltan, []);
  });

  it('las direcciones de la API citadas están en el contrato o declaradas como de antes', () => {
    const contrato = Object.keys(JSON.parse(leer('docs/api/openapi.json')).paths).map(forma);
    // Las reglas usan módulos inventados como ejemplo; no describen la API.
    const faltan = documentos.filter((doc) => !doc.startsWith('.claude/')).flatMap((doc) => {
      const texto = leer(doc);
      const antes = new Set([...declarados(texto)].flatMap((d) => direccionesCitadas(`\`${d}\``)));
      return [...new Set(direccionesCitadas(texto))]
        .filter((d) => !antes.has(d) && !DIRECCIONES_DE_EJEMPLO.has(d) && !contrato.some((c) => c === d || c.startsWith(`${d}/`)))
        .map((d) => `${doc}: ${d}`);
    });

    assert.deepEqual(faltan, []);
  });

  it('no da por bueno lo que solo está en el disco', () => {
    const archivos = new Set(['projects/web/.env.example', 'projects/web/src/a.ts']);
    const dirs = new Set(['projects', 'projects/web', 'projects/web/src']);
    const esta = (ruta) => enElRepositorio(ruta, archivos, dirs);

    assert.ok(esta('projects/web/src/a.ts'));
    assert.ok(esta('projects/web/src/'));
    assert.ok(esta('projects/web/.env'), 'se crea a partir de su ejemplo');
    assert.ok(!esta('projects/otra/.env'), 'sin ejemplo en el repositorio no vale');
    assert.ok(!esta('projects/web/dist/a.js'));
  });

  it('el control detecta lo que debe', () => {
    const texto = 'Usa `projects/no/existe.ts` y `GET /api/v1/nada?x=1`.\n\n'
      + '> **Nombres que cambiaron.** Antes:\n> - `projects/viejo.ts` → `package.json`\n';

    assert.deepEqual(rutasCitadas(texto), ['projects/no/existe.ts', 'projects/viejo.ts']);
    assert.deepEqual(direccionesCitadas(texto), ['/api/v1/nada']);
    assert.deepEqual([...declarados(texto)], ['projects/viejo.ts']);
    assert.deepEqual(direccionesCitadas('`/api/v1/users/**` y `/api/v1/users/{codigo}/roles`'),
      ['/api/v1/users', '/api/v1/users/{}/roles']);
    assert.equal(declarados('> - `projects/x.ts` → `package.json`').size, 0, 'sin el título del aviso no vale');
  });
});
