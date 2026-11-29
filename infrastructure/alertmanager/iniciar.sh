#!/bin/sh
# Arma la configuración de Alertmanager desde el entorno (no admite variables en su
# archivo) y lo arranca. Las alertas se envían por correo.
#
# ! La contraseña SMTP va a un archivo aparte, en /tmp (memoria), nunca a los logs.
set -eu
umask 077

: "${ALERT_EMAIL_TO:?Define ALERT_EMAIL_TO: a quién avisan las alertas}"
: "${SMTP_HOST:?Define SMTP_HOST}"
: "${MAIL_FROM:?Define MAIL_FROM}"

DESTINO="${ALERTMANAGER_CONFIG:-/tmp/alertmanager.yml}"
CLAVE="${DESTINO%.yml}.smtp-password"

# Valor entre comillas simples de YAML (una comilla se duplica). Sin saltos de línea.
comillas() {
  printf "'%s'" "$(printf '%s' "$1" | tr -d '\r\n' | sed "s/'/''/g")"
}

case "${SMTP_STARTTLS:-true}" in
  true | false) ;;
  *) echo 'SMTP_STARTTLS debe ser true o false' >&2; exit 1 ;;
esac

{
  echo 'global:'
  echo "  smtp_smarthost: $(comillas "${SMTP_HOST}:${SMTP_PORT:-587}")"
  echo "  smtp_from: $(comillas "$MAIL_FROM")"
  echo "  smtp_require_tls: ${SMTP_STARTTLS:-true}"
  if [ -n "${SMTP_USERNAME:-}" ]; then
    printf '%s' "${SMTP_PASSWORD:-}" > "$CLAVE"
    echo "  smtp_auth_username: $(comillas "$SMTP_USERNAME")"
    echo "  smtp_auth_password_file: $(comillas "$CLAVE")"
  fi
  cat <<'YAML'
route:
  receiver: correo
  group_by: [alertname]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
receivers:
  - name: correo
    email_configs:
YAML
  echo "      - to: $(comillas "$ALERT_EMAIL_TO")"
  echo '        send_resolved: true'
} > "$DESTINO"

[ "${1:-}" = '--solo-generar' ] && exit 0

exec /bin/alertmanager --config.file="$DESTINO" --storage.path=/alertmanager --cluster.listen-address=
