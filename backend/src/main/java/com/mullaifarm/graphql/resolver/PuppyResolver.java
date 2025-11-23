package com.mullaifarm.graphql.resolver;

import com.mullaifarm.entity.Puppy;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.stereotype.Controller;

import java.time.format.DateTimeFormatter;

@Controller
public class PuppyResolver {
    
    @SchemaMapping(typeName = "Puppy", field = "id")
    public String id(Puppy puppy) {
        return String.valueOf(puppy.getId());
    }
    
    @SchemaMapping(typeName = "Puppy", field = "createdAt")
    public String createdAt(Puppy puppy) {
        return puppy.getCreatedAt() != null ? 
            puppy.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null;
    }
    
    @SchemaMapping(typeName = "Puppy", field = "updatedAt")
    public String updatedAt(Puppy puppy) {
        return puppy.getUpdatedAt() != null ? 
            puppy.getUpdatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null;
    }
}
