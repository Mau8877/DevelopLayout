# Scripts

Scripts de automatización del proyecto. Se corren en **tu máquina**, desde la
raíz del repo. Cada uno dice qué necesita; el backend usa el `mvnw` del repo y
el Java de `JAVA_HOME`.

| Comando | Para qué |
| --- | --- |
| `pnpm project:init` | Convertir la plantilla en un proyecto nuevo |
| `pnpm setup:env` | Crear y comprobar los `.env` |
| `pnpm db:backup` · `db:verify` · `db:restore` | Respaldar y restaurar Postgres |
| `pnpm openapi:sync` · `openapi:types` | Contrato de la API |
| `scripts/dependencias/update-deps.*` | Actualizar dependencias |
| `pnpm test:prod` | Probar producción de punta a punta |
| `pnpm test:e2e` | Pruebas de navegador |
| `pnpm test:prod --zap` | La prueba de producción más un escaneo con OWASP ZAP ([cómo](../docs/INFRAESTRUCTURA.md#7f-escaneo-dinámico-owasp-zap)) |
| `pnpm audit:build` | Vulnerabilidades en lo que compila: Gradle y los plugins de Maven ([cuándo](../.claude/rules/CI_CD.md#herramientas-de-compilación)). Necesita Docker, JDK 21, Android SDK y red; `--sin-android` para solo Maven |
| `pnpm test:scripts` | Pruebas de estos scripts |
| `pnpm test:init` | Comprobar que de la plantilla sale un proyecto que funciona (solo en la plantilla) |

## Cómo está ordenada

Por tema, con cada script junto a su prueba:

| Carpeta | Qué tiene |
| --- | --- |
| `proyecto/` | `init-project` y `setup-env` |
| `base-datos/` | `db-backup` |
| `api/` | `openapi-sync` |
| `e2e/` | Pruebas de navegador, incluida la de interrupción |
| `produccion/` | `prod-smoke` |
| `documentacion/` | Formato de historias y unidades, evidencia citada, que ningún módulo, historia o código de error quede sin su revisión, y que ningún documento apunte a un enlace, archivo o dirección de la API que no existe |
| `seguridad/` | Pruebas que vigilan el CI, los compose, las rutas de los scripts y la UT de seguridad de cada historia |
| `dependencias/` | `update-deps` para Windows y para Linux/macOS |

Un script nuevo va en la carpeta de su tema (o en una nueva). Para encontrar la
raíz del repo sube **dos** niveles. Si lo nombra `ci.yml` o `package.json`, se
escribe la ruta completa: una prueba falla si no existe. Si un script que ya
filtra `ci.yml` pasa a importar otro, se agrega también a ese filtro.

## `project:init`: convertir la plantilla en un proyecto nuevo

```bash
pnpm project:init --nombre "Acme Tienda" --slug acme-tienda --paquete com.acme --titular "Acme S.R.L." [--dry-run]
```

Cambia los nombres genéricos de la plantilla en backend, web, mobile, Docker, CI y scripts. Se usa una sola vez sobre una copia sin cambios pendientes y no toca ningún `.env`. Guía completa en [docs/README.md](../docs/README.md).

- **No deja heredar** lo que solo vale para la plantilla: las excepciones de
  `gitleaks` (sus commits no existen en el historial nuevo), la presentación del
  README y de `CLAUDE.md`, la descripción de la app, la prueba de inicialización
  del CI, y marca la auditoría como heredada. Usa marcas `plantilla:...` en esos
  archivos: no las quites.
- **Licencia:** `LICENSE` pasa a ser MIT a nombre de `--titular`, con el año
  actual. `LICENSE-PLANTILLA` viaja sin cambios: es el aviso MIT del código que
  viene de la plantilla, que su licencia exige conservar. La prueba falla si deja
  de coincidir con la licencia de la plantilla.
- Reemplaza una **lista cerrada** de nombres. Si agregas un contenedor nuevo con el prefijo de la plantilla, súmalo a `RECURSOS` en `init-project.mjs`.
- No armes esos nombres al ejecutar, juntando el prefijo con una variable: escribilos enteros, o no se pueden renombrar. Las pruebas lo detectan.
- Mientras el repo sea la plantilla, una prueba lo recorre entero y falla si quedaría algún nombre conocido o si una regla ya no encuentra nada.

### `test:init`: probar la inicialización

Solo existe en la plantilla: `project:init` quita el comando y su trabajo del CI.

```bash
pnpm test:init                   # todo: unos 5 minutos
pnpm test:init --solo-herencia   # inicializar y revisar lo heredado: segundos
pnpm test:init --sin-mobile      # sin Flutter
```

Copia a una carpeta temporal lo que git versionaría, la inicializa, comprueba que
no herede nada de la plantilla y corre: instalación con el lockfile congelado,
tipos del contrato, `.env`, los dos compose, scripts, web, backend y mobile.
Necesita Docker, JDK 21, Flutter y red. No toca tu carpeta ni tus `.env`;
`--conservar` deja la copia para revisarla.

No levanta el sistema ni corre las pruebas de navegador o de producción.

Algo nuevo que **no deba heredarse** se marca (`<!-- plantilla:... -->` en
Markdown, `# plantilla:solo` en el CI), recibe su regla en `init-project.mjs` y
su comprobación en `ensayo-init.mjs`.

## `setup:env`: preparar los `.env` en un paso

Crea (o completa) los `.env` de los cuatro proyectos a partir de sus
`.env.example`, con secretos aleatorios. Solo necesita Node; no instala nada.

```bash
pnpm setup:env          # crea/completa los .env
pnpm setup:env:check    # no escribe nada; falla si falta algo o queda un CAMBIAME
```

- **Nunca pisa un valor que ya existe.** Solo reemplaza lo que sigue diciendo
  `CAMBIAME` y agrega las claves que el `.env.example` tiene y tu `.env` no.
  Se puede correr las veces que haga falta.
- **No imprime los secretos.** El reporte dice cuántos generó, no cuáles. Están
  en cada `.env` (ignorado por git, con permisos 600 en Linux/macOS).
- **Mantiene los archivos sincronizados:** el `.env` del backend toma de la raíz
  la misma contraseña de Postgres, del rol `app_runtime`, de Redis y de MinIO, y
  las mismas claves `JWT_SECRET` y `REFRESH_TOKEN_SECRET`.
- `setup:env:check` falla si falta una clave, queda un `CAMBIAME` o un valor compartido (contraseñas, claves, usuarios) **difiere** entre el `.env` de la raíz y el del backend; muestra solo los nombres. Si la URL local de la base usa otro puerto u otro nombre, solo avisa. Ninguno de los dos comandos pisa un valor existente: se igualan a mano. Ojo: cambiar el `.env` no cambia la contraseña de un Postgres ya creado.
- **Qué te toca a ti:** cambiar `INITIAL_ADMIN_EMAIL` (el script avisa si sigue
  con el valor de ejemplo), y los nombres de base y usuario si el proyecto usa
  otros. Los secretos que generó los puedes leer del `.env` (ej. la contraseña
  del administrador inicial).
- Los tests del script: `pnpm test:scripts`.

## `db:backup` / `db:verify` / `db:restore`: respaldo y restauración de Postgres

```bash
pnpm db:backup              # backups/<base>-<fecha>.dump (formato custom de pg_dump)
pnpm db:backup --keep 7     # y conserva solo los 7 más recientes
pnpm db:verify              # restaura el último respaldo en una base TEMPORAL, comprueba
                            # migraciones/tablas/usuarios/permisos y la borra (tu base real no se toca)
pnpm db:restore backups/<archivo>.dump --confirmar
                            # REEMPLAZA la base real (backend detenido)
```

- Requiere el stack levantado (`docker compose up`). Con `--prod` usa `docker-compose.prod.yml`.
- Un respaldo que nunca se restauró no es un respaldo: corre `db:verify` después de cada `db:backup`.
- Contiene datos reales (hashes de contraseñas, bitácora): `backups/` está en `.gitignore`. Guardalo cifrado y fuera de la máquina.
- **`db:restore`** se niega sin `--confirmar`, sin un archivo explícito o con el backend en marcha. Crea el rol `app_runtime` si falta (usa `APP_RUNTIME_PASSWORD` del `.env`), restaura en **una sola transacción** (si falla, la base no cambia) y **revoca todas las sesiones**, porque el respaldo revive las que se cerraron después. Los access token ya emitidos siguen valiendo hasta 15 minutos. Sirve sobre un servidor vacío: ver [INFRAESTRUCTURA.md](../docs/INFRAESTRUCTURA.md#7d-respaldos-de-la-base). No uses `pg_restore` a mano.
- Tests: `pnpm test:scripts`.

## `openapi:sync` / `openapi:types`: contrato de la API para los clientes

```bash
pnpm openapi:sync     # con el backend de dev levantado: guarda docs/api/openapi.json
pnpm openapi:types    # genera projects/frontend/src/shared/api/schema.d.ts desde ese snapshot
pnpm openapi:sync --check   # falla si el backend en vivo ya no coincide con el snapshot
```

- El snapshot (`docs/api/openapi.json`) **se versiona**: es el contrato, y su diff en un PR
  muestra exactamente qué cambió para frontend y mobile. Se normaliza (claves ordenadas, sin `servers`).
- El test `OpenApiContractTest` (backend) falla si el contrato publicado difiere del snapshot:
  si cambias un endpoint o un DTO, corre `openapi:sync` y commitea el snapshot con el cambio.
- El CI regenera los tipos y falla si no coinciden con los commiteados. Los dos
  archivos están marcados como generados en `.gitattributes`.
- `schema.d.ts` se **genera, no se edita a mano**. Sí se commitea, para que el build y el
  CI no dependan del backend, y reemplaza escribir a mano los tipos de request/response del
  frontend. Mobile (Dart) no usa el contrato: sus modelos se escriben a mano.
- Tests: `pnpm test:scripts`.

## `update-deps`: actualizar y validar las dependencias

Actualiza las dependencias de los tres proyectos y comprueba que todo sigue
funcionando. Corre, en orden:

1. **Frontend / workspace**: `pnpm up -r`, `pnpm install`, `pnpm outdated -r`
   (mayores pendientes), `pnpm audit`, y después lint, tests y build del
   frontend.
2. **Mobile**: `flutter pub upgrade`, `flutter pub outdated`, `flutter analyze`
   y `flutter test`.
3. **Backend**: `mvnw -U versions:display-dependency-updates` y `mvnw verify`
   (compila, corre los tests y los de integración con Testcontainers; los de
   Testcontainers necesitan Docker).

Solo sube dentro del rango compatible: las versiones **mayores** se deciden
una por una (`pnpm outdated -r` te muestra las pendientes). No commitea nada,
revisa `git diff` antes.

```powershell
# Windows (desde la raíz del repo)
powershell -ExecutionPolicy Bypass -File .\scripts\dependencias\update-deps.ps1
```

```bash
# Linux / macOS (desde la raíz del repo)
bash scripts/dependencias/update-deps.sh
```

### El log

Todo lo que sale en pantalla también se guarda en `update-deps.log` en la raíz
(ignorado por git), para poder compartirlo sin copiar la terminal. En la
versión de Windows cada paso queda marcado con `>>> título` y
`<<< exit code: N`: un `0` es que pasó, cualquier otro número es que falló.

> El log de Windows mezcla dos codificaciones (PowerShell 5.1 escribe UTF-16 con
> `Tee-Object` y UTF-8 con `Set-Content`). Para leerlo desde Python, quita los
> bytes `\x00` antes de decodificar como UTF-8.

La actualización automática semanal de dependencias (Maven, npm, pub, Docker y
GitHub Actions) la hace además `.github/dependabot.yml`.

## `test:prod`: producción de punta a punta

```bash
pnpm test:prod
```

Levanta `docker-compose.prod.yml` con secretos, certificado y volúmenes descartables, comprueba que funciona, borra los datos, restaura un respaldo en un servidor vacío y limpia. Necesita Docker, `openssl` (en Windows viene con Git) y los puertos `18080` y `18443` libres. Se niega a correr si hay contenedores con los nombres del proyecto (`docker compose down` antes; **no** uses `-v`, que borra tus datos). Deja las imágenes construidas con el tag `e2e-prod`. Tarda varios minutos. Es la misma prueba que corre el job `docker` de CI.


## `test:e2e`: pruebas de navegador

```bash
pnpm --dir projects/frontend exec playwright install chromium   # solo la primera vez
pnpm test:e2e
pnpm test:e2e sesiones                                          # un solo archivo
```

Necesita Docker y JDK 21. Levanta Postgres, Redis y Mailpit desechables
(prefijo `e2e-nav-`), compila y arranca el backend, arranca la web, corre
Playwright y lo borra todo. No lee ningún `.env` ni usa tu base de desarrollo.

Usa los puertos 25432, 26379, 21025, 28025, 28080 y 25173, solo en `127.0.0.1`.
Si alguno está ocupado, o ya hay un contenedor con esos nombres, se detiene sin
tocar nada. Si lo interrumpes (Ctrl+C), limpia antes de salir; en Linux lo
comprueba `e2e-interrupcion.test.mjs` con sustitutos de Docker, Java y el
navegador. Si el proceso muere de golpe (o Docker termina de crear un
contenedor después de la limpieza) y quedan restos:

```bash
docker rm -f -v e2e-nav-postgres e2e-nav-redis e2e-nav-mailpit
```

Cuando algo falla, el informe queda en `projects/frontend/playwright-report/` y
las trazas y el log del backend en `projects/frontend/test-results/`.
