# Historia de usuario

| Id | Nombre corto de HU | Prioridad | PHU | Estado |
| --- | --- | --- | --- | --- |
| HU-INICIAL-SUMINISTRO | Comprobar lo que construye el proyecto | Alta |  | Hecha |

> **Validación:** con una huella alterada, `mvnw` y `mvnw.cmd` fallan; `ci-seguridad.test.mjs`, `dependencias-build.test.mjs` y `pnpm audit:build`, que pasa y falla al quitar una anotación (2026-11-28). Quedan hallazgos anotados en herramientas de compilación (P-11).

**Como:** responsable de un proyecto creado con la plantilla
**Quiero:** que lo que se descarga y se usa para construir el sistema esté comprobado
**Para:** no entregar algo alterado o construido con fallos conocidos

**Descripción:**
Al compilar, el sistema comprueba que la herramienta descargada sea la esperada y se detiene si no lo es. Una revisión aparte busca vulnerabilidades conocidas en las librerías de lo que se entrega y de las herramientas, y falla ante las graves.

---

## Conversación/Reglas

**Reglas de negocio**

- Cuándo se corre la revisión y cómo se anota una excepción: [CI_CD](../../.claude/rules/CI_CD.md#herramientas-de-compilación).

---

## Seguridad

- **Datos sensibles:** ninguno.
- **Quién puede hacerlo:** quien compila o publica.
- **Abuso previsible:** entregar una herramienta alterada (CA01) y arrastrar una librería con una vulnerabilidad conocida (CA02).

## Criterios de aceptación

- **CA01:** Dado que la herramienta de compilación descargada no coincide con la huella fijada, la compilación y la integración continua deben fallar.
- **CA02:** Dado que la revisión de dependencias encuentra una vulnerabilidad alta o crítica en lo que se entrega, en una herramienta que se ejecuta o una no anotada en las herramientas de Android, o que no detecta su caso de control, la revisión debe fallar.

## Desarrollador

Pendiente de asignar.
