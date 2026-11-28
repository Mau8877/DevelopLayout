# UT-HUI-CARGA-SEG-01 — Verificación de seguridad

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-CARGA-SEG-01` |
| **Nombre** | Verificación de seguridad |
| **Historia** | HU-INICIAL-Carga-SEG |
| **Depende de** | `UT-HUI-CARGA-FE-01` |

## Antes de implementar

[SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Solicitud de negocio

Mover el layout y mostrar las pantallas antes no debe dejar ver lo que no corresponde.

## Objetivo

Comprobar con evidencia lo que cambió la historia.

## Alcance

Revisar lo que construyó la unidad de frontend y agregar sus pruebas de abuso.

Archivos esperados (crear/tocar): `projects/frontend/e2e/carga.spec.ts`.

## Seguridad

Es el objeto de la unidad.

## Fuera de alcance (no tocar)

El backend, la app mobile y controles que esta historia no cambia.

## Resultado esperado

La tabla de abajo, sin ningún `No cumple`.

## Validación

1. `pnpm test:e2e` desde la raíz.

## Resultado de la verificación

La historia no toca el backend (no aplica API Security Top 10) ni la app mobile
(no aplica MASVS).

| Control | Estado | Evidencia |
| --- | --- | --- |
| A01 | Cumple | `carga.spec.ts`: «sin rol de administrador, su pantalla no llega a verse ni mientras carga». `administracion.spec.ts`: «sin rol de administrador no se llega a sus pantallas ni a sus datos». `sesiones.spec.ts`: «sin sesión, una ruta protegida lleva al login» |
| A02 | No aplica | No cambia configuración de seguridad, cabeceras ni puertos |
| A03 | No aplica | No agrega ni actualiza dependencias |
| A04 | No aplica | No toca secretos, cifrado ni cookies |
| A05 | No aplica | El esqueleto no recibe datos; los títulos son claves de idioma escritas en las rutas |
| A06 | Cumple | La historia tiene su sección de Seguridad y el CA04, comprobado en A01 |
| A07 | No aplica | No cambia el inicio, la renovación ni el cierre de sesión; las pruebas de `sesiones.spec.ts` siguen pasando |
| A08 | No aplica | No deserializa datos ni carga código de terceros |
| A09 | No aplica | No agrega registros ni cambia lo que se registra |
| A10 | Cumple | `carga.spec.ts`: «si no se puede cargar una pantalla, se ve el error y no un esqueleto sin fin» |

**Hallazgos:** ninguno.
**Sin verificar:** nada de lo que cambia esta historia. Las pruebas corren en Chromium contra el servidor de desarrollo, no contra el build de producción.
