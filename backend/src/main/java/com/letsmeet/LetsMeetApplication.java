package com.letsmeet;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class LetsMeetApplication {
    public static void main(String[] args) {
        SpringApplication.run(LetsMeetApplication.class, args);
    }
}
