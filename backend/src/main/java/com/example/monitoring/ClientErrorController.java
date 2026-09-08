package com.example.monitoring;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Receive client-side error reports from the frontend ErrorBoundary.
 * Errors are logged only (never re-thrown) to avoid feedback loops.
 */
@Slf4j
@RestController
@RequestMapping("/api/errors")
public class ClientErrorController {

    @PostMapping("/client")
    public ResponseEntity<Void> reportClientError(@RequestBody Map<String, Object> payload) {
        String message = payload.getOrDefault("message", "unknown").toString();
        String stack = payload.getOrDefault("stack", "").toString();
        String url = payload.getOrDefault("url", "").toString();
        String componentStack = payload.getOrDefault("componentStack", "").toString();

        log.error("[ClientError] URL: {} | Message: {} | Stack: {} | ComponentStack: {}",
                url, message,
                stack.length() > 200 ? stack.substring(0, 200) + "..." : stack,
                componentStack.length() > 200 ? componentStack.substring(0, 200) + "..." : componentStack
        );

        return ResponseEntity.noContent().build();
    }
}
