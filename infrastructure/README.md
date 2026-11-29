# Infrastructure

Configuración de la infraestructura de desarrollo y producción. Los
`docker-compose*.yml` están en la raíz del repo; esta carpeta tiene lo que
monta cada servicio:

| Carpeta | Contenido |
| --- | --- |
| `nginx/` | `nginx.conf` (proxy de desarrollo, HTTP + WebSockets para Vite) y `nginx.prod.conf` (producción: TLS, HSTS, CSP). `Dockerfile`: imagen parcheada del proxy de producción |
| `postgres/init/` | Scripts de inicialización de Postgres (vacía por ahora) |
| `redis/` | `redis.conf` (memoria sin desalojo y persistencia AOF; la contraseña viene del `.env`) |
| `minio/` | `create-buckets.sh`: crea el bucket privado al levantar el stack (lo corre `minio-init`, con imagen fijada por digest) |
| `prometheus/` | `prometheus.yml`: scrapea las métricas del backend. `alerts.yml` (reglas de alerta) y `alerts.test.yml` (sus casos) |
| `alertmanager/` | `iniciar.sh`: arma la configuración al arrancar y envía las alertas por correo |
| `grafana/` | Provisioning del datasource de Prometheus |
| `docker/` | Reservada para configuración Docker adicional (vacía por ahora) |

El correo de desarrollo (Mailpit) no necesita archivos: se configura en
`docker-compose.yml`.

Detalle de cada servicio, volúmenes y variables de entorno en
[`docs/INFRAESTRUCTURA.md`](../docs/INFRAESTRUCTURA.md).
