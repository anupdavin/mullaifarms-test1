package com.mullaifarm.config;

import com.mullaifarm.service.ConcurrencyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class ScheduledTasks {
    
    private final ConcurrencyService concurrencyService;
    
    /**
     * Clean up stale user entries every 5 minutes
     */
    @Scheduled(fixedRate = 300000) // 5 minutes
    public void cleanupStaleConcurrencyEntries() {
        concurrencyService.cleanupStaleEntries();
    }
}

