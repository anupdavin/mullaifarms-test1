package com.mullaifarm.service;

import com.mullaifarm.entity.Analytics;
import com.mullaifarm.repository.AnalyticsRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Analytics service for tracking and reporting user interactions
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AnalyticsService {

    private final AnalyticsRepository analyticsRepository;

    /**
     * Track an event asynchronously (non-blocking)
     */
    @Async
    @Transactional
    public void trackEvent(String eventType, Long puppyId, HttpServletRequest request) {
        try {
            Analytics event = new Analytics();
            event.setEventType(eventType);
            event.setPuppyId(puppyId);

            if (request != null) {
                event.setUserIp(getClientIp(request));
                event.setUserAgent(request.getHeader("User-Agent"));
                event.setSessionId(request.getSession(false) != null ? request.getSession(false).getId() : null);
            }

            analyticsRepository.save(event);
            log.debug("📊 Tracked event: {} for puppy: {}", eventType, puppyId);
        } catch (Exception e) {
            // Don't fail the main request if analytics fails
            log.error("❌ Failed to track event: {}", eventType, e);
        }
    }

    /**
     * Track event with metadata
     */
    @Async
    @Transactional
    public void trackEventWithMetadata(String eventType, Long puppyId,
            HttpServletRequest request, String metadata) {
        try {
            Analytics event = new Analytics();
            event.setEventType(eventType);
            event.setPuppyId(puppyId);
            event.setMetadata(metadata);

            if (request != null) {
                event.setUserIp(getClientIp(request));
                event.setUserAgent(request.getHeader("User-Agent"));
                event.setSessionId(request.getSession(false) != null ? request.getSession(false).getId() : null);
            }

            analyticsRepository.save(event);
            log.debug("📊 Tracked event with metadata: {} for puppy: {}", eventType, puppyId);
        } catch (Exception e) {
            log.error("❌ Failed to track event: {}", eventType, e);
        }
    }

    /**
     * Get view count for a puppy
     */
    @Transactional(readOnly = true)
    public long getPuppyViewCount(Long puppyId) {
        return analyticsRepository.countByPuppyIdAndEventType(puppyId, "VIEW");
    }

    /**
     * Get conversion metrics for a puppy (views to inquiries)
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getPuppyConversionMetrics(Long puppyId) {
        long views = analyticsRepository.countByPuppyIdAndEventType(puppyId, "VIEW");
        long inquiries = analyticsRepository.countByPuppyIdAndEventType(puppyId, "INQUIRY");
        long videoPlays = analyticsRepository.countByPuppyIdAndEventType(puppyId, "VIDEO_PLAY");
        long wishlistAdds = analyticsRepository.countByPuppyIdAndEventType(puppyId, "WISHLIST_ADD");

        double conversionRate = views > 0 ? (double) inquiries / views * 100 : 0;
        double videoEngagement = views > 0 ? (double) videoPlays / views * 100 : 0;

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("views", views);
        metrics.put("inquiries", inquiries);
        metrics.put("videoPlays", videoPlays);
        metrics.put("wishlistAdds", wishlistAdds);
        metrics.put("conversionRate", Math.round(conversionRate * 100.0) / 100.0);
        metrics.put("videoEngagementRate", Math.round(videoEngagement * 100.0) / 100.0);

        return metrics;
    }

    /**
     * Get most popular puppies (by views)
     */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMostPopularPuppies(int days) {
        LocalDateTime since = LocalDateTime.now().minus(days, ChronoUnit.DAYS);
        List<Object[]> results = analyticsRepository.findMostViewedPuppies(since);

        return results.stream()
                .map(row -> {
                    Map<String, Object> puppy = new HashMap<>();
                    puppy.put("puppyId", row[0]);
                    puppy.put("views", row[1]);
                    return puppy;
                })
                .collect(Collectors.toList());
    }

    /**
     * Get overall analytics summary
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getOverallAnalytics(int days) {
        LocalDateTime since = LocalDateTime.now().minus(days, ChronoUnit.DAYS);
        List<Object[]> eventCounts = analyticsRepository.getEventTypeCounts(since);

        Map<String, Object> summary = new HashMap<>();
        summary.put("period", days + " days");
        summary.put("since", since);

        Map<String, Long> events = new HashMap<>();
        long totalViews = 0;
        long totalInquiries = 0;

        for (Object[] row : eventCounts) {
            String eventType = (String) row[0];
            Long count = (Long) row[1];
            events.put(eventType, count);

            if ("VIEW".equals(eventType))
                totalViews = count;
            if ("INQUIRY".equals(eventType))
                totalInquiries = count;
        }

        summary.put("events", events);
        summary.put("conversionRate",
                totalViews > 0 ? Math.round((double) totalInquiries / totalViews * 10000.0) / 100.0 : 0);

        return summary;
    }

    /**
     * Extract client IP from request
     */
    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("X-Real-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }
}
