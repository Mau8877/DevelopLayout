# Auditoría de seguridad (OWASP)

<!-- plantilla:auditoria -->

| Dato | Valor |
| --- | --- |
| Fecha | 2026-11-28 |
| Alcance | La plantilla: backend, web, mobile, scripts, CI e infraestructura |
| Referencias | OWASP Top 10:2025, API Security Top 10:2023 y MASVS 2.1.0 (ver [SEGURIDAD_OWASP.md](../../.claude/rules/SEGURIDAD_OWASP.md)) |
| Método | Pruebas automáticas, revisión de código y configuración, escáneres (Trivy, gitleaks, `pnpm audit`, OWASP ZAP) y reproducción de los fallos |

## Resultado

| Estándar | Cumple | Parcial | No verificado | No aplica |
| --- | --- | --- | --- | --- |
| OWASP Top 10:2025 (10) | 9 | 1 (A07) | 0 | 0 |
| API Security Top 10:2023 (10) | 8 | 0 | 0 | 2 |
| MASVS 2.1.0 (8) | 7 (STORAGE y PLATFORM, solo en Android) | 0 | 0 | 1 |

**Lo que impide decir que cumple todo:** en A07 no hay doble factor (P-01). El
2026-11-28 se decidió no incluirlo en la plantilla; cada proyecto debe evaluar si
lo necesita antes de producción.

**Riesgo aceptado (iOS).** iOS no se compiló ni se probó, porque no hay una Mac
ni un dispositivo. **Mau8877 acepta ese riesgo el 2026-11-28.** STORAGE y
PLATFORM se dan por cumplidos **solo en Android**. La aceptación vale para la
plantilla: un proyecto que vaya a publicar en iOS tiene que comprobarlo (P-06).

> ! **Esto no es una certificación ni una prueba de penetración.** No se probó en
> un servidor real, en mobile solo en un teléfono Android y nadie externo revisó
> el sistema. La
> lista de controles es la que fija el proyecto, no la totalidad de ASVS o de las
> pruebas de MASTG. «Cumple» significa que lo que se indica en la fila se
> comprobó, con los límites que se anotan. Un proyecto que nazca de la plantilla
> debe revisar lo suyo.

## Cómo leer los estados

| Estado | Significa |
| --- | --- |
| **Cumple** | Comprobado en el alcance de esta auditoría, con la evidencia citada |
| **Cumple (Android)** | Comprobado en Android; en iOS no se verificó y el riesgo está aceptado por escrito |
| **Parcial** | Hay controles, pero falta algo que se indica |
| **No verificado** | Está hecho o se revisó, pero no se pudo comprobar aquí |
| **No aplica** | La plantilla no tiene ese flujo |

## Ejecución de la evidencia

| Qué | Resultado |
| --- | --- |
| `./mvnw test` (con Postgres y Redis reales) | 473 pruebas, 0 fallos, 0 omitidas |
| Web: `pnpm test`, `pnpm lint`, `pnpm build` | 294 pruebas; lint y compilación sin errores |
| `pnpm test:e2e` (Chromium) | 31 pruebas |
| `flutter test`, `flutter analyze` | 108 pruebas; sin avisos |
| `pnpm test:scripts` | 208 pruebas en Windows; 216 en Linux (Node 22), sin omitidas |
| `pnpm test:prod` (stack de producción desechable) | 57 comprobaciones |
| `promtool test rules` | Las 6 reglas con sus casos |
| Alerta real (Prometheus, Alertmanager y Mailpit desechables) | El correo de `BackendSinResponder` llegó al destino |
| Trivy 0.76.2: `.jar` del backend, `pnpm-lock.yaml`, `pubspec.lock` | 0 vulnerabilidades |
| Trivy: imágenes de producción (backend, web, proxy) | 0 altas o críticas con arreglo disponible |
| `pnpm audit:build`: APK (54 librerías) y dependencias del backend, con las de pruebas (240) | 0 hallazgos |
| `pnpm audit:build`: plugins de Maven (542 librerías) | Sin hallazgos en los 7 plugins que se ejecutan, tras corregir H-21; quedan hallazgos en plugins que nunca se ejecutan |
| `pnpm audit:build`: herramientas de Android (118 librerías) | 11 hallazgos, 7 altos o críticos, [sin corregir](#sin-corregir-en-las-herramientas-de-compilación) |
| Trivy: Dockerfile | 1 aviso bajo en cada uno (sin `HEALTHCHECK`), aceptado |
| `pnpm audit` | Sin vulnerabilidades conocidas |
| gitleaks 8.30.1: archivos actuales e historial (209 commits) | Sin hallazgos tras corregir H-13 |
| OWASP ZAP 2.17.0, pasivo por el proxy | 0 fallos; avisos explicados [abajo](#avisos-de-zap-que-se-mantienen) |
| OWASP ZAP 2.17.0, activo sobre la API con sesión de administrador | 0 fallos; sin errores 5xx tras corregir H-12 |
| Teléfono Android 16, versión de desarrollo | Prueba manual de los flujos de sesión, contraseña, Mis sesiones, idioma, rol de usuario y pérdida de conexión |
| Teléfono Android 16, release con clave desechable | No es depurable; ventana `SECURE`; captura manual bloqueada y captura por `adb` 100 % negra |
| APK de release firmado con una clave desechable | `apksigner` muestra esa clave; no es depurable; ofuscado sin nombres de clases (sin ofuscar, sí aparecen) |

## Hallazgos corregidos

La gravedad es una valoración propia, no un cálculo CVSS.

| Id | Gravedad | Qué pasaba | Corrección y prueba |
| --- | --- | --- | --- |
| H-01 | Alta | Contraseñas y tokens podían quedar en los logs: con `devtools` (desarrollo) la validación escribía el valor rechazado sin activar nada; con `DEBUG`, los bodies recibidos | `toString()` oculto y logger de excepciones resueltas apagado. `SecretosEnLogsTest`, `RecordsConDatosSensiblesTest` |
| H-02 | Media | Un error de la base escribía datos personales (un correo) en el log, por el manejador de errores y por Hibernate | `ExcepcionSinMensajes`, logger de Hibernate apagado y `logServerErrorDetail=false`. `DatosEnErroresInesperadosTest` |
| H-03 | Baja | El alta del administrador inicial registraba su correo | Registra su código. `AdminInicialInitializerTest` |
| H-04 | Media | Se aceptaban contraseñas muy usadas | Lista local de filtraciones. `ContrasenasComunesTest`, `PasswordComunTest` |
| H-05 | Media | Sin límite de consulta a la base; Redis usaba la espera de la librería | Tiempos máximos. `EsperasLimitadasTest` |
| H-06 | **Alta** | **Los límites por ruta se evitaban codificando la URL** (`/auth/lo%67in`), y el límite general codificando el prefijo | Las rutas se comparan decodificadas, como en Spring MVC. `EvasionHttpTest` (servidor real) |
| H-07 | Baja | Un `Authorization: Bearer` inventado desactivaba el CSRF de una petición que se autenticaba con cookie | Solo el canal mobile queda exento. `EvasionHttpTest` |
| H-08 | Baja | Con `DEBUG` se veían correos, IP, dispositivo y texto de búsqueda | `toString()` oculto también con datos personales. `SecretosEnLogsTest` |
| H-09 | Baja | La consola de la web registraba el mensaje completo de un error no controlado | Registra solo el tipo |
| H-10 | Baja | El proxy aceptaba cuerpos de 10 MB, también sin sesión | 1 MB. `compose-seguridad.test.mjs` y `pnpm test:prod` |
| H-11 | Media | Los 403 y 429 no dejaban rastro, contra la regla A09 del proyecto | Se registran sin datos personales. `EventosDeSeguridadEnLogsTest` |
| H-12 | Media | Una consulta mal formada (`?=`, `?page=%zz`) daba un 500 con su `ERROR` en el log. La encontró ZAP | Responde 400. `ParametrosMalFormadosHttpTest` (servidor real) |
| H-13 | Baja | Ocho contraseñas inventadas de pruebas no llevaban `gitleaks:allow`: el CI de la plantilla no las veía, pero sí las vería un proyecto nuevo en su primer commit | Marcadas; los commits antiguos, en `.gitleaksignore` |
| H-14 | Media | Maven se descargaba sin comprobar su huella; además, el CI habría seguido con otro Maven | `distributionSha256Sum` (comprobada contra la SHA-512 de Apache) y el CI falla. Probado con una huella alterada en `mvnw` y `mvnw.cmd` |
| H-15 | **Alta** | El release de Android se firmaba con la clave de **debug**, que es pública | Exige una clave propia. `plataforma_segura_test.dart` y compilación real |
| H-16 | Media | `setup:env:check` aceptaba un backend conectado como superusuario, que se salta RLS | Lo rechaza. `setup-env.test.mjs` |
| H-17 | Baja | La cookie CSRF no declaraba `SameSite` | `SameSite=Strict` y `Secure` en producción. `AuthCsrfCookieTest`, `pnpm test:prod` |
| H-18 | Baja | La web no declaraba su aislamiento entre orígenes | COOP, COEP y CORP en el proxy. `pnpm test:prod` y ZAP |
| H-19 | Baja | Sin `APP_VERSION`, las imágenes de producción quedaban como `latest` | Es obligatoria. `compose-seguridad.test.mjs` |
| H-20 | Media | Nadie recibía aviso de un ataque ni de una caída | Reglas de alerta y correo. `alerts.test.yml`, `alertas.test.mjs`, `MetricasDeSeguridadTest` |
| H-21 | Media | Los plugins de Maven que compilan, prueban y empaquetan traían librerías con vulnerabilidades altas; nada las analizaba | Versiones corregidas en el `pom.xml` y `pnpm audit:build`. `dependencias-build.test.mjs` |

Sobre H-06: el límite de intentos por correo e IP y el límite de nginx en el
borde (20 por segundo, que compara la ruta ya normalizada) seguían activos. Lo
que se perdía eran los límites por ruta de la aplicación, por ejemplo los que
frenan probar una contraseña contra muchas cuentas o pedir muchas
recuperaciones. Esa protección de nginx no se probó con rutas codificadas.

## OWASP Top 10:2025

| Id | Categoría | Estado | Evidencia y límites |
| --- | --- | --- | --- |
| A01 | Control de acceso (incluye SSRF) | Cumple | `MatrizDeAccesoTest` recorre **todas** las rutas registradas (falla si aparece una sin declarar): 401 sin sesión o con token inventado, 403 con rol de usuario y 403 sin token CSRF; ningún endpoint de gestión del framework expuesto. Toda tabla, también las que se agreguen, con RLS forzado y políticas (`SeguridadDelEsquemaTest`). Datos ajenos: `Rls*Test`, `MisSesionesControllerTest`. Sin peticiones salientes: `codigo-seguro.test.mjs` |
| A02 | Configuración insegura | Cumple | `ControlesDeSeguridadTest` con la configuración base (sin Swagger, `/health` sin detalle, errores sin trazas, cabeceras); `pnpm test:prod` (solo publica el proxy, rutas internas ocultas, cabeceras); `compose-seguridad.test.mjs`; ZAP. En desarrollo MinIO usa `latest` (excepción documentada) |
| A03 | Cadena de suministro | Cumple | Lockfiles y `--frozen-lockfile`; acciones por SHA (`ci-seguridad.test.mjs`); huella de Maven; Trivy y `pnpm audit` sin hallazgos; `pnpm audit:build` sin hallazgos altos o críticos en lo que se entrega ni en los plugins de Maven que se ejecutan; Dependabot. **Límites:** quedan hallazgos en herramientas de Android y en plugins de Maven que no se ejecutan (P-11); `pnpm audit:build` no corre en el CI |
| A04 | Fallos criptográficos | Cumple | BCrypt y cookies `HttpOnly`, `Secure`, `SameSite=Strict` (`ControlesDeSeguridadTest`); claves cortas, repetidas o de ejemplo impiden arrancar (`JwtServiceTest`, `RefreshTokensTest`); sin azar predecible ni algoritmos débiles (`codigo-seguro.test.mjs`); HTTPS, redirección y HSTS (`pnpm test:prod`, con un certificado de prueba). TLS 1.2/1.3 y STARTTLS se revisaron en la configuración, sin un certificado ni un SMTP reales |
| A05 | Inyección | Cumple | Textos hostiles en las búsquedas no cambian la consulta (`ControlesDeSeguridadTest`); sin SQL armado con variables, HTML insertado ni ejecución de texto (`codigo-seguro.test.mjs`); ZAP activo sin fallos. Todavía no hay reportes |
| A06 | Diseño inseguro | Cumple | Cada historia tiene su sección de Seguridad y cada historia nueva cierra con una [UT de seguridad](../../.claude/rules/UNIDADES_DE_TRABAJO.md#toda-hu-termina-con-una-ut-de-seguridad) (`ut-seguridad.test.mjs`). Las iniciales anteriores a esa regla, una lista cerrada, las cubre este informe. Una historia en marcha sin su unidad de seguridad, un módulo sin historia o una evidencia que cita una prueba inexistente hacen fallar las pruebas (`cobertura.test.mjs`, `redaccion.test.mjs`); que la evidencia compruebe lo que dice se revisa a mano |
| A07 | Autenticación | **Parcial** | Límites de intentos (`LoginAttemptServiceTest`, `AuthAbusoTest`), rotación y reutilización (`AuthRefreshTest`), cierre inmediato (`AuthLogoutTest`, `pnpm test:prod`), contraseñas comunes (`PasswordComunTest`), recuperación sin enumeración (`AuthPasswordResetTest`). **Falta:** doble factor (P-01) |
| A08 | Integridad de software y datos | Cumple | Sin deserialización no confiable ni scripts de terceros (`codigo-seguro.test.mjs`); CI en cada Pull Request; descargas fijadas (A03) |
| A09 | Registro y alertas | Cumple | Bitácora de solo inserción (`BitacoraControllerTest`, `Rls*Test`); eventos sin secretos ni datos personales (`SecretosEnLogsTest`, `EventosDeSeguridadEnLogsTest`); alertas por correo (ver la ejecución de la evidencia). **Límites:** sin vigilancia externa al servidor y sin contar los 429 de nginx (P-10) |
| A10 | Condiciones excepcionales | Cumple | Fallo cerrado con Redis caído (`JwtAuthenticationFilterTest`, `AuthRefreshTest`); sin detalles internos en los errores (`ControlesDeSeguridadTest`); consultas mal formadas (`ParametrosMalFormadosHttpTest`); esperas limitadas (`EsperasLimitadasTest`); en la web, error visible y no un esqueleto sin fin (`carga.spec.ts`) |

## API Security Top 10:2023

| Id | Riesgo | Estado | Evidencia y límites |
| --- | --- | --- | --- |
| API1 | Autorización a nivel de objeto | Cumple | Sesión ajena: 404 (`MisSesionesControllerTest`). RLS forzado y probado con `app_runtime` (`Rls*Test`) |
| API2 | Autenticación rota | Cumple | Ver las pruebas de A07 y `MatrizDeAccesoTest`. El doble factor se cuenta en A07 |
| API3 | Autorización a nivel de propiedad | Cumple | Campos que el cliente no controla se rechazan y las respuestas no llevan id interno ni hash (`ControlesDeSeguridadTest`) |
| API4 | Consumo sin límites | Cumple | `pageSize` máximo 100 en los cuatro listados (`ControlesDeSeguridadTest`), límites por IP (`RateLimitFilterTest`), cuerpo de 1 MB (`pnpm test:prod`), tiempos máximos (`EsperasLimitadasTest`). El límite de la aplicación es por instancia |
| API5 | Autorización a nivel de función | Cumple | `MatrizDeAccesoTest`: 403 en todas las rutas de administrador |
| API6 | Flujos de negocio sensibles | Cumple | Límites propios de login, recuperación, cambio y reenvío (`RateLimitFilterTest`, `AuthPasswordResetTest`, `CambioPasswordIntentosServiceTest`, `ReenvioInvitacionControllerTest`) |
| API7 | SSRF | No aplica | El backend no hace peticiones HTTP salientes (`codigo-seguro.test.mjs` lo vigila) |
| API8 | Configuración insegura | Cumple | Un origen ajeno no pasa CORS (`ControlesDeSeguridadTest`, `pnpm test:prod`); ver A02 |
| API9 | Inventario | Cumple | Las rutas registradas son exactamente las de la matriz, todas bajo `/api/v1`; contrato versionado (`OpenApiContractTest`) |
| API10 | Consumo inseguro de APIs | No aplica | No se consumen APIs de terceros |

## MASVS 2.1.0 (mobile)

> ! Se comprobó con pruebas, con la configuración, con APK compilados y en **un
> solo teléfono Android (16)**. El release del teléfono usó una dirección de API
> de relleno: **no se probó contra un servidor HTTPS**. **iOS no se compiló ni se
> probó.**

| Grupo | Estado | Evidencia y límites |
| --- | --- | --- |
| STORAGE | Cumple (Android) | Tokens solo en el almacenamiento seguro del sistema (`secure_token_storage_test.dart`, `codigo-seguro.test.mjs`); sin copias de seguridad (APK y `data_extraction_rules.xml`); en Android, capturas bloqueadas (probado en el teléfono). **iOS sin verificar**, riesgo aceptado (P-06) |
| CRYPTO | Cumple | Sin criptografía propia ni claves en el código (`codigo-seguro.test.mjs`); usa el almacenamiento seguro del sistema |
| AUTH | Cumple | La sesión la decide el servidor (`auth_provider_test.dart`, `refresh_interceptor_test.dart`); sin biometría que la reemplace |
| NETWORK | Cumple | El release exige HTTPS y no admite tráfico en claro (`network_security_config.xml`, `codigo-seguro.test.mjs`). El *certificate pinning* no se evaluó: se decide en proyectos con datos sensibles |
| PLATFORM | Cumple (Android) | Solo pide internet, solo exporta la pantalla principal y no abre enlaces profundos (`codigo-seguro.test.mjs` y el APK); en Android, ventana protegida (probado en el teléfono). **iOS sin verificar**, riesgo aceptado (P-06) |
| CODE | Cumple | `flutter analyze`; firma propia obligatoria y release ofuscado comprobados compilando; `pubspec.lock` sin vulnerabilidades. Dependencias del APK sin hallazgos (`pnpm audit:build`). **Límite:** herramientas de compilación (P-11) |
| RESILIENCE | No aplica | La regla del proyecto lo exige solo si el análisis de riesgo lo pide |
| PRIVACY | Cumple | Sin analítica, publicidad ni identificadores (`codigo-seguro.test.mjs`); solo permiso de internet; los logs solo salen en debug |

## Avisos de ZAP que se mantienen

| Aviso | Por qué se mantiene |
| --- | --- |
| CSP con `style-src 'unsafe-inline'` (medio) | Componentes de la interfaz insertan estilos. `script-src` no admite código en línea. No se probó a retirarlo |
| La cookie `XSRF-TOKEN` no es `HttpOnly` | Es el diseño *double submit*: la web tiene que leerla y no es una credencial |
| Falta `Cross-Origin-Resource-Policy` al llamar directo al backend | En producción el backend no se publica y el proxy la agrega |
| Datos en la URL (`filter[userCode]`) | Es un identificador sin datos personales. Las búsquedas por correo van en el cuerpo |
| Avisos informativos de caché y de respuestas 4xx | Esperables: los archivos de la web llevan caché y el escaneo envía datos inválidos |

El escaneo activo parte del contrato: no descubre rutas que no estén en él (eso
lo cubre `MatrizDeAccesoTest`) ni sigue flujos de varios pasos. Para que no lo
frenaran, se hizo con el límite de peticiones muy alto.

## Sin corregir en las herramientas de compilación

Ninguna de estas librerías viaja en el APK ni en el `.jar`. Corren en el equipo
que compila y en el CI.

| Dónde | Qué hay | Por qué no se corrige |
| --- | --- | --- |
| Herramientas de Android | 7 altos o críticos: `bouncycastle` (4, dos críticos), `guava`, `jose4j` y `jdom2` | Las fija Android Gradle Plugin y `bouncycastle` interviene en la firma: forzar versiones puede romperla. Se anotan una por una en `scripts/seguridad/dependencias-aceptadas.json`; un hallazgo nuevo hace fallar la revisión |
| Plugins de Maven que no se ejecutan (`site`, `release` y otros que declara Spring Boot) | Hallazgos de todas las gravedades | No corren. Si un proyecto empieza a usar uno, lo agrega a `PLUGINS_EJECUTADOS` y lo corrige |

## Pendientes

Un identificador no se reutiliza.

| Id | Pendiente | Cuándo hace falta |
| --- | --- | --- |
| P-01 | Doble factor, al menos para `SUPER_ADMIN`. El 2026-11-28 se decidió no incluirlo en la plantilla | Cada proyecto, antes de producción con datos sensibles |
| P-06 | Compilar iOS en una Mac y comprobar que su contenido no queda en el selector de apps. Riesgo aceptado por Mau8877 el 2026-11-28 | Antes de publicar en iOS |
| P-10 | Vigilancia externa al servidor y aviso de los 429 de nginx | Al definir el despliegue |
| P-11 | Actualizar las herramientas de compilación de Android con hallazgos | Al subir Flutter o Android Gradle Plugin |

Cerrados en esta auditoría: P-02 (alertas), P-03 (huella de Maven), P-04 (Trivy
cubre también `pubspec.lock`), P-05 (firma de Android), P-07 (release ofuscado) y
P-08 (versión de las imágenes). Después se cerró P-09 (análisis de Gradle y de los
plugins de Maven).

## Otras limitaciones conocidas

- El resultado del CI en GitHub no se consultó desde esta auditoría: Trivy,
  gitleaks y ZAP se ejecutaron en local.
- La lista de contraseñas es una copia fija: no consulta filtraciones nuevas.
- El correo de un intento fallido se registra como un hash corto sin sal: sirve
  para relacionar eventos, pero quien tenga una lista de correos podría
  reconocerlo.
- El `DEBUG` de la capa web puede mostrar datos que no se reconocen por su
  nombre. No se usa en producción.
- Los umbrales de las alertas no se ajustaron con tráfico real.

## Cómo repetir las comprobaciones

```bash
cd projects/backend && ./mvnw test     # incluye las pruebas de seguridad citadas
pnpm test:scripts                      # código, compose, CI, alertas y rutas
pnpm test:e2e                          # navegador
pnpm test:prod --zap                   # producción desechable y escaneo dinámico
pnpm audit --audit-level moderate
pnpm audit:build                       # Gradle y Maven, también las herramientas
cd projects/mobile && flutter test && flutter analyze
```

Desde la raíz, en Linux o macOS (en PowerShell, usa `${PWD}`):

```bash
# Secretos: historial completo y archivos actuales (en un clon limpio, sin tus .env)
docker run --rm -v "$PWD:/repo:ro" -w /repo zricethezav/gitleaks:v8.30.1 git /repo --redact --gitleaks-ignore-path /repo
docker run --rm -v "$PWD:/repo:ro" -w /repo zricethezav/gitleaks:v8.30.1 dir /repo --redact
# Reglas de alerta
docker run --rm -v "$PWD/infrastructure/prometheus:/p:ro" -w /p --entrypoint promtool prom/prometheus:v3.14.0 test rules alerts.test.yml
# Dependencias del backend, sobre el .jar compilado
docker run --rm -v "$PWD/projects/backend/target:/scan:ro" aquasec/trivy:0.76.2 rootfs --scanners vuln --timeout 30m /scan
```

`gitleaks` y Trivy corren además en el job `security` del CI. Cada vez que cambie
el sistema de forma relevante se actualizan las tablas y la fecha.
