#!/usr/bin/env node
// Vulnerabilidades conocidas en todo lo que interviene en la compilación (OWASP A03), que
// Trivy sobre el repositorio no ve: las dependencias del APK y las de Gradle (Android),
// y las dependencias y los plugins de Maven.
//
//   pnpm audit:build                  todo (Docker, JDK 21, Android SDK y red)
//   pnpm audit:build --sin-android    solo Maven
//
// Falla ante un hallazgo ALTO o CRÍTICO en:
//   - lo que se entrega (APK y dependencias del backend),
//   - los plugins de Maven que este proyecto ejecuta,
//   - las herramientas de Android, salvo los anotados en dependencias-aceptadas.json.
// Los plugins que Spring Boot declara y aquí nunca se ejecutan solo se informan.
//
// * Cada corrida incluye un control: una librería que se sabe vulnerable. Si no aparece,
// * el análisis no funciona y un «sin hallazgos» no valdría nada.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const IMAGEN_TRIVY =
  'aquasec/trivy:0.76.2@sha256:8f6bb947dbc528902e11f2f5be52f7b519f6a39d5d148f41166f2040499768fb';

/** Los que corren al compilar, probar, revisar o levantar el backend (local, CI y Docker). */
export const PLUGINS_EJECUTADOS = [
  'maven-clean-plugin', 'maven-resources-plugin', 'maven-compiler-plugin', 'maven-surefire-plugin',
  'maven-jar-plugin', 'spring-boot-maven-plugin', 'maven-checkstyle-plugin',
];

const CONTROL = 'org.apache.logging.log4j:log4j-core:2.14.1';
const GRAVES = ['HIGH', 'CRITICAL'];
const ALCANCES = new Set(['compile', 'runtime', 'test', 'provided', 'system']);

/** `grupo:artefacto:tipo[:clasificador]:versión[:alcance]` -> `grupo:artefacto:versión`. */
function coordenada(texto) {
  const partes = texto.split(':');
  if (ALCANCES.has(partes.at(-1))) partes.pop();
  return `${partes[0]}:${partes[1]}:${partes.at(-1)}`;
}

/** Líneas de `dependency:list` y `dependency:resolve-plugins`, con su sangría. */
function lineasDeMaven(texto) {
  return texto.split(/\r?\n/).flatMap((linea) => {
    const m = /^( +)([\w.-]+(?::[\w.-]+){3,5})/.exec(linea);
    return m ? [{ sangria: m[1].length, coordenada: coordenada(m[2]) }] : [];
  });
}

export const dependenciasDeMaven = (texto) => [...new Set(lineasDeMaven(texto).map((l) => l.coordenada))];

/** Qué librerías trae cada plugin: Map `artefacto del plugin` -> Set de coordenadas. */
export function plugins(texto) {
  const mapa = new Map();
  let actual;
  for (const { sangria, coordenada: c } of lineasDeMaven(texto)) {
    if (sangria <= 3) {
      actual = c.split(':')[1];
      if (!mapa.has(actual)) mapa.set(actual, new Set());
    } else if (actual) {
      mapa.get(actual).add(c);
    }
  }
  return mapa;
}

export function sbom(coordenadas) {
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    version: 1,
    components: [...coordenadas].sort().map((c) => {
      const [group, name, version] = c.split(':');
      const purl = `pkg:maven/${group}/${name}@${version}`;
      return { type: 'library', group, name, version, purl, 'bom-ref': purl };
    }),
  };
}

/** Informe JSON de Trivy -> [{ paquete: `grupo:artefacto:versión`, id, severidad, arreglo }]. */
export function hallazgos(informe) {
  return (informe.Results ?? []).flatMap((r) => r.Vulnerabilities ?? []).map((v) => ({
    paquete: `${v.PkgName}:${v.InstalledVersion}`, id: v.VulnerabilityID, severidad: v.Severity,
    arreglo: v.FixedVersion ?? '',
  }));
}

export const clave = (h) => `${h.paquete} ${h.id}`;

/** Sin el hallazgo de la librería de control, un «sin hallazgos» no valdría nada. */
export function exigirControl(lista) {
  if (!lista.some((h) => GRAVES.includes(h.severidad))) {
    throw new Error('el control no apareció: el análisis no está funcionando');
  }
}

/**
 * Separa lo que hace fallar de lo que solo se informa.
 * `grupos`: { app, deps, android, maven } con hallazgos; `arbol`: el de `plugins()`.
 */
export function evaluar(grupos, arbol, aceptados) {
  const ejecutadas = new Set(PLUGINS_EJECUTADOS.flatMap((p) => [...(arbol.get(p) ?? [])]));
  const graves = (lista) => lista.filter((h) => GRAVES.includes(h.severidad));
  const bloqueantes = [
    ...graves(grupos.app).map((h) => ({ ...h, donde: 'APK' })),
    ...graves(grupos.deps).map((h) => ({ ...h, donde: 'dependencias del backend' })),
    ...graves(grupos.maven).filter((h) => ejecutadas.has(h.paquete)).map((h) => ({ ...h, donde: 'plugin de Maven que se ejecuta' })),
    ...graves(grupos.android).filter((h) => !aceptados.includes(clave(h))).map((h) => ({ ...h, donde: 'herramientas de Android' })),
  ];
  const sobran = aceptados.filter((a) => !grupos.android.some((h) => clave(h) === a));
  return { bloqueantes, sobran };
}

function correr(comando, argumentos, opciones = {}) {
  const r = spawnSync(comando, argumentos, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opciones });
  if (r.status !== 0) {
    throw new Error(`falló ${argumentos.slice(0, 3).join(' ')}: ${`${r.stdout}\n${r.stderr}`.trim().slice(-1200)}`);
  }
}

/** `mvnw` y `gradlew` son scripts: en Windows necesitan la consola y la ruta completa entre comillas. */
function script(carpeta, nombre, argumentos) {
  const windows = process.platform === 'win32';
  const ruta = join(carpeta, windows ? `${nombre}.${nombre === 'mvnw' ? 'cmd' : 'bat'}` : nombre);
  const comando = nombre === 'mvnw' && process.env.MVN ? process.env.MVN : `"${ruta}"`;
  correr([comando, ...argumentos.map((a) => `"${a}"`)].join(' '), [], { cwd: carpeta, shell: true });
}

function recoger(raiz, trabajo, conAndroid) {
  const backend = join(raiz, 'projects/backend');
  const deps = join(trabajo, 'maven-deps.txt');
  const arbol = join(trabajo, 'maven-plugins.txt');
  console.log('· Maven: dependencias y plugins');
  script(backend, 'mvnw', ['-B', '-q', 'dependency:list', `-DoutputFile=${deps}`]);
  script(backend, 'mvnw', ['-B', '-q', 'dependency:resolve-plugins', `-DoutputFile=${arbol}`]);
  const textoPlugins = readFileSync(arbol, 'utf8');
  const grupos = { app: [], android: [], deps: dependenciasDeMaven(readFileSync(deps, 'utf8')),
    maven: dependenciasDeMaven(textoPlugins) };

  if (conAndroid) {
    const android = join(raiz, 'projects/mobile/android');
    if (!existsSync(join(android, 'local.properties'))) {
      throw new Error('falta android/local.properties: compila la app una vez (flutter build apk --debug) o usa --sin-android');
    }
    console.log('· Gradle: lo que va en el APK y lo que lo compila');
    script(android, 'gradlew', ['-q', '--no-configuration-cache', '-I', join(raiz, 'scripts/seguridad/volcar-dependencias.gradle'),
      `-DsalidaDependencias=${join(trabajo, 'gradle')}`, 'volcarDependencias']);
    const lineas = readdirSync(trabajo).filter((f) => f.startsWith('gradle.'))
      .flatMap((f) => readFileSync(join(trabajo, f), 'utf8').split(/\r?\n/)).filter(Boolean).map((l) => l.split(' '));
    grupos.app = [...new Set(lineas.filter(([tipo]) => tipo === 'app').map(([, c]) => c))];
    grupos.android = [...new Set(lineas.filter(([tipo]) => tipo === 'plugin').map(([, c]) => c))];
    if (!grupos.app.length || !grupos.android.length) throw new Error('Gradle no entregó dependencias');
  }
  if (!grupos.deps.length || !grupos.maven.length) throw new Error('Maven no entregó dependencias');
  return { grupos, arbol: plugins(textoPlugins) };
}

function analizar(trabajo, nombre, coordenadas) {
  writeFileSync(join(trabajo, `${nombre}.cdx.json`), JSON.stringify(sbom(coordenadas)));
  correr('docker', ['run', '--rm', '-v', `${trabajo}:/s`, '-v', 'dependencias-trivy-cache:/root/.cache/trivy',
    IMAGEN_TRIVY, 'sbom', '--quiet', '--timeout', '30m', '--format', 'json', '--output', `/s/${nombre}.json`,
    `/s/${nombre}.cdx.json`]);
  return hallazgos(JSON.parse(readFileSync(join(trabajo, `${nombre}.json`), 'utf8')));
}

function main(argumentos) {
  const raro = argumentos.find((a) => a !== '--' && a !== '--sin-android');
  if (raro) throw new Error(`argumento desconocido: ${raro}`);
  const conAndroid = !argumentos.includes('--sin-android');
  const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const { aceptados } = JSON.parse(readFileSync(join(raiz, 'scripts/seguridad/dependencias-aceptadas.json'), 'utf8'));
  const trabajo = mkdtempSync(join(tmpdir(), 'dependencias-'));
  try {
    const { grupos, arbol } = recoger(raiz, trabajo, conAndroid);
    console.log('· Trivy');
    exigirControl(analizar(trabajo, 'control', [CONTROL]));
    const resultados = {};
    for (const [nombre, lista] of Object.entries(grupos)) {
      resultados[nombre] = lista.length ? analizar(trabajo, nombre, lista) : [];
      const graves = resultados[nombre].filter((h) => GRAVES.includes(h.severidad)).length;
      if (lista.length) console.log(`  ${nombre}: ${lista.length} librerías, ${resultados[nombre].length} hallazgos (${graves} altos o críticos)`);
    }
    const { bloqueantes, sobran } = evaluar(resultados, arbol, conAndroid ? aceptados : []);
    for (const s of sobran) console.log(`  ! ya no aparece, quítalo de dependencias-aceptadas.json: ${s}`);
    if (bloqueantes.length) {
      for (const h of bloqueantes) console.error(`  ✖ [${h.severidad}] ${h.donde}: ${clave(h)} (arreglo: ${h.arreglo || 'no hay'})`);
      throw new Error(`${bloqueantes.length} hallazgos altos o críticos sin resolver`);
    }
    console.log('\n✔ sin hallazgos altos o críticos pendientes en lo que se entrega ni en lo que se ejecuta');
  } finally {
    rmSync(trabajo, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`\n✖ ${error.message}`);
    process.exitCode = 1;
  }
}
