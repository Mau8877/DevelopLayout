# UT-HUI-PUBLICACIONMOVIL-SEG-01 — Verificación de seguridad

| Campo | Valor |
|-------|-------|
| **Código** | `UT-HUI-PUBLICACIONMOVIL-SEG-01` |
| **Nombre** | Verificación de seguridad |
| **Historia** | HU-INICIAL-PublicacionMovil-SEG |
| **Depende de** | `UT-HUI-PUBLICACIONMOVIL-MOB-01` |

## Antes de implementar

[SEGURIDAD_OWASP.md](../../../../.claude/rules/SEGURIDAD_OWASP.md).

## Solicitud de negocio

Comprobar con evidencia lo que construye la historia.

## Objetivo

La tabla de controles de la historia, completa.

## Alcance

Revisar lo que construyeron las demás unidades y sus pruebas de abuso. La
evidencia del sistema completo está en el
[informe](../../../seguridad/AUDITORIA_OWASP.md).

Archivos esperados (crear/tocar): esta ficha.

## Seguridad

Es el objeto de la unidad.

## Fuera de alcance (no tocar)

Controles que esta historia no cambia.

## Resultado esperado

La tabla de abajo, sin ningún `No cumple`.

## Validación

1. Los comandos de [Cómo repetir las comprobaciones](../../../seguridad/AUDITORIA_OWASP.md#cómo-repetir-las-comprobaciones).

## Resultado de la verificación

No toca el backend: no aplica API Security Top 10.

| Control | Estado | Evidencia |
| --- | --- | --- |
| A01 | No aplica | La historia solo cambia cómo se firma y compila. |
| A02 | Cumple | `flutter build apk --release` sin clave falla (compilación real) y `plataforma_segura_test.dart` |
| A03 | No aplica | La historia solo cambia cómo se firma y compila. |
| A04 | Cumple | `plataforma_segura_test.dart`: la clave de firma no puede entrar al repositorio |
| A05 | No aplica | La historia solo cambia cómo se firma y compila. |
| A06 | Cumple | Sección de Seguridad de la historia, cubierta por CA01 |
| A07 | No aplica | La historia solo cambia cómo se firma y compila. |
| A08 | Cumple | `apksigner` muestra la clave usada; nunca la de depuración |
| A09 | No aplica | La historia solo cambia cómo se firma y compila. |
| A10 | No aplica | La historia solo cambia cómo se firma y compila. |
| STORAGE | No aplica | La historia solo cambia cómo se firma y compila. |
| CRYPTO | Cumple | No hay claves en el repositorio (`codigo-seguro.test.mjs`, gitleaks) |
| AUTH | No aplica | La historia solo cambia cómo se firma y compila. |
| NETWORK | No aplica | La historia solo cambia cómo se firma y compila. |
| PLATFORM | No aplica | La historia solo cambia cómo se firma y compila. |
| CODE | Cumple | Compilaciones reales con `flutter build apk --release`: sin clave, con una desechable (`apksigner verify --print-certs`), ofuscada y sin ofuscar |
| RESILIENCE | No aplica | La historia solo cambia cómo se firma y compila. |
| PRIVACY | No aplica | La historia solo cambia cómo se firma y compila. |

**Hallazgos:** H-15 del informe.
**Sin verificar:** nada de lo que cambia esta historia.
