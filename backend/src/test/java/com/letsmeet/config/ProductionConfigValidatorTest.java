package com.letsmeet.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

public class ProductionConfigValidatorTest {

    @Test
    @DisplayName("ProductionConfigValidator fails fast on empty database password")
    void testFailsOnEmptyDatabasePassword() {
        ProductionConfigValidator validator = new ProductionConfigValidator();
        ReflectionTestUtils.setField(validator, "databasePassword", "");
        ReflectionTestUtils.setField(validator, "jwtSecret", "a_very_long_valid_secret_key_1234567890_secure");

        IllegalStateException ex = assertThrows(IllegalStateException.class, validator::validateProductionConfiguration);
        assertTrue(ex.getMessage().contains("DATABASE_PASSWORD"));
    }

    @Test
    @DisplayName("ProductionConfigValidator fails fast on insecure default database password")
    void testFailsOnInsecureDefaultDatabasePassword() {
        ProductionConfigValidator validator = new ProductionConfigValidator();
        ReflectionTestUtils.setField(validator, "databasePassword", "avi101176");
        ReflectionTestUtils.setField(validator, "jwtSecret", "a_very_long_valid_secret_key_1234567890_secure");

        IllegalStateException ex = assertThrows(IllegalStateException.class, validator::validateProductionConfiguration);
        assertTrue(ex.getMessage().contains("insecure default password"));
    }

    @Test
    @DisplayName("ProductionConfigValidator fails fast on short or default JWT secret")
    void testFailsOnInsecureJwtSecret() {
        ProductionConfigValidator validator = new ProductionConfigValidator();
        ReflectionTestUtils.setField(validator, "databasePassword", "MyStrongDbPass2026_Secure#!");
        ReflectionTestUtils.setField(validator, "jwtSecret", "LetsMeetDevSecretKeyForLocalTestingOnlyDoNotUseInProduction2026!");

        IllegalStateException ex = assertThrows(IllegalStateException.class, validator::validateProductionConfiguration);
        assertTrue(ex.getMessage().contains("insecure default secret key"));
    }

    @Test
    @DisplayName("ProductionConfigValidator passes when strong production secrets are supplied")
    void testPassesOnStrongSecrets() {
        ProductionConfigValidator validator = new ProductionConfigValidator();
        ReflectionTestUtils.setField(validator, "databasePassword", "ProductionDbPass_VerySecret_2026_!@#");
        ReflectionTestUtils.setField(validator, "jwtSecret", "e9b41a58c1482f0ad948194cf210a48b94103847291048f02938472948201847");

        assertDoesNotThrow(validator::validateProductionConfiguration);
    }
}
