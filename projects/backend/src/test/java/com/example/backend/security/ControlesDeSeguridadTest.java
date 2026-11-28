package com.example.backend.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.example.backend.support.PostgresRuntimeIntegrationTest;
import com.jayway.jsonpath.JsonPath;

/** Comprobaciones transversales de la auditoría OWASP, con la configuración base (la de producción). */
@SpringBootTest
@AutoConfigureMockMvc
class ControlesDeSeguridadTest extends PostgresRuntimeIntegrationTest {

    private static final String ADMIN = "{\"email\":\"admin@test.local\",\"password\":\"TestAdmin12345\"}";

    @Autowired
    private MockMvc mvc;

    private String token;

    @BeforeEach
    void entrar() throws Exception {
        MvcResult login = mvc.perform(post("/api/v1/auth/login").header("X-Client-Type", "mobile")
                .contentType(MediaType.APPLICATION_JSON).content(ADMIN)).andExpect(status().isOk()).andReturn();
        token = JsonPath.read(login.getResponse().getContentAsString(), "$.data.accessToken");
    }

    private MockHttpServletRequestBuilder comoAdmin(MockHttpServletRequestBuilder peticion) {
        return peticion.header("X-Client-Type", "mobile").header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
    }

    private MockHttpServletRequestBuilder buscarUsuarios(String body) {
        return comoAdmin(post("/api/v1/users/search")).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    // --- API3: el cliente no controla campos que no le corresponden ---

    @ParameterizedTest
    @ValueSource(strings = {
        "{\"email\":\"a@test.local\",\"roles\":[\"USUARIO\"],\"estado\":\"ACTIVO\"}",
        "{\"email\":\"a@test.local\",\"roles\":[\"USUARIO\"],\"passwordHash\":\"x\"}",
        "{\"email\":\"a@test.local\",\"roles\":[\"USUARIO\"],\"codigo\":\"1f0e2d3c-0000-4000-8000-000000000000\"}"
    })
    void unaPropiedadQueElClienteNoControla_seRechaza(String body) throws Exception {
        mvc.perform(comoAdmin(post("/api/v1/users")).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());

        assertThat(dueno().queryForObject(
                "SELECT count(*) FROM authentication.usuario WHERE email = 'a@test.local'", Long.class)).isZero();
    }

    @Test
    void lasRespuestasNoExponenElIdInternoNiElHash() throws Exception {
        String cuerpo = mvc.perform(buscarUsuarios("{}")).andExpect(status().isOk()).andReturn()
                .getResponse().getContentAsString();

        assertThat(cuerpo).doesNotContain("\"id\"", "passwordHash", "password_hash", "$2a$");
    }

    // --- API4: ningún listado entrega páginas sin límite ---

    @Test
    void ningunListadoAceptaMasDe100PorPagina() throws Exception {
        List<MockHttpServletRequestBuilder> listados = List.of(
                buscarUsuarios("{\"pageSize\":101}"),
                comoAdmin(post("/api/v1/admin/sessions/search")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@test.local\",\"pageSize\":101}"),
                comoAdmin(get("/api/v1/audit-log")).param("pageSize", "101"),
                comoAdmin(get("/api/v1/auth/sessions")).param("pageSize", "101"));

        for (MockHttpServletRequestBuilder listado : listados) {
            mvc.perform(listado).andExpect(status().isBadRequest());
        }
    }

    // --- A05: lo que escribe la persona es un dato, nunca parte de la consulta ---

    @ParameterizedTest
    @ValueSource(strings = {"' OR '1'='1", "'; DROP TABLE authentication.usuario; --", "%", "_", "\\\\"})
    void unTextoDeBusquedaHostil_noCambiaLaConsulta(String texto) throws Exception {
        String body = "{\"search\":\"" + texto + "\"}";

        mvc.perform(buscarUsuarios(body)).andExpect(status().isOk()).andExpect(jsonPath("$.meta.totalItems").value(0));
        mvc.perform(comoAdmin(get("/api/v1/audit-log")).param("filter[action]", texto))
                .andExpect(status().isOk()).andExpect(jsonPath("$.meta.totalItems").value(0));
        assertThat(dueno().queryForObject("SELECT count(*) FROM authentication.usuario", Long.class)).isPositive();
    }

    // --- A02 y A10: la configuración base no publica nada de más ---

    @ParameterizedTest
    @ValueSource(strings = {"/v3/api-docs", "/swagger-ui/index.html", "/swagger-ui.html"})
    void sinElPerfilDeDesarrollo_noHayDocumentacionDeLaApi(String ruta) throws Exception {
        mvc.perform(comoAdmin(get(ruta))).andExpect(status().isNotFound());
    }

    @Test
    void elEstadoPublicoNoCuentaNadaDeLaInfraestructura() throws Exception {
        String cuerpo = mvc.perform(get("/health")).andExpect(status().isOk()).andReturn()
                .getResponse().getContentAsString();

        assertThat(cuerpo).doesNotContain("components", "details", "PostgreSQL", "version");
    }

    @Test
    void unErrorNoRevelaClasesNiTrazas() throws Exception {
        for (MockHttpServletRequestBuilder peticion : List.of(
                buscarUsuarios("{mal formado"),
                comoAdmin(get("/api/v1/no-existe")),
                comoAdmin(get("/api/v1/audit-log")).param("from", "ayer"))) {
            MvcResult resultado = mvc.perform(peticion).andReturn();

            assertThat(resultado.getResponse().getStatus()).isBetween(400, 499);
            assertThat(resultado.getResponse().getContentAsString())
                    .doesNotContain("Exception", "org.spring", "com.example", "at java.", "SQL");
        }
    }

    @Test
    void lasRespuestasDeLaApiNoSeGuardanEnCacheNiSeInterpretanDeOtraForma() throws Exception {
        mvc.perform(comoAdmin(get("/api/v1/auth/me")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-cache, no-store, max-age=0, must-revalidate"));
    }

    // --- API8: CORS ---

    @Test
    void unOrigenAjenoNoPasaElPreflightDeLaApi() throws Exception {
        mvc.perform(options("/api/v1/auth/login").header(HttpHeaders.ORIGIN, "https://ajeno.example")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    // --- A04: cookies y contraseñas ---

    @Test
    void lasCookiesDeSesionVanProtegidas() throws Exception {
        List<String> cookies = mvc.perform(post("/api/v1/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content(ADMIN))
                .andExpect(status().isOk()).andReturn().getResponse().getHeaders(HttpHeaders.SET_COOKIE).stream()
                .filter(c -> c.startsWith("accessToken=") || c.startsWith("refreshToken=")).toList();

        assertThat(cookies).hasSize(2)
                .allSatisfy(c -> assertThat(c).contains("HttpOnly", "Secure", "SameSite=Strict"));
    }

    @Test
    void lasContrasenasQueCreaLaAplicacionVanConBcrypt() throws Exception {
        // La cuenta del administrador inicial y una dada de alta por la API. La base la
        // comparten otras pruebas, que insertan filas con valores inventados.
        mvc.perform(comoAdmin(post("/api/v1/users")).contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"hash@test.local\",\"roles\":[\"USUARIO\"]}"))
                .andExpect(status().isCreated());

        assertThat(dueno().queryForList("SELECT password_hash FROM authentication.usuario "
                + "WHERE email IN ('admin@test.local', 'hash@test.local')", String.class))
                .hasSize(2).allSatisfy(hash -> assertThat(hash).matches("^\\$2[aby]\\$1[0-9]\\$.{53}$"));
    }
}
