package com.mullaifarm.graphql.resolver;

import com.mullaifarm.entity.User;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.stereotype.Controller;

import java.time.format.DateTimeFormatter;

@Controller
public class UserResolver {
    
    @SchemaMapping(typeName = "User", field = "id")
    public String id(User user) {
        return String.valueOf(user.getId());
    }
    
    @SchemaMapping(typeName = "User", field = "role")
    public String role(User user) {
        return user.getRole() != null && !user.getRole().isEmpty() ? user.getRole() : "USER";
    }
    
    @SchemaMapping(typeName = "User", field = "createdAt")
    public String createdAt(User user) {
        return user.getCreatedAt() != null ? 
            user.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null;
    }
    
    @SchemaMapping(typeName = "User", field = "updatedAt")
    public String updatedAt(User user) {
        return user.getUpdatedAt() != null ? 
            user.getUpdatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null;
    }
}
