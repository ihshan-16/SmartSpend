package com.smartspend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/** Entry point. @SpringBootApplication = @Configuration + @EnableAutoConfiguration + @ComponentScan. */
@SpringBootApplication
public class SmartSpendApplication {
    public static void main(String[] args) {
        SpringApplication.run(SmartSpendApplication.class, args);
    }
}
