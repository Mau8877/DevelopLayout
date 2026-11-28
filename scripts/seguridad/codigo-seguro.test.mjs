// Lo que el código de la aplicación no debe contener. Cada regla sostiene una
// afirmación de la auditoría OWASP: si alguien agrega uno de estos usos, falla.
//
// * Si el uso es legítimo, no se borra la regla: se revisa el control que
// * respalda (SSRF, almacenamiento, privacidad...) y se ajusta con su motivo.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = (ruta) => readFileSync(join(raiz, ruta), 'utf8');

function archivos(carpeta, extensiones, excluir = /$^/) {
  if (!existsSync(join(raiz, carpeta))) return [];
  return readdirSync(join(raiz, carpeta), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && extensiones.some((x) => e.name.endsWith(x)))
    .map((e) => relative(raiz, join(e.parentPath, e.name)).replaceAll('\\', '/'))
    .filter((ruta) => !excluir.test(ruta));
}

/** Quita comentarios de línea completa y de bloque: una regla se puede nombrar en un comentario. */
export const sinComentarios = (texto) => texto
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('\n')
  .filter((linea) => !/^\s*(\/\/|\*)/.test(linea))
  .join('\n');

const BACKEND = archivos('projects/backend/src/main/java', ['.java']);
const WEB = archivos('projects/frontend/src', ['.ts', '.tsx'], /\.test\.|\/tests\/|setupTests|schema\.d\.ts|routeTree\.gen/);
const MOBILE = archivos('projects/mobile/lib', ['.dart']);

/** Archivos donde aparece el patrón, fuera de los permitidos. */
function usos(lista, patron, permitidos = []) {
  return lista.filter((ruta) => !permitidos.some((p) => ruta.endsWith(p)) && patron.test(sinComentarios(leer(ruta))));
}

const prohibido = (lista, patron, permitidos) => assert.deepEqual(usos(lista, patron, permitidos), []);

describe('la revisión recorre el código de verdad', () => {
  it('encuentra archivos en las tres aplicaciones', () => {
    assert.ok(BACKEND.length > 50, `backend: ${BACKEND.length}`);
    assert.ok(WEB.length > 50, `web: ${WEB.length}`);
    assert.ok(MOBILE.length > 20, `mobile: ${MOBILE.length}`);
  });

  it('ignora lo que está en un comentario y ve lo que está en el código', () => {
    assert.equal(sinComentarios('// eval(x)\n * eval(y)\n/* eval(z) */\nconst a = 1').includes('eval'), false);
    assert.ok(sinComentarios("const url = 'http://x' // fin\neval(a)").includes('eval(a)'));
  });
});

describe('backend', () => {
  it('no hace peticiones salientes por HTTP (API7 SSRF y API10)', () => {
    prohibido(BACKEND, /\b(RestTemplate|RestClient|WebClient|HttpClient|HttpURLConnection|openConnection|openStream|MinioClient)\b/);
  });

  it('no deserializa objetos ni deja elegir la clase al cliente (A08)', () => {
    prohibido(BACKEND, /\b(ObjectInputStream|readObject\s*\(|enableDefaultTyping|activateDefaultTyping|JsonTypeInfo|XMLDecoder)\b/);
  });

  it('no ejecuta procesos ni evalúa expresiones (A05)', () => {
    prohibido(BACKEND, /\b(ProcessBuilder|Runtime\.getRuntime|ScriptEngine|SpelExpressionParser)\b/);
  });

  it('no arma consultas pegando variables (A05)', () => {
    prohibido(BACKEND, /createNativeQuery\s*\(/);
    // * Un literal SQL seguido de `+ variable`. Unir dos literales sí está permitido.
    prohibido(BACKEND, /"[^"\n]*\b(select|insert|update|delete|where|SELECT|INSERT|UPDATE|DELETE|WHERE)\b[^"\n]*"\s*\+\s*[A-Za-z_]/);
  });

  it('no usa azar predecible ni algoritmos débiles (A04)', () => {
    prohibido(BACKEND, /java\.util\.Random\b|new Random\s*\(|Math\.random|ThreadLocalRandom|"(MD5|SHA-1|SHA1|DES|RC4)"|\/ECB\//);
  });

  it('las plantillas de reportes no sustituyen texto dentro del SQL (A05)', () => {
    prohibido(archivos('projects/backend/src/main/resources', ['.jrxml']), /\$P!\{/);
  });
});

describe('web', () => {
  it('no inserta HTML ni ejecuta texto como código (A05)', () => {
    prohibido(WEB, /dangerouslySetInnerHTML|\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|\beval\s*\(|new Function\s*\(|document\.write/);
  });

  it('solo guarda en el navegador el idioma y el candado de sesión: nunca un token (A07)', () => {
    prohibido(WEB, /\blocalStorage\b/, ['shared/language/idiomas.ts', 'store/http/candadoSesion.ts']);
    prohibido(WEB, /\bsessionStorage\b|\bindexedDB\b|document\.cookie/);
    for (const ruta of ['projects/frontend/src/shared/language/idiomas.ts', 'projects/frontend/src/store/http/candadoSesion.ts']) {
      assert.doesNotMatch(sinComentarios(leer(ruta)), /token|password/i, ruta);
    }
  });

  it('un enlace que abre otra pestaña no entrega acceso a esta', () => {
    const sinRel = usos(WEB, /target=["']_blank["'](?![^>]*rel=["'][^"']*noopener)/);
    assert.deepEqual(sinRel, []);
  });

  it('no carga scripts ni estilos de terceros (A08)', () => {
    assert.doesNotMatch(leer('projects/frontend/index.html'), /(src|href)=["'](https?:)?\/\//);
  });

  it('ninguna variable pública del bundle guarda un secreto (A04)', () => {
    assert.doesNotMatch(leer('projects/frontend/.env.example'), /^VITE_\w*(SECRET|PASSWORD|TOKEN|PRIVATE|API_KEY)\w*=/m);
  });
});

describe('mobile', () => {
  const manifiesto = leer('projects/mobile/android/app/src/main/AndroidManifest.xml');
  const plist = leer('projects/mobile/ios/Runner/Info.plist');
  const pubspec = leer('projects/mobile/pubspec.yaml');

  it('no escribe con print ni guarda datos fuera del almacenamiento seguro (STORAGE)', () => {
    prohibido(MOBILE, /(^|[^.\w])print\s*\(|SharedPreferences|\bFile\s*\(|getApplicationDocumentsDirectory/m);
    assert.doesNotMatch(pubspec, /^\s+(shared_preferences|hive|sqflite|path_provider):/m);
  });

  it('no trae criptografía propia ni claves en el código (CRYPTO)', () => {
    prohibido(MOBILE, /\bRandom\s*\(|package:(crypto|pointycastle|encrypt)\//);
    // * Un valor que empieza con `/` es una ruta (`/change-password`), no una clave.
    prohibido(MOBILE, /(api[_-]?key|secret|password)\s*[:=]\s*['"](?!\/)[A-Za-z0-9+/_-]{12,}['"]/i);
    assert.doesNotMatch(leer('projects/mobile/.env.example'), /^\w*(SECRET|PASSWORD|TOKEN|API_KEY)\w*=/m);
  });

  it('no desactiva la validación del certificado ni fija direcciones sin cifrar (NETWORK)', () => {
    prohibido(MOBILE, /badCertificateCallback|onBadCertificate|allowBadCertificates/);
    // * La única dirección sin cifrar es la de reserva del cliente HTTP, y solo vale
    // * fuera de release: en release el mismo archivo exige HTTPS.
    prohibido(MOBILE, /['"]http:\/\//, ['core/network/api_client.dart']);
    assert.match(leer('projects/mobile/lib/core/network/api_client.dart'),
      /if \(kReleaseMode\) \{[\s\S]*?startsWith\('https:\/\/'\)[\s\S]*?throw StateError/);
    assert.doesNotMatch(plist, /NSAllowsArbitraryLoads/);
    assert.doesNotMatch(manifiesto, /usesCleartextTraffic="true"/);
  });

  it('solo pide internet, solo exporta la pantalla principal y no abre enlaces profundos (PLATFORM)', () => {
    const permisos = [...manifiesto.matchAll(/<uses-permission android:name="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(permisos, ['android.permission.INTERNET']);
    assert.equal(manifiesto.match(/android:exported="true"/g)?.length, 1);
    assert.doesNotMatch(manifiesto, /android\.intent\.action\.VIEW|<(service|receiver|provider)\b/);
    assert.doesNotMatch(plist, /CFBundleURLTypes|NS\w+UsageDescription/);
  });

  it('no incluye analítica, publicidad ni identificadores (PRIVACY)', () => {
    assert.doesNotMatch(pubspec, /^\s+(firebase_\w+|google_mobile_ads|appsflyer\w*|amplitude\w*|mixpanel\w*|sentry\w*|facebook\w*|advertising_id|device_info_plus):/m);
  });
});
