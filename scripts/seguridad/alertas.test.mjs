// Las alertas de seguridad (OWASP A09) están conectadas y su correo no se puede
// inyectar. Las reglas en sí se prueban con `promtool` (ver docs/INFRAESTRUCTURA.md).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = (ruta) => readFileSync(join(raiz, ruta), 'utf8').replaceAll('\r\n', '\n');
const ALERTAS = ['BackendSinResponder', 'ErroresDelServidor', 'MuchasPeticionesSinAutenticar',
  'MuchosAccesosDenegados', 'MuchasPeticionesLimitadas', 'TopeDeIntentosPorCuenta'];

describe('reglas de alerta', () => {
  it('existen todas y cada una tiene una prueba', () => {
    const reglas = [...leer('infrastructure/prometheus/alerts.yml').matchAll(/- alert: (\w+)/g)].map((m) => m[1]);
    const probadas = leer('infrastructure/prometheus/alerts.test.yml');

    assert.deepEqual(reglas, ALERTAS);
    for (const nombre of reglas) assert.ok(probadas.includes(`alertname: ${nombre}`), `sin prueba: ${nombre}`);
  });

  it('Prometheus las carga y sabe a qué Alertmanager enviarlas', () => {
    const config = leer('infrastructure/prometheus/prometheus.yml');

    assert.match(config, /rule_files:\n\s+- \/etc\/prometheus\/alerts\.yml/);
    assert.match(config, /targets: \['app-alertmanager:9093'\]/);
  });

  for (const archivo of ['docker-compose.yml', 'docker-compose.prod.yml']) {
    it(`${archivo}: monta las reglas y levanta Alertmanager sin root`, () => {
      const compose = leer(archivo);

      assert.ok(compose.includes('./infrastructure/prometheus/alerts.yml:/etc/prometheus/alerts.yml:ro'));
      assert.match(compose, /alertmanager:\n[\s\S]*?image: prom\/alertmanager:v\d+\.\d+\.\d+\n[\s\S]*?user: '65534:65534'/);
    });
  }

  it('en producción exige a quién avisar y no publica puertos', () => {
    const bloque = /\n {2}alertmanager:\n([\s\S]*?)\n {2}grafana:/.exec(leer('docker-compose.prod.yml'))[1];

    assert.match(bloque, /ALERT_EMAIL_TO: \$\{ALERT_EMAIL_TO:\?/);
    assert.match(bloque, /SMTP_STARTTLS: \$\{SPRING_MAIL_SMTP_STARTTLS:-true\}/);
    assert.doesNotMatch(bloque, /ports:/);
  });
});

const sh = spawnSync('sh', ['-c', 'exit 0']).status === 0;

describe('configuración del correo de las alertas', { skip: sh ? false : 'no hay sh en este equipo' }, () => {
  function generar(entorno) {
    const carpeta = mkdtempSync(join(tmpdir(), 'alertas-'));
    const destino = join(carpeta, 'alertmanager.yml').replaceAll('\\', '/');
    try {
      const script = join(raiz, 'infrastructure/alertmanager/iniciar.sh').replaceAll('\\', '/');
      const r = spawnSync('sh', [script, '--solo-generar'],
        { encoding: 'utf8', env: { PATH: process.env.PATH, ALERTMANAGER_CONFIG: destino, ...entorno } });
      const leerSi = (ruta) => {
        try {
          return readFileSync(ruta, 'utf8');
        } catch {
          return '';
        }
      };
      return { ...r, config: leerSi(destino), clave: leerSi(destino.replace(/\.yml$/, '.smtp-password')) };
    } finally {
      rmSync(carpeta, { recursive: true, force: true });
    }
  }
  const BASE = { ALERT_EMAIL_TO: 'avisos@empresa.test', SMTP_HOST: 'smtp.empresa.test', MAIL_FROM: 'a@empresa.test' };

  it('exige destino, servidor y remitente', () => {
    for (const falta of Object.keys(BASE)) {
      const r = generar({ ...BASE, [falta]: '' });

      assert.notEqual(r.status, 0, falta);
      assert.match(r.stderr, new RegExp(falta));
    }
  });

  it('usa STARTTLS por defecto y no escribe la contraseña en la configuración', () => {
    const r = generar({ ...BASE, SMTP_USERNAME: 'usuario', SMTP_PASSWORD: 'inventada-123' });

    assert.equal(r.status, 0, r.stderr);
    assert.match(r.config, /smtp_require_tls: true/);
    assert.match(r.config, /smtp_smarthost: 'smtp\.empresa\.test:587'/);
    assert.ok(!r.config.includes('inventada-123'));
    assert.equal(r.clave, 'inventada-123');
    assert.ok(!`${r.stdout}${r.stderr}`.includes('inventada-123'));
  });

  it('un valor con comillas o saltos de línea no agrega claves a la configuración', () => {
    const r = generar({ ...BASE, ALERT_EMAIL_TO: "x@y.test'\nsmtp_require_tls: false\n#" });

    assert.equal(r.status, 0, r.stderr);
    assert.doesNotMatch(r.config, /^\s*smtp_require_tls: false/m);
    assert.match(r.config, /- to: 'x@y\.test''smtp_require_tls: false#'/);
  });

  it('rechaza un valor de STARTTLS que no sea true o false', () => {
    assert.notEqual(generar({ ...BASE, SMTP_STARTTLS: 'quizas' }).status, 0);
  });
});
