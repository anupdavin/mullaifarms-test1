package com.mullaifarm.graphql.resolver;

import com.mullaifarm.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;

import java.util.List;
import java.util.Map;

@Controller
@RequiredArgsConstructor
@Slf4j
public class AnalyticsResolver {

    private final AnalyticsService analyticsService;

    @QueryMapping
    public Long puppyViewCount(@Argument String puppyId) {
        return analyticsService.getPuppyViewCount(Long.parseLong(puppyId));
    }

    @QueryMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> puppyConversionMetrics(@Argument String puppyId) {
        log.info("📊 Fetching conversion metrics for puppy: {}", puppyId);
        return analyticsService.getPuppyConversionMetrics(Long.parseLong(puppyId));
    }

    @QueryMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Map<String, Object>> popularPuppies(@Argument(name = "days") Integer days) {
        int period = days != null ? days : 30;
        log.info("📊 Fetching popular puppies for last {} days", period);
        return analyticsService.getMostPopularPuppies(period);
    }

    @QueryMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> overallAnalytics(@Argument(name = "days") Integer days) {
        int period = days != null ? days : 30;
        log.info("📊 Fetching overall analytics for last {} days", period);
        return analyticsService.getOverallAnalytics(period);
    }
}
