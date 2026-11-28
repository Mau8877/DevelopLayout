package com.example.backend.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import com.example.backend.security.jwt.JwtService;
import com.example.backend.support.PostgresRuntimeIntegrationTest;

/**
 * Quién puede llamar a cada ruta de la API (OWASP A01, API1, API5 y CSRF).
 *
 * * La primera prueba compara esta tabla con las rutas que Spring registra de
 * * verdad: un endpoint nuevo hace fallar la suite hasta que se declara aquí.
 */
@SpringBootTest
@AutoConfigureMockMvc
class MatrizDeAccesoTest extends PostgresRuntimeIntegrationTest {

    enum Acceso { PUBLICO, CON_SESION, SOLO_ADMIN }

    record Ruta(String metodo, String patron, Acceso acceso, String body) {
        String url() {
            return patron.replaceAll("\\{[^}]+}", UUID.randomUUID().toString());
        }

        @Override
        public String toString() {
            return metodo + " " + patron;
        }
    }

    private static final String VACIO = "{}";

    private static final List<Ruta> RUTAS = List.of(
            new Ruta("GET", "/api/v1/auth/csrf", Acceso.PUBLICO, null),
            new Ruta("POST", "/api/v1/auth/login", Acceso.PUBLICO, VACIO),
            new Ruta("POST", "/api/v1/auth/refresh", Acceso.PUBLICO, VACIO),
            new Ruta("POST", "/api/v1/auth/logout", Acceso.PUBLICO, VACIO),
            new Ruta("POST", "/api/v1/auth/password/forgot", Acceso.PUBLICO, VACIO),
            new Ruta("POST", "/api/v1/auth/password/reset", Acceso.PUBLICO, VACIO),
            new Ruta("POST", "/api/v1/auth/invitation/accept", Acceso.PUBLICO, VACIO),
            new Ruta("GET", "/api/v1/auth/me", Acceso.CON_SESION, null),
            new Ruta("GET", "/api/v1/auth/sessions", Acceso.CON_SESION, null),
            new Ruta("DELETE", "/api/v1/auth/sessions/{codigo}", Acceso.CON_SESION, null),
            new Ruta("POST", "/api/v1/auth/sessions/revoke-others", Acceso.CON_SESION, null),
            new Ruta("POST", "/api/v1/auth/password/change", Acceso.CON_SESION, VACIO),
            new Ruta("POST", "/api/v1/admin/sessions/search", Acceso.SOLO_ADMIN, "{\"email\":\"a@test.local\"}"),
            new Ruta("DELETE", "/api/v1/admin/sessions/{codigo}", Acceso.SOLO_ADMIN, null),
            new Ruta("POST", "/api/v1/admin/users/{codigoUsuario}/sessions/revoke", Acceso.SOLO_ADMIN, null),
            new Ruta("GET", "/api/v1/audit-log", Acceso.SOLO_ADMIN, null),
            new Ruta("POST", "/api/v1/users", Acceso.SOLO_ADMIN,
                    "{\"email\":\"nueva@test.local\",\"roles\":[\"USUARIO\"]}"),
            new Ruta("POST", "/api/v1/users/search", Acceso.SOLO_ADMIN, VACIO),
            new Ruta("POST", "/api/v1/users/{codigo}/deactivate", Acceso.SOLO_ADMIN, null),
            new Ruta("POST", "/api/v1/users/{codigo}/reactivate", Acceso.SOLO_ADMIN, null),
            new Ruta("POST", "/api/v1/users/{codigo}/resend-invitation", Acceso.SOLO_ADMIN, null),
            new Ruta("PUT", "/api/v1/users/{codigo}/roles", Acceso.SOLO_ADMIN, "{\"roles\":[\"USUARIO\"]}"));

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JwtService jwt;

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    private RequestMappingHandlerMapping mapeo;

    static Stream<Ruta> privadas() {
        return RUTAS.stream().filter(r -> r.acceso() != Acceso.PUBLICO);
    }

    static Stream<Ruta> deAdministrador() {
        return RUTAS.stream().filter(r -> r.acceso() == Acceso.SOLO_ADMIN);
    }

    static Stream<Ruta> queModifican() {
        return RUTAS.stream().filter(r -> !r.metodo().equals("GET"));
    }

    private static MockHttpServletRequestBuilder peticion(Ruta ruta) {
        MockHttpServletRequestBuilder peticion = request(HttpMethod.valueOf(ruta.metodo()), ruta.url());
        return ruta.body() == null ? peticion : peticion.contentType(MediaType.APPLICATION_JSON).content(ruta.body());
    }

    private int status(MockHttpServletRequestBuilder peticion) throws Exception {
        return mvc.perform(peticion).andReturn().getResponse().getStatus();
    }

    @Test
    void todaRutaDeLaApiEstaDeclaradaEnLaMatriz() {
        List<String> registradas = new ArrayList<>();
        mapeo.getHandlerMethods().forEach((info, metodo) -> info.getPatternValues().stream()
                .filter(patron -> patron.startsWith("/api/"))
                .forEach(patron -> {
                    assertThat(info.getMethodsCondition().getMethods()).as("verbo de %s", patron).isNotEmpty();
                    info.getMethodsCondition().getMethods().forEach(verbo -> registradas.add(verbo.name() + " " + patron));
                }));

        assertThat(new TreeSet<>(registradas))
                .isEqualTo(RUTAS.stream().map(Ruta::toString).collect(Collectors.toCollection(TreeSet::new)));
    }

    @ParameterizedTest
    @MethodSource("privadas")
    void sinSesion_respondeNoAutenticado(Ruta ruta) throws Exception {
        assertThat(status(peticion(ruta).header("X-Client-Type", "mobile"))).isEqualTo(401);
    }

    @ParameterizedTest
    @MethodSource("privadas")
    void conUnTokenInventado_respondeNoAutenticado(Ruta ruta) throws Exception {
        String sinFirmaValida = jwt.emitir(UUID.randomUUID(), List.of("SUPER_ADMIN"), UUID.randomUUID()) + "x";

        assertThat(status(peticion(ruta).header("X-Client-Type", "mobile")
                .header("Authorization", "Bearer " + sinFirmaValida))).isEqualTo(401);
    }

    @ParameterizedTest
    @MethodSource("deAdministrador")
    void conRolDeUsuario_respondeProhibido(Ruta ruta) throws Exception {
        String usuario = jwt.emitir(UUID.randomUUID(), List.of("USUARIO"), UUID.randomUUID());

        assertThat(status(peticion(ruta).header("X-Client-Type", "mobile")
                .header("Authorization", "Bearer " + usuario))).isEqualTo(403);
    }

    @ParameterizedTest
    @MethodSource("queModifican")
    void desdeUnNavegadorSinTokenCsrf_respondeProhibido(Ruta ruta) throws Exception {
        assertThat(status(peticion(ruta))).isEqualTo(403);
    }

    @Test
    void ningunEndpointDeAdministracionDelFrameworkQuedaExpuesto() throws Exception {
        String admin = jwt.emitir(UUID.randomUUID(), List.of("SUPER_ADMIN"), UUID.randomUUID());
        Map<String, Integer> esperado = Map.of("sinSesion", 401, "conSesion", 404);

        for (String ruta : List.of("/actuator", "/env", "/beans", "/heapdump", "/threaddump", "/loggers", "/mappings",
                "/configprops", "/shutdown", "/metrics", "/h2-console")) {
            assertThat(status(request(HttpMethod.GET, ruta))).as(ruta).isEqualTo(esperado.get("sinSesion"));
            assertThat(status(request(HttpMethod.GET, ruta).header("X-Client-Type", "mobile")
                    .header("Authorization", "Bearer " + admin)))
                    .as(ruta).isEqualTo(esperado.get("conSesion"));
        }
    }
}
