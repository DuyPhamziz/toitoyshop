package com.example.config;

import com.example.auth.entity.Role;
import com.example.auth.entity.User;
import com.example.auth.repository.RoleRepository;
import com.example.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Minimal initializer: creates ROLES and ONE admin account ONLY.
 * All demo/test data (products, orders, customers) must be seeded via SQL migrations
 * or the admin panel — never hardcoded in Java source files.
 *
 * To enable demo user seeding (ONLY for local development), set:
 *   app.demo-data.enabled=true
 * in application.properties or via environment variable.
 */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class DemoDataInitializer {

    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner initBaseData(
            UserRepository userRepository,
            RoleRepository roleRepository
    ) {
        return args -> {
            // ===== ALWAYS create roles =====
            upsertRole(roleRepository, "customer", "Customer role");
            upsertRole(roleRepository, "staff",    "Staff role");
            Role adminRole = upsertRole(roleRepository, "admin", "Administrator role");
            log.info("Roles initialized.");

            // ===== ALWAYS create ONE admin (if not exists) =====
            if (userRepository.findByEmailAndDeletedFalse("admin@example.com").isEmpty()) {
                User admin = User.builder()
                        .username("admin")
                        .email("admin@example.com")
                        .phone("0987654321")
                        .role(adminRole)
                        .build();
                admin.setPassword(passwordEncoder.encode("admin123456"));
                userRepository.save(admin);
                log.warn("DEFAULT ADMIN CREATED: admin@example.com / admin123456 — CHANGE THIS PASSWORD IN PRODUCTION!");
            } else {
                log.info("Admin account already exists, skipping.");
            }

            // NOTE: All demo customers, products, orders, and product views are NOT
            // seeded here. Real data comes from the PostgreSQL database.
            // For development data, use SQL migration files in resources/db/migration/
            // or the admin panel at /admin.
            log.info("Base initialization complete. Real product/order data comes from the database.");
        };
    }

    private Role upsertRole(RoleRepository roleRepository, String name, String note) {
        return roleRepository.findByNameIgnoreCase(name)
                .map(existing -> {
                    existing.setNote(note);
                    existing.setName(name);
                    return roleRepository.save(existing);
                })
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name(name)
                        .note(note)
                        .build()));
    }
}
