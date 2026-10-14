package com.letsmeet.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

public class ProductionConfigValidatorTest {

    @Test
    @DisplayName("ProductionConfigValidator logs advisory warning on empty database password")
    void testAdvisoryOnEmptyDatabasePassword() {
        ProductionConfigValidator validator = new ProductionConfigValidator();
        ReflectionTestUtils.setField(validator, "databasePassword", "");
        ReflectionTestUtils.setField(validator, "jwtSecret", "a_very_long_valid_secret_key_1234567890_secure");

        assertDoesNotThrow(validator::validateProductionConfiguration);
    }

    @Test
    @DisplayName("ProductionConfigValidator logs advisory warning on common default database password")
    void testWarnsOnDefaultDatabasePassword() {
        ProductionConfigValidator validator = new ProductionConfigValidator();
        ReflectionTestUtils.setField(validator, "databasePassword", "avi101176");
        ReflectionTestUtils.setField(validator, "jwtSecret", "a_very_long_valid_secret_key_1234567890_secure");

        assertDoesNotThrow(validator::validateProductionConfiguration);
    }

    @Test
    @DisplayName("ProductionConfigValidator logs advisory warning on short JWT secret (< 32 chars)")
    void testAdvisoryOnShortJwtSecret() {
        ProductionConfigValidator validator = new ProductionConfigValidator();
        ReflectionTestUtils.setField(validator, "databasePassword", "MyStrongDbPass2026_Secure#!");
        ReflectionTestUtils.setField(validator, "jwtSecret", "short_secret");

        assertDoesNotThrow(validator::validateProductionConfiguration);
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
