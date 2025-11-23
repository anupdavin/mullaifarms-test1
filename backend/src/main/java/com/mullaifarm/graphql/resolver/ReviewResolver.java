package com.mullaifarm.graphql.resolver;

import com.mullaifarm.dto.ReviewInput;
import com.mullaifarm.entity.Review;
import com.mullaifarm.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.util.List;

@Controller
@RequiredArgsConstructor
@Slf4j
public class ReviewResolver {
    
    private final ReviewRepository reviewRepository;
    
    @QueryMapping
    public List<Review> reviews() {
        log.info("📋 Fetching all reviews");
        return reviewRepository.findByVerifiedTrueOrderByCreatedAtDesc();
    }
    
    @QueryMapping
    public List<Review> reviewsByPuppy(@Argument String puppyId) {
        log.info("📋 Fetching reviews for puppy: {}", puppyId);
        return reviewRepository.findByPuppyId(Long.parseLong(puppyId));
    }
    
    @MutationMapping
    public Review createReview(@Argument ReviewInput input) {
        log.info("⭐ Creating review from: {}", input.getCustomerName());
        
        Review review = new Review();
        if (input.getPuppyId() != null) {
            review.setPuppyId(Long.parseLong(input.getPuppyId()));
        }
        review.setCustomerName(input.getCustomerName());
        review.setCustomerEmail(input.getCustomerEmail());
        review.setRating(input.getRating());
        review.setComment(input.getComment());
        review.setImageUrl(input.getImageUrl());
        review.setVerified(false); // Admin needs to verify
        
        return reviewRepository.save(review);
    }
}

