package com.mullaifarm.graphql.resolver;

import com.mullaifarm.entity.Review;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.stereotype.Controller;

import java.time.format.DateTimeFormatter;

@Controller
public class ReviewFieldResolver {
    
    @SchemaMapping(typeName = "Review", field = "id")
    public String id(Review review) {
        return String.valueOf(review.getId());
    }
    
    @SchemaMapping(typeName = "Review", field = "puppyId")
    public String puppyId(Review review) {
        return review.getPuppyId() != null ? String.valueOf(review.getPuppyId()) : null;
    }
    
    @SchemaMapping(typeName = "Review", field = "createdAt")
    public String createdAt(Review review) {
        return review.getCreatedAt() != null ? 
            review.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : "";
    }
    
    @SchemaMapping(typeName = "Review", field = "updatedAt")
    public String updatedAt(Review review) {
        return review.getUpdatedAt() != null ? 
            review.getUpdatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null;
    }
}

