// Escaneo dinámico con OWASP ZAP sobre el stack DESECHABLE de la prueba de producción
// (`pnpm test:prod --zap`). No se apunta a otro destino: el escaneo activo envía
// ataques y modifica datos.
//
//   1. Pasivo, por el proxy (HTTPS): cabeceras, cookies y lo que se publica.
//   2. Activo, sobre la API (según docs/api/openapi.json) con sesión de administrador.
//      Va directo al backend: por el proxy, su límite de peticiones frenaría el escaneo.
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const IMAGEN_ZAP = 'ghcr.io/zaproxy/zaproxy:2.17.0';
const RIESGO = ['informativo', 'bajo', 'medio', 'alto'];

/** Alertas del informe JSON de ZAP, de mayor a menor riesgo. */
export function resumir(informe) {
  return (informe.site ?? [])
    .flatMap((sitio) => sitio.alerts ?? [])
    .map((a) => ({ id: a.pluginid, riesgo: Number(a.riskcode), nombre: a.alert, casos: a.instances?.length ?? 0,
      ejemplo: a.instances?.[0] ? `${a.instances[0].method} ${a.instances[0].uri}` : '' }))
    .sort((a, b) => b.riesgo - a.riesgo || a.nombre.localeCompare(b.nombre));
}

/** Opciones de ZAP para enviar una cabecera en todas las peticiones. */
export function cabeceras(lista) {
  return lista.flatMap(([nombre, valor], i) => [
    `-config replacer.full_list(${i}).description=c${i}`,
    `-config replacer.full_list(${i}).enabled=true`,
    `-config replacer.full_list(${i}).matchtype=REQ_HEADER`,
    `-config replacer.full_list(${i}).matchstr=${nombre}`,
    `-config 'replacer.full_list(${i}).replacement=${valor}'`,
  ]).join(' ');
}

function correr(red, carpeta, argumentos) {
  // * Códigos 0, 1 y 2: terminó (sin hallazgos, con fallos o con avisos). Otro: no escaneó.
  const r = spawnSync('docker', ['run', '--rm', '--network', red, '-v', `${carpeta}:/zap/wrk`, IMAGEN_ZAP, ...argumentos],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 30 * 60 * 1000 });
  if (![0, 1, 2].includes(r.status)) {
    // La salida puede incluir el token (descartable) en los argumentos: solo el final.
    throw new Error(`ZAP no terminó (código ${r.status}): ${(r.stderr || r.stdout || '').slice(-600)}`);
  }
  return r.stdout;
}

export function escanearConZap({ red, token, raiz, trabajo, informes }) {
  mkdirSync(trabajo, { recursive: true });
  chmodSync(trabajo, 0o777); // el usuario de ZAP escribe aquí sus informes
  const contrato = JSON.parse(readFileSync(join(raiz, 'docs/api/openapi.json'), 'utf8'));
  contrato.servers = [{ url: 'http://app-backend:8080' }];
  writeFileSync(join(trabajo, 'openapi.json'), JSON.stringify(contrato));

  const pasadas = [
    { nombre: 'pasivo-proxy', args: ['zap-baseline.py', '-t', 'https://app-proxy:8443', '-I', '-J', 'pasivo-proxy.json'] },
    { nombre: 'activo-api', args: ['zap-api-scan.py', '-t', 'openapi.json', '-f', 'openapi', '-I', '-J', 'activo-api.json',
      '-z', cabeceras([['Authorization', `Bearer ${token}`], ['X-Client-Type', 'mobile']])] },
  ];
  const resultado = {};
  for (const { nombre, args } of pasadas) {
    const salida = correr(red, trabajo, args);
    const totales = salida.split('\n').filter((l) => l.startsWith('FAIL-NEW:')).at(-1) ?? '';
    const alertas = resumir(JSON.parse(readFileSync(join(trabajo, `${nombre}.json`), 'utf8')));
    console.log(`  ${nombre}: ${totales}`);
    for (const a of alertas) console.log(`    [${RIESGO[a.riesgo]}] ${a.id} ${a.nombre} (${a.casos}) ${a.ejemplo}`);
    mkdirSync(informes, { recursive: true });
    copyFileSync(join(trabajo, `${nombre}.json`), join(informes, `${nombre}.json`));
    resultado[nombre] = alertas;
  }
  return resultado;
}
