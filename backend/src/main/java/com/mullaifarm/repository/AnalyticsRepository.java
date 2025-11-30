package com.mullaifarm.repository;

import com.mullaifarm.entity.Analytics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Repository
public interface AnalyticsRepository extends JpaRepository<Analytics, Long> {

    // Count views for a specific puppy
    long countByPuppyIdAndEventType(Long puppyId, String eventType);

    // Get all events for a puppy
    List<Analytics> findByPuppyIdOrderByCreatedAtDesc(Long puppyId);

    // Get events within date range
    List<Analytics> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    // Popular puppies by views
    @Query("SELECT a.puppyId, COUNT(a) as viewCount FROM Analytics a " +
            "WHERE a.eventType = 'VIEW' AND a.createdAt > :since " +
            "GROUP BY a.puppyId ORDER BY viewCount DESC")
    List<Object[]> findMostViewedPuppies(@Param("since") LocalDateTime since);

    // Conversion rate: inquiries / views
    @Query("SELECT " +
            "SUM(CASE WHEN a.eventType = 'VIEW' THEN 1 ELSE 0 END) as views, " +
            "SUM(CASE WHEN a.eventType = 'INQUIRY' THEN 1 ELSE 0 END) as inquiries " +
            "FROM Analytics a WHERE a.puppyId = :puppyId")
    Map<String, Long> getConversionMetrics(@Param("puppyId") Long puppyId);

    // Total events by type
    @Query("SELECT a.eventType, COUNT(a) FROM Analytics a " +
            "WHERE a.createdAt > :since GROUP BY a.eventType")
    List<Object[]> getEventTypeCounts(@Param("since") LocalDateTime since);
}
