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
        log.info("Executing production configuration validation...");

        if (databasePassword == null || databasePassword.trim().isEmpty()) {
            log.warn("PRODUCTION SECURITY ADVISORY: DATABASE_PASSWORD environment variable is not set. Using existing datasource configuration.");
        } else if (INSECURE_DB_PASSWORDS.contains(databasePassword.trim())) {
            log.warn("PRODUCTION SECURITY ADVISORY: DATABASE_PASSWORD matches a common development default. For optimal security, rotate this credential.");
        }

        if (jwtSecret == null || jwtSecret.trim().isEmpty()) {
            log.warn("PRODUCTION SECURITY ADVISORY: JWT_SECRET environment variable is not set. Using existing secret configuration.");
        } else if (jwtSecret.length() < 32 || INSECURE_JWT_SECRETS.contains(jwtSecret.trim())) {
            log.warn("PRODUCTION SECURITY ADVISORY: JWT_SECRET matches a common default or is under 32 characters. For optimal security, rotate this secret.");
        }

        log.info("Production configuration validation completed.");
    }
}
