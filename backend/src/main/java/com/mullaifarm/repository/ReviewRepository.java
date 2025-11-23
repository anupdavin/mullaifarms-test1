package com.mullaifarm.repository;

import com.mullaifarm.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByPuppyId(Long puppyId);
    List<Review> findByVerifiedTrue();
    List<Review> findByVerifiedTrueOrderByCreatedAtDesc();
}

