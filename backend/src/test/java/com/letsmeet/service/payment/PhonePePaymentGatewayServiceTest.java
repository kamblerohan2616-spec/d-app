package com.letsmeet.service.payment;

import com.phonepe.sdk.pg.Env;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class PhonePePaymentGatewayServiceTest {

    @Test
    @DisplayName("7. Gateway Service: Initializes in SANDBOX mode correctly when credentials provided")
    void testServiceInit_SandboxMode() {
        PhonePePaymentGatewayService service = new PhonePePaymentGatewayService();
        ReflectionTestUtils.setField(service, "clientId", "SANDBOX_CLIENT_ID_TEST");
        ReflectionTestUtils.setField(service, "clientSecret", "00000000-0000-0000-0000-000000000000");
        ReflectionTestUtils.setField(service, "clientVersion", 1);
        ReflectionTestUtils.setField(service, "envName", "SANDBOX");
        ReflectionTestUtils.setField(service, "defaultRedirectUrl", "https://letsmeet.tech/membership");

        service.init();

        assertTrue(service.isConfigured());
        assertEquals("SANDBOX", service.getEnvName());
        assertEquals("https://letsmeet.tech/membership", service.getDefaultRedirectUrl());
    }

    @Test
    @DisplayName("8. Gateway Service: Gracefully marks isConfigured=false when credentials not configured")
    void testServiceInit_UnconfiguredGraceful() {
        PhonePePaymentGatewayService service = new PhonePePaymentGatewayService();
        ReflectionTestUtils.setField(service, "clientId", "");
        ReflectionTestUtils.setField(service, "clientSecret", "");
        ReflectionTestUtils.setField(service, "clientVersion", 1);
        ReflectionTestUtils.setField(service, "envName", "SANDBOX");

        service.init();

        assertFalse(service.isConfigured());
        assertThrows(IllegalStateException.class, () ->
                service.initiatePayment("ORD_TEST_1", 10000L, "https://letsmeet.tech", "Test")
        );
    }
}

