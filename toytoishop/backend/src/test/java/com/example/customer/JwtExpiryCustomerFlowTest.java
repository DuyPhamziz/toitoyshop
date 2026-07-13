package com.example.customer;

import com.example.admin.controller.HelloController;
import com.example.auth.repository.UserRepository;
import com.example.config.SecurityConfig;
import com.example.security.JwtFilter;
import com.example.security.JwtService;
import com.example.security.RateLimitFilter;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = HelloController.class)
@Import({SecurityConfig.class, JwtFilter.class, JwtService.class, RateLimitFilter.class})
@TestPropertySource(properties = {
        "app.jwt.secret=01234567890123456789012345678901",
        "app.jwt.expiration-ms=86400000"
})
class JwtExpiryCustomerFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserRepository userRepository;

    @Test
    void tcKh09_expiredToken_shouldBeRejectedWith401() throws Exception {
        String secret = "01234567890123456789012345678901";
        String expiredToken = Jwts.builder()
                .setSubject("expired@example.com")
                .claim("role", "CUSTOMER")
                .setIssuedAt(new Date(System.currentTimeMillis() - 3600000L))
                .setExpiration(new Date(System.currentTimeMillis() - 60000L))
                .signWith(Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)), SignatureAlgorithm.HS256)
                .compact();

        mockMvc.perform(get("/hello")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized());
    }
}
