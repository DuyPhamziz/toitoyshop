package com.example.config;

import com.example.common.dto.ApiResponse;
import com.example.exception.BusinessException;
import com.example.exception.ResourceNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.env.Environment;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Centralized exception handler for the entire API.
 *
 * Design principles:
 * - Every response is wrapped in ApiResponse<T> with a clear success flag.
 * - Error messages shown to end-users are in Vietnamese, short, and actionable.
 * - Internal details (stack traces, exception class names) are only exposed
 *   when a "dev" profile is active — never in production.
 * - Each handler maps a specific exception type → appropriate HTTP status + body.
 *
 * Test scenarios covered:
 *   400 Bad Request        → validation errors, invalid arguments
 *   401 Unauthorized       → bad credentials, missing/invalid JWT
 *   403 Forbidden         → access denied
 *   404 Not Found         → resource not found
 *   409 Conflict          → duplicate data, illegal state
 *   413 Payload Too Large → file upload exceeds limit
 *   422 Unprocessable     → business rule violations (voucher, stock, etc.)
 *   500 Internal Error    → unexpected errors (details hidden in prod)
 */
@Slf4j
@RestControllerAdvice
@RequiredArgsConstructor
public class GlobalExceptionHandler {

    private static final Set<String> DEV_PROFILES = Set.of("dev", "development", "local");

    private final Environment env;

    // ─────────────────────────────────────────────
    //  Business / domain exceptions
    // ─────────────────────────────────────────────

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleBusinessException(
            BusinessException ex, HttpServletRequest request) {

        log.warn("[BUSINESS] path={} code={} msg={}", request.getRequestURI(), ex.getCode(), ex.getMessage());

        Map<String, String> data = new HashMap<>();
        data.put("code", ex.getCode());
        data.put("message", ex.getMessage());

        HttpStatus status = switch (ex.getCode()) {
            // 409 Conflict
            case "OUT_OF_STOCK", "EMPTY_CART", "CART_ITEM_NOT_FOUND",
                 "DUPLICATE_RESOURCE", "INSUFFICIENT_STOCK",
                 "REVIEW_ALREADY_EXISTS" -> HttpStatus.CONFLICT;

            // 422 Unprocessable Entity — business rule violated
            case "INVALID_CODE", "INACTIVE_VOUCHER", "VOUCHER_NOT_STARTED",
                 "VOUCHER_EXPIRED", "VOUCHER_EXHAUSTED", "MIN_ORDER_NOT_MET",
                 "PAYMENT_FAILED", "PAYMENT_CANCELLED",
                 "REVIEW_NOT_ALLOWED", "REVIEW_BLOCKED" -> HttpStatus.UNPROCESSABLE_ENTITY;

            // 400 Bad Request
            case "INVALID_VARIANT", "INVALID_REQUEST", "INVALID_FORMAT" -> HttpStatus.BAD_REQUEST;

            // 401 Unauthorized
            case "UNAUTHORIZED", "TOKEN_EXPIRED", "TOKEN_INVALID" -> HttpStatus.UNAUTHORIZED;

            // 403 Forbidden
            case "FORBIDDEN", "ROLE_NOT_ALLOWED" -> HttpStatus.FORBIDDEN;

            // 404 Not Found
            case "NOT_FOUND", "RESOURCE_NOT_FOUND" -> HttpStatus.NOT_FOUND;

            default -> HttpStatus.BAD_REQUEST;
        };

        return ResponseEntity.status(status).body(
                ApiResponse.<Map<String, String>>builder()
                        .success(false)
                        .message(ex.getMessage())
                        .data(data)
                        .build()
        );
    }

    // ─────────────────────────────────────────────
    //  400 Bad Request — validation
    // ─────────────────────────────────────────────

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidationErrors(
            MethodArgumentNotValidException ex, HttpServletRequest request) {

        Map<String, String> errors = ex.getBindingResult().getAllErrors().stream()
                .collect(Collectors.toMap(
                        e -> e instanceof FieldError fe ? fe.getField() : e.getObjectName(),
                        e -> e.getDefaultMessage() != null ? e.getDefaultMessage() : "Giá trị không hợp lệ",
                        (a, b) -> a  // keep first
                ));

        log.warn("[VALIDATION] path={} errors={}", request.getRequestURI(), errors);

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                ApiResponse.<Map<String, String>>builder()
                        .success(false)
                        .message("Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.")
                        .data(errors)
                        .build()
        );
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleConstraintViolation(
            ConstraintViolationException ex, HttpServletRequest request) {

        Map<String, String> errors = ex.getConstraintViolations().stream()
                .collect(Collectors.toMap(
                        v -> v.getPropertyPath().toString(),
                        v -> v.getMessage(),
                        (a, b) -> a
                ));

        log.warn("[CONSTRAINT_VIOLATION] path={} violations={}", request.getRequestURI(), errors);

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                ApiResponse.<Map<String, String>>builder()
                        .success(false)
                        .message("Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.")
                        .data(errors)
                        .build()
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Object>> handleIllegalArgument(
            IllegalArgumentException ex, HttpServletRequest request) {

        log.warn("[BAD_REQUEST] path={} msg={}", request.getRequestURI(), ex.getMessage());

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                ApiResponse.error(ex.getMessage())
        );
    }

    // ─────────────────────────────────────────────
    //  401 Unauthorized
    // ─────────────────────────────────────────────

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Object>> handleBadCredentials(
            BadCredentialsException ex, HttpServletRequest request) {

        log.warn("[AUTH] path={} reason=bad_credentials", request.getRequestURI());

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                ApiResponse.error("Tên đăng nhập hoặc mật khẩu không đúng.")
        );
    }

    // ─────────────────────────────────────────────
    //  403 Forbidden
    // ─────────────────────────────────────────────

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Object>> handleAccessDenied(
            AccessDeniedException ex, HttpServletRequest request) {

        log.warn("[AUTH] path={} reason=access_denied msg={}", request.getRequestURI(), ex.getMessage());

        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                ApiResponse.error("Bạn không có quyền thực hiện thao tác này.")
        );
    }

    // ─────────────────────────────────────────────
    //  404 Not Found
    // ─────────────────────────────────────────────

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Object>> handleResourceNotFound(
            ResourceNotFoundException ex, HttpServletRequest request) {

        log.warn("[NOT_FOUND] path={} msg={}", request.getRequestURI(), ex.getMessage());

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                ApiResponse.error(ex.getMessage())
        );
    }

    // ─────────────────────────────────────────────
    //  409 Conflict
    // ─────────────────────────────────────────────

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ApiResponse<Object>> handleIllegalState(
            IllegalStateException ex, HttpServletRequest request) {

        log.warn("[CONFLICT] path={} msg={}", request.getRequestURI(), ex.getMessage());

        // "User not authenticated" is a 401, not a 409 Conflict
        String msg = ex.getMessage() != null ? ex.getMessage() : "";
        HttpStatus status = (msg.contains("not authenticated") || msg.contains("authenticated"))
                ? HttpStatus.UNAUTHORIZED
                : HttpStatus.CONFLICT;

        return ResponseEntity.status(status).body(
                ApiResponse.error(ex.getMessage())
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiResponse<Object>> handleDataIntegrity(
            DataIntegrityViolationException ex, HttpServletRequest request) {

        log.warn("[CONFLICT] path={} msg=constraint_violation", request.getRequestURI());

        String message = "Dữ liệu đã tồn tại hoặc vi phạm ràng buộc. Vui lòng kiểm tra lại.";
        if (isDevProfile() && ex.getMessage() != null) {
            log.debug("DataIntegrityViolation: {}", ex.getMessage());
        }

        return ResponseEntity.status(HttpStatus.CONFLICT).body(
                ApiResponse.error(message)
        );
    }

    // ─────────────────────────────────────────────
    //  413 Payload Too Large
    // ─────────────────────────────────────────────

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiResponse<Object>> handleMaxUploadSize(
            MaxUploadSizeExceededException ex, HttpServletRequest request) {

        log.warn("[UPLOAD] path={} reason=file_too_large", request.getRequestURI());

        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(
                ApiResponse.error("Kích thước tệp quá lớn. Vui lòng tải lên tệp nhỏ hơn 10MB.")
        );
    }

    // ─────────────────────────────────────────────
    //  500 Internal Error — catch-all
    // ─────────────────────────────────────────────

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleGenericException(
            Exception ex, HttpServletRequest request) {

        String location = ex.getStackTrace().length > 0
                ? ex.getStackTrace()[0].getClassName() + "." + ex.getStackTrace()[0].getMethodName()
                : "unknown";

        log.error("[UNEXPECTED] path={} location={} msg={} cause={}",
                request.getRequestURI(),
                location,
                ex.getMessage(),
                ex.getCause() != null ? ex.getCause().getMessage() : "none",
                ex
        );

        String message = isDevProfile()
                ? ex.getClass().getSimpleName() + ": " + ex.getMessage()
                : "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau.";

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                ApiResponse.error(message)
        );
    }

    // ─────────────────────────────────────────────
    //  Helpers
    // ─────────────────────────────────────────────

    private boolean isDevProfile() {
        return Arrays.stream(env.getActiveProfiles())
                .anyMatch(p -> DEV_PROFILES.contains(p.toLowerCase()));
    }
}
