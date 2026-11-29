package com.example.backend.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import com.example.backend.support.PostgresRuntimeIntegrationTest;

/**
 * Reglas de base de datos que vale cualquier tabla, también las que se agreguen después
 * (BASE_DE_DATOS_PRIVADA_RLS.md y SCHEMAS_BD_BACKEND.md). Mira el esquema ya migrado.
 */
@SpringBootTest
class SeguridadDelEsquemaTest extends PostgresRuntimeIntegrationTest {

    /** Las de docs/seguridad/RLS_EXCEPCIONES.md. Agregar una es una decisión que se registra allí. */
    private static final Set<String> SIN_RLS =
            Set.of("public.flyway_schema_history", "public.system_metadata", "authentication.rol");

    private static final String TABLAS = "SELECT n.nspname || '.' || c.relname FROM pg_class c "
            + "JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relkind IN ('r', 'p') "
            + "AND n.nspname NOT IN ('pg_catalog', 'information_schema') AND n.nspname NOT LIKE 'pg_toast%' ";

    @Test
    void todaTablaTieneRlsActivadoForzadoYConPoliticas() {
        List<String> sinProteger = dueno().queryForList(TABLAS
                + "AND (NOT c.relrowsecurity OR NOT c.relforcerowsecurity "
                + "OR NOT EXISTS (SELECT 1 FROM pg_policy p WHERE p.polrelid = c.oid))", String.class);

        assertThat(sinProteger).filteredOn(tabla -> !SIN_RLS.contains(tabla)).isEmpty();
    }

    @Test
    void enLasTablasSinRlsLaAplicacionNoPuedeEscribir() {
        List<String> conEscritura = dueno().queryForList(TABLAS
                + "AND NOT c.relrowsecurity AND (has_table_privilege('app_runtime', c.oid, 'INSERT') "
                + "OR has_table_privilege('app_runtime', c.oid, 'UPDATE') "
                + "OR has_table_privilege('app_runtime', c.oid, 'DELETE'))", String.class);

        assertThat(conEscritura).isEmpty();
    }

    @Test
    void ningunaTablaDeNegocioViveEnPublic() {
        assertThat(dueno().queryForList(TABLAS + "AND n.nspname = 'public'", String.class))
                // La de ejemplo puede no estar: un proyecto nuevo puede borrar su migración.
                .isSubsetOf("public.flyway_schema_history", "public.system_metadata");
    }

    @Test
    void laAplicacionNoEsSuperusuarioNiSeSaltaRlsNiPuedeCrearObjetos() {
        assertThat(dueno().queryForObject(
                "SELECT rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole FROM pg_roles WHERE rolname = 'app_runtime'",
                Boolean.class)).isFalse();
        assertThat(dueno().queryForList("SELECT nspname FROM pg_namespace WHERE nspname NOT LIKE 'pg\\_%' "
                + "AND nspname <> 'information_schema' AND has_schema_privilege('app_runtime', oid, 'CREATE')",
                String.class)).isEmpty();
    }
}
