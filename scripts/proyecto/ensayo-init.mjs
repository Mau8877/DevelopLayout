#!/usr/bin/env node
// Comprueba que de la plantilla sale un proyecto que funciona: la copia a una
// carpeta temporal, la inicializa y corre lo que correría su primer Pull Request.
//
//   pnpm test:init                    todo (necesita Docker, JDK 21, Flutter y red)
//   pnpm test:init --solo-herencia    solo inicializar y revisar lo heredado (segundos)
//   --sin-mobile                      sin Flutter
//   --conservar                       no borra la copia al terminar
//
// * Solo en la plantilla: `project:init` quita este comando y su trabajo del CI.
// * No toca esta carpeta ni lee ningún `.env`: la copia crea los suyos.

import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PROYECTO = {
  nombre: 'Proyecto de Ensayo', slug: 'proyecto-ensayo', paquete: 'com.ensayo', titular: 'Equipo de Ensayo S.R.L.',
};

/**
 * Lo que un proyecto recién creado no debe traer de la plantilla.
 * `leer(ruta)` devuelve el texto del archivo del proyecto.
 */
export function problemasDeHerencia(leer, nombre = PROYECTO.nombre, titular = PROYECTO.titular) {
  const problemas = [];
  const revisar = (mal, descripcion) => mal && problemas.push(descripcion);

  const licencia = leer('LICENSE');
  revisar(!licencia.includes(titular) || licencia.includes('Mau8877') || !licencia.includes('Permission is hereby granted'),
    'LICENSE no es una MIT a nombre del titular del proyecto');
  revisar(!leer('LICENSE-PLANTILLA').includes('Mau8877'), 'falta el aviso MIT de la plantilla en LICENSE-PLANTILLA');
  revisar(leer('.gitleaksignore').split(/\r?\n/).some((l) => l.trim() && !l.startsWith('#')),
    '.gitleaksignore conserva excepciones de la plantilla');
  for (const ruta of ['README.md', '.claude/CLAUDE.md']) {
    const texto = leer(ruta);
    revisar(texto.includes('plantilla:descripcion') || /Plantilla base/.test(texto), `${ruta} se presenta como la plantilla`);
    revisar(!texto.includes(nombre), `${ruta} no nombra el proyecto`);
  }
  revisar(!leer('docs/seguridad/AUDITORIA_OWASP.md').includes('todavía no está auditado'),
    'la auditoría no avisa de que es heredada');
  for (const ruta of ['projects/mobile/pubspec.yaml', 'projects/mobile/web/index.html', 'projects/mobile/web/manifest.json']) {
    revisar(leer(ruta).includes('A new Flutter project'), `${ruta} conserva la descripción de ejemplo de Flutter`);
  }
  const ci = leer('.github/workflows/ci.yml');
  revisar(/plantilla:solo|^ {2}inicializacion:|ensayo-init|outputs\.inicializacion/m.test(ci),
    'el CI conserva el trabajo que solo vale en la plantilla');
  revisar(leer('package.json').includes('"test:init"'), 'package.json conserva el comando de la plantilla');
  return problemas;
}

function correr(descripcion, comando, cwd, env = {}) {
  console.log(`\n▶ ${descripcion}\n  ${comando}`);
  // * `shell` porque pnpm, flutter y mvnw son scripts en Windows. Los comandos son fijos.
  const r = spawnSync(comando, { cwd, shell: true, stdio: 'inherit', env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error(`falló: ${descripcion}`);
}

function git(cwd, ...args) {
  const r = spawnSync('git', ['-c', 'user.name=Ensayo', '-c', 'user.email=ensayo@example.invalid', ...args],
    { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`git ${args[0]}: ${r.stderr}`);
  return r.stdout;
}

/** Copia lo que git versionaría (sin ignorados: ni `.env` ni dependencias). */
function copiarPlantilla(origen, destino) {
  const archivos = git(origen, 'ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter(Boolean);
  for (const ruta of archivos) {
    if (!existsSync(join(origen, ruta))) continue;
    mkdirSync(dirname(join(destino, ruta)), { recursive: true });
    copyFileSync(join(origen, ruta), join(destino, ruta));
  }
}

function guardar(cwd, mensaje) {
  git(cwd, 'add', '-A');
  git(cwd, 'commit', '-q', '--no-verify', '-m', mensaje);
}

function comprobarProyecto(copia, { mobile }) {
  const backend = join(copia, 'projects/backend');
  const web = join(copia, 'projects/frontend');
  const app = join(copia, 'projects/mobile');
  // * En Windows va con la ruta completa: según la configuración, `cmd` no busca en la carpeta actual.
  const mvn = process.env.MVN || (process.platform === 'win32' ? `"${join(backend, 'mvnw.cmd')}"` : './mvnw');

  correr('Instalación con el lockfile congelado', 'pnpm install --frozen-lockfile', copia);
  correr('Tipos del contrato', 'pnpm openapi:types', copia);
  correr('Los tipos coinciden con el contrato renombrado',
    'git diff --exit-code -- projects/frontend/src/shared/api/schema.d.ts', copia);

  correr('Crear los .env', 'pnpm setup:env', copia);
  for (const ruta of ['.env', 'projects/backend/.env']) {
    const texto = readFileSync(join(copia, ruta), 'utf8');
    writeFileSync(join(copia, ruta), texto.replace(/^INITIAL_ADMIN_EMAIL=.*$/m, 'INITIAL_ADMIN_EMAIL=admin@ensayo.test'));
  }
  correr('Los .env están completos', 'pnpm setup:env:check', copia);
  correr('Compose de desarrollo válido', 'docker compose -f docker-compose.yml config --quiet', copia);
  correr('Compose de producción válido', 'docker compose -f docker-compose.prod.yml config --quiet', copia, {
    TLS_CERT_DIR: tmpdir(), CORS_ALLOWED_ORIGINS: 'https://ensayo.test', SPRING_MAIL_HOST: 'smtp.invalid',
    MAIL_FROM: 'no-reply@ensayo.test', APP_FRONTEND_BASE_URL: 'https://ensayo.test', MINIO_IMAGE: 'ensayo/minio:fijo',
    APP_VERSION: 'ensayo', ALERT_EMAIL_TO: 'alertas@ensayo.test',
  });

  correr('Pruebas de scripts', 'node --test "scripts/**/*.test.mjs"', copia);
  correr('Web: lint', 'pnpm lint', web);
  correr('Web: pruebas', 'pnpm test', web);
  correr('Web: compilación', 'pnpm build', web);
  correr('Backend: checkstyle', `${mvn} -B -q checkstyle:check`, backend);
  correr('Backend: pruebas', `${mvn} -B test`, backend);
  if (mobile) {
    correr('Mobile: dependencias', 'flutter pub get', app);
    correr('Mobile: análisis', 'flutter analyze', app);
    correr('Mobile: pruebas', 'flutter test', app);
  }

  const sucio = git(copia, 'status', '--porcelain').trim();
  if (sucio) throw new Error(`las comprobaciones dejaron archivos modificados:\n${sucio}`);
}

function main(argumentos) {
  const conocidos = ['--solo-herencia', '--sin-mobile', '--conservar'];
  const raro = argumentos.find((a) => a !== '--' && !conocidos.includes(a));
  if (raro) throw new Error(`argumento desconocido: ${raro}`);

  const origen = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const pom = readFileSync(join(origen, 'projects/backend/pom.xml'), 'utf8');
  if (!pom.includes('<groupId>com.example</groupId>')) {
    console.log('Este proyecto ya está inicializado: no hay nada que ensayar.');
    return;
  }

  const base = mkdtempSync(join(tmpdir(), 'ensayo-'));
  const copia = join(base, PROYECTO.slug);
  try {
    mkdirSync(copia);
    copiarPlantilla(origen, copia);
    git(copia, 'init', '-q', '-b', 'main');
    guardar(copia, 'chore[REPO]: Copiar la plantilla');
    correr('Inicializar el proyecto',
      `node scripts/proyecto/init-project.mjs --nombre "${PROYECTO.nombre}" --slug ${PROYECTO.slug} --paquete ${PROYECTO.paquete} --titular "${PROYECTO.titular}"`,
      copia);

    const problemas = problemasDeHerencia((ruta) => readFileSync(join(copia, ruta), 'utf8'));
    if (problemas.length) throw new Error(`el proyecto nuevo hereda lo que no debe:\n  ${problemas.join('\n  ')}`);
    console.log('\n✔ el proyecto nuevo no hereda nada de lo que solo vale para la plantilla');
    guardar(copia, 'chore[REPO]: Inicializar el proyecto');

    if (!argumentos.includes('--solo-herencia')) {
      comprobarProyecto(copia, { mobile: !argumentos.includes('--sin-mobile') });
    }
    console.log('\n✔ inicialización verificada');
  } finally {
    if (argumentos.includes('--conservar')) console.log(`Copia conservada en ${copia}`);
    else rmSync(base, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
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
