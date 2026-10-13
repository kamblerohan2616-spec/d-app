package com.letsmeet.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI letsMeetOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Amoria — Intentional Discover & Committed Relationships API")
                        .description("Production REST API and WebSocket services for Let's Meet. Provides JWT authentication, 5-pillar compatibility matching, mutual connections, dossier management, safety moderation, and admin concierge tools.")
                        .version("v2.0.0")
                        .contact(new Contact().name("Let's Meet Product Engineering").email("engineering@letsmeet.com"))
                        .license(new License().name("Proprietary").url("https://letsmeet.com/terms"))
                )
                .addSecurityItem(new SecurityRequirement().addList("Bearer Authentication"))
                .components(new Components()
                        .addSecuritySchemes("Bearer Authentication", createSecurityScheme())
                );
    }

    private SecurityScheme createSecurityScheme() {
        return new SecurityScheme()
                .type(SecurityScheme.Type.HTTP)
                .bearerFormat("JWT")
                .scheme("bearer")
                .description("Provide the JWT Bearer access token received from /api/auth/login or /api/auth/register");
    }
}
