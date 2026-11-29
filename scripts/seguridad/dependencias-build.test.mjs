// Lógica de `pnpm audit:build`: qué se lee de Maven y qué hace fallar la revisión.
// No usa Docker, Maven ni Gradle.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { clave, dependenciasDeMaven, evaluar, exigirControl, hallazgos, plugins, sbom } from './dependencias-build.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const ARBOL = [
  '',
  'The following plugins have been resolved:',
  '   org.apache.maven.plugins:maven-clean-plugin:maven-plugin:3.5.0:runtime',
  '      org.apache.maven.plugins:maven-clean-plugin:jar:3.5.0',
  '      org.codehaus.plexus:plexus-utils:jar:4.0.2',
  '   org.apache.maven.plugins:maven-site-plugin:maven-plugin:3.12.1:runtime',
  '      dom4j:dom4j:jar:1.1',
  '      io.netty:netty-codec:jar:linux-x86_64:4.1.0',
].join('\r\n');

const hallazgo = (paquete, severidad = 'HIGH', id = 'CVE-2000-0001') => ({ paquete, severidad, id, arreglo: '' });
const vacio = () => ({ app: [], deps: [], android: [], maven: [] });

describe('lectura de Maven', () => {
  it('toma grupo, artefacto y versión, con o sin clasificador y alcance', () => {
    assert.deepEqual(dependenciasDeMaven('   a.b:c:jar:1.0:test\n   a.b:d:jar:linux:2.0:runtime -- module x'),
      ['a.b:c:1.0', 'a.b:d:2.0']);
  });

  it('agrupa cada librería bajo su plugin', () => {
    const arbol = plugins(ARBOL);

    assert.deepEqual([...arbol.keys()], ['maven-clean-plugin', 'maven-site-plugin']);
    assert.ok(arbol.get('maven-clean-plugin').has('org.codehaus.plexus:plexus-utils:4.0.2'));
    assert.ok(arbol.get('maven-site-plugin').has('io.netty:netty-codec:4.1.0'));
  });

  it('arma el inventario que lee Trivy y lee su informe', () => {
    assert.equal(sbom(['a.b:c:1.0']).components[0].purl, 'pkg:maven/a.b/c@1.0');
    assert.deepEqual(hallazgos({ Results: [{ Vulnerabilities: [{ PkgName: 'a.b:c', InstalledVersion: '1.0',
      VulnerabilityID: 'CVE-1', Severity: 'LOW' }] }, {}] }),
    [{ paquete: 'a.b:c:1.0', id: 'CVE-1', severidad: 'LOW', arreglo: '' }]);
  });
});

describe('qué hace fallar la revisión', () => {
  const arbol = plugins(ARBOL);

  it('algo grave en el APK o en las dependencias del backend', () => {
    const grupos = { ...vacio(), app: [hallazgo('a:b:1')], deps: [hallazgo('c:d:1', 'CRITICAL')] };

    assert.deepEqual(evaluar(grupos, arbol, []).bloqueantes.map((h) => h.paquete), ['a:b:1', 'c:d:1']);
  });

  it('lo grave de un plugin que se ejecuta, pero no el de uno que nunca corre', () => {
    const grupos = { ...vacio(), maven: [hallazgo('org.codehaus.plexus:plexus-utils:4.0.2'), hallazgo('dom4j:dom4j:1.1')] };

    assert.deepEqual(evaluar(grupos, arbol, []).bloqueantes.map((h) => h.paquete),
      ['org.codehaus.plexus:plexus-utils:4.0.2']);
  });

  it('en Android, solo lo que no está anotado; y avisa de lo anotado que ya no aparece', () => {
    const conocido = hallazgo('a:b:1', 'HIGH', 'CVE-1');
    const nuevo = hallazgo('a:b:1', 'HIGH', 'CVE-2');
    const r = evaluar({ ...vacio(), android: [conocido, nuevo] }, arbol, [clave(conocido), 'x:y:1 CVE-9']);

    assert.deepEqual(r.bloqueantes.map((h) => h.id), ['CVE-2']);
    assert.deepEqual(r.sobran, ['x:y:1 CVE-9']);
  });

  it('que el análisis no encuentre su caso de control', () => {
    assert.throws(() => exigirControl([]), /el control no apareció/);
    assert.throws(() => exigirControl([hallazgo('a:b:1', 'LOW')]), /el control no apareció/);
    assert.doesNotThrow(() => exigirControl([hallazgo('a:b:1', 'CRITICAL')]));
  });

  it('lo medio y lo bajo no', () => {
    const grupos = { ...vacio(), app: [hallazgo('a:b:1', 'MEDIUM'), hallazgo('a:b:1', 'LOW')] };

    assert.deepEqual(evaluar(grupos, arbol, []).bloqueantes, []);
  });

  it('la lista de lo no corregido explica por qué y anota hallazgo por hallazgo', () => {
    const lista = JSON.parse(readFileSync(join(raiz, 'scripts/seguridad/dependencias-aceptadas.json'), 'utf8'));

    assert.ok(lista.motivo.length > 40);
    for (const entrada of lista.aceptados) assert.match(entrada, /^[\w.-]+:[\w.-]+:[\w.-]+ (CVE|GHSA)-[\w-]+$/);
  });
});
