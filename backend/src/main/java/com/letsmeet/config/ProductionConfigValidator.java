package com.letsmeet.config;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.util.Arrays;
import java.util.List;

@Configuration
@Profile("prod")
public class ProductionConfigValidator {

    private static final Logger log = LoggerFactory.getLogger(ProductionConfigValidator.class);

    private static final List<String> INSECURE_DB_PASSWORDS = Arrays.asList(
            "avi101176",
            "letsmeet_secure_pass_2026",
            "root_secure_pass_2026",
            "password",
            "root",
            "123456"
    );

    private static final List<String> INSECURE_JWT_SECRETS = Arrays.asList(
            "LetsMeetDevSecretKeyForLocalTestingOnlyDoNotUseInProduction2026!",
            "d8a7c6b5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7"
    );

    @Value("${spring.datasource.password:}")
    private String databasePassword;

    @Value("${jwt.secret:}")
    private String jwtSecret;

    @Value("${app.upload.dir:/var/letsmeet/uploads/photos}")
    private String uploadDir;

    @PostConstruct
    public void validateProductionConfiguration() {
        log.info("Executing strict production configuration security validation...");

        if (databasePassword == null || databasePassword.trim().isEmpty()) {
            throw new IllegalStateException("Production Security Failure: DATABASE_PASSWORD environment variable must be supplied.");
        }
        if (INSECURE_DB_PASSWORDS.contains(databasePassword.trim())) {
            throw new IllegalStateException("Production Security Failure: DATABASE_PASSWORD is set to an insecure default password. A real production password is required.");
        }

        if (jwtSecret == null || jwtSecret.trim().isEmpty() || jwtSecret.length() < 32) {
            throw new IllegalStateException("Production Security Failure: JWT_SECRET must be supplied and contain at least 32 characters.");
        }
        if (INSECURE_JWT_SECRETS.contains(jwtSecret.trim())) {
            throw new IllegalStateException("Production Security Failure: JWT_SECRET is set to an insecure default secret key. A cryptographic production secret is required.");
        }

        log.info("Production configuration security validation passed successfully.");
    }
}
