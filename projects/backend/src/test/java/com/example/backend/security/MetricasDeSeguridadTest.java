package com.example.backend.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

import com.example.backend.support.PostgresRuntimeIntegrationTest;

import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;

/**
 * Las alertas (infrastructure/prometheus/alerts.yml) se basan en la métrica de peticiones
 * por código de respuesta. Los 401, 403 y 429 los escriben filtros, antes de llegar a un
 * controller: se comprueba contra un servidor real que igual se cuentan.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "app.ratelimit.login-capacity=1",
    "app.ratelimit.login-refill-per-minute=1"
})
class MetricasDeSeguridadTest extends PostgresRuntimeIntegrationTest {

    @LocalServerPort
    private int puerto;

    @Autowired
    private MeterRegistry metricas;

    private final HttpClient cliente = HttpClient.newHttpClient();

    private int login() throws Exception {
        return pedir(HttpRequest.newBuilder(uri("/api/v1/auth/login"))
                .header("Content-Type", "application/json").header("X-Client-Type", "mobile")
                .POST(HttpRequest.BodyPublishers.ofString("{\"email\":\"nadie@test.local\",\"password\":\"x\"}")));
    }

    private URI uri(String ruta) {
        return URI.create("http://localhost:" + puerto + ruta);
    }

    private int pedir(HttpRequest.Builder peticion) throws Exception {
        return cliente.send(peticion.build(), HttpResponse.BodyHandlers.discarding()).statusCode();
    }

    private long contadas(String status) {
        return metricas.find("http.server.requests").tag("status", status).timers().stream()
                .mapToLong(Timer::count).sum();
    }

    @Test
    void losRechazosDeLosFiltrosSeCuentanPorCodigo() throws Exception {
        assertThat(pedir(HttpRequest.newBuilder(uri("/api/v1/auth/me")))).isEqualTo(401);
        assertThat(pedir(HttpRequest.newBuilder(uri("/api/v1/auth/logout"))
                .POST(HttpRequest.BodyPublishers.noBody()))).isEqualTo(403);
        login();
        assertThat(login()).isEqualTo(429);

        // La medición se cierra después de responder: se espera a que aparezca.
        long limite = System.nanoTime() + Duration.ofSeconds(10).toNanos();
        while (System.nanoTime() < limite && (contadas("401") == 0 || contadas("403") == 0 || contadas("429") == 0)) {
            Thread.onSpinWait();
        }
        assertThat(contadas("401")).isPositive();
        assertThat(contadas("403")).isPositive();
        assertThat(contadas("429")).isPositive();
    }

    @Test
    void elContadorDelTopePorCuentaExisteDesdeElArranque() {
        assertThat(metricas.get("auth.login.account.limit").counter()).isNotNull();
    }
}
