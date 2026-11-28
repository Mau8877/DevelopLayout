package com.example.backend.common.exception;

import com.example.backend.common.idioma.Mensajes;
import org.apache.tomcat.util.http.InvalidParameterException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.TypeMismatchException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.ErrorResponse;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.example.backend.common.response.ApiResponse;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private final Mensajes mensajes;

    public GlobalExceptionHandler(Mensajes mensajes) {
        this.mensajes = mensajes;
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Object>> handleBusinessException(BusinessException ex) {
        return ResponseEntity.status(ex.getHttpStatus())
                .body(ApiResponse.error(ex.getErrorCode(), mensajes.de(ex.getMessage(), ex.getArgumentos())));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> handleValidationException(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(FieldError::getDefaultMessage)
                .orElseGet(() -> mensajes.de("common.error.datosInvalidos"));

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("ERR_SYS_01", message));
    }

    // * Body ilegible: JSON mal formado o con propiedades desconocidas (mass assignment).
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponse<Object>> handleNotReadable(HttpMessageNotReadableException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("ERR_SYS_01", mensajes.de("common.error.cuerpoInvalido")));
    }

    // * Los rechazos de @PreAuthorize se relanzan: Spring Security los convierte
    // * en 401/403 (RestAuthenticationEntryPoint / RestAccessDeniedHandler).
    @ExceptionHandler({AccessDeniedException.class, AuthenticationException.class})
    public void handleSecurityException(RuntimeException ex) {
        throw ex;
    }

    // * Parámetro de ruta o de query que no se puede convertir al tipo esperado.
    @ExceptionHandler(TypeMismatchException.class)
    public ResponseEntity<ApiResponse<Object>> handleTypeMismatch(TypeMismatchException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("ERR_SYS_01", mensajes.de("common.error.datosInvalidos")));
    }

    // * Consulta que Tomcat no puede leer (`?=`, `%zz`): la envió mal el cliente. Sin
    // * esto era un 500 que cualquiera provocaba, con su ERROR en el log y su alerta.
    @ExceptionHandler(InvalidParameterException.class)
    public ResponseEntity<ApiResponse<Object>> handleInvalidParameter(InvalidParameterException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("ERR_SYS_01", mensajes.de("common.error.datosInvalidos")));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleUnexpectedException(Exception ex) {
        // * Las excepciones de Spring MVC (ruta, método, parámetros...) ya traen su
        // * status: un error del cliente no es un 500 ni se loguea como ERROR.
        if (ex instanceof ErrorResponse error && error.getStatusCode().is4xxClientError()) {
            return errorDelCliente(error);
        }
        LOG.error("Error interno no controlado", ExcepcionSinMensajes.de(ex));
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("ERR_SYS_00", mensajes.de("common.error.inesperado")));
    }

    private ResponseEntity<ApiResponse<Object>> errorDelCliente(ErrorResponse error) {
        HttpStatusCode status = error.getStatusCode();
        ApiResponse<Object> body = switch (status.value()) {
            case 400 -> ApiResponse.error("ERR_SYS_01", mensajes.de("common.error.datosInvalidos"));
            case 404 -> ApiResponse.error("ERR_SYS_03", mensajes.de("common.error.noExiste"));
            case 405 -> ApiResponse.error("ERR_SYS_04", mensajes.de("common.error.metodo"));
            default -> ApiResponse.error("ERR_SYS_05", mensajes.de("common.error.noCompatible"));
        };
        // * Conserva las cabeceras propias del error (ej. `Allow` en el 405).
        return ResponseEntity.status(status).headers(error.getHeaders()).body(body);
    }
}
