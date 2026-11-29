package com.example.backend.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

import com.example.backend.security.jwt.JwtService;
import com.example.backend.support.PostgresRuntimeIntegrationTest;

/**
 * Una consulta mal formada es un error del cliente, nunca del servidor (A10). El caso
 * `?=` (parámetro sin nombre) lo encontró OWASP ZAP. Se envía por un socket: así la
 * dirección llega tal cual, contra un servidor real.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ParametrosMalFormadosHttpTest extends PostgresRuntimeIntegrationTest {

    @LocalServerPort
    private int puerto;

    @Autowired
    private JwtService jwt;

    private String respuesta(String destino) throws IOException {
        String token = jwt.emitir(UUID.randomUUID(), List.of("SUPER_ADMIN"), UUID.randomUUID());
        String peticion = "GET " + destino + " HTTP/1.1\r\nHost: localhost\r\nX-Client-Type: mobile\r\n"
                + "Authorization: Bearer " + token + "\r\nConnection: close\r\n\r\n";
        return enviar(peticion);
    }

    private String enviar(String peticion) throws IOException {
        try (Socket socket = new Socket("localhost", puerto)) {
            socket.setSoTimeout(15_000);
            OutputStream salida = socket.getOutputStream();
            salida.write(peticion.getBytes(StandardCharsets.US_ASCII));
            salida.flush();
            InputStream entrada = socket.getInputStream();
            return new String(entrada.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    @Test
    void unNavegadorSinSesionTampocoProvocaUnErrorDelServidor() throws Exception {
        // La protección CSRF lee los parámetros antes de llegar a un controller.
        for (String consulta : List.of("?=", "?page=%zz", "?_csrf=%")) {
            String peticion = "POST /api/v1/auth/logout" + consulta + " HTTP/1.1\r\nHost: localhost\r\n"
                    + "Content-Type: application/x-www-form-urlencoded\r\nContent-Length: 3\r\n"
                    + "Connection: close\r\n\r\n=%z";

            assertThat(enviar(peticion).lines().findFirst().orElse("sin respuesta")).as(consulta)
                    .matches("HTTP/1\\.1 [24]\\d\\d.*");
        }
    }

    @Test
    void ningunaConsultaMalFormadaProvocaUnErrorDelServidor() throws Exception {
        List<String> consultas = List.of("?=", "?page=10&=", "?=&pageSize=10", "?==x", "?&&&", "?=1&=2",
                "?page=%zz", "?page=%", "?%00=1", "?page[]=1", "?page=1&page=2", "?pageSize=999999999999999999999");
        StringBuilder fallos = new StringBuilder();
        for (String ruta : List.of("/api/v1/auth/sessions", "/api/v1/audit-log", "/api/v1/auth/me")) {
            for (String consulta : consultas) {
                String primeraLinea = respuesta(ruta + consulta).lines().findFirst().orElse("sin respuesta");
                if (!primeraLinea.matches("HTTP/1\\.1 [24]\\d\\d.*")) {
                    fallos.append(ruta).append(consulta).append(" -> ").append(primeraLinea).append('\n');
                }
            }
        }

        assertThat(fallos.toString()).isEmpty();
    }
}
