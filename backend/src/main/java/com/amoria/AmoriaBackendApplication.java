package com.amoria;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AmoriaBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(AmoriaBackendApplication.class, args);
    }
}
