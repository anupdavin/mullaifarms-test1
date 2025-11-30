package com.mullaifarm.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Configuration for async task execution and scheduled tasks
 */
@Configuration
@EnableAsync
@EnableScheduling
public class AsyncConfig {
    // Async configuration is defined in application.properties
    // spring.task.execution.pool settings
}
