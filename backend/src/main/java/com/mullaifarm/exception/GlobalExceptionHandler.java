package com.mullaifarm.exception;

import graphql.GraphQLError;
import graphql.GraphqlErrorBuilder;
import graphql.schema.DataFetchingEnvironment;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.graphql.execution.DataFetcherExceptionResolverAdapter;
import org.springframework.graphql.execution.ErrorType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class GlobalExceptionHandler extends DataFetcherExceptionResolverAdapter {

    @Override
    protected GraphQLError resolveToSingleError(Throwable ex, DataFetchingEnvironment env) {
        log.error("❌ Error in GraphQL resolver: {}", ex.getMessage(), ex);
        
        // Handle specific exception types
        if (ex instanceof IllegalArgumentException) {
            return GraphqlErrorBuilder.newError()
                .errorType(ErrorType.BAD_REQUEST)
                .message(ex.getMessage())
                .path(env.getExecutionStepInfo().getPath())
                .location(env.getField().getSourceLocation())
                .build();
        }
        
        if (ex instanceof AccessDeniedException || ex.getMessage() != null && ex.getMessage().contains("access required")) {
            return GraphqlErrorBuilder.newError()
                .errorType(ErrorType.FORBIDDEN)
                .message("Access denied. You don't have permission to perform this action.")
                .path(env.getExecutionStepInfo().getPath())
                .location(env.getField().getSourceLocation())
                .build();
        }
        
        if (ex instanceof BadCredentialsException || 
            (ex.getMessage() != null && ex.getMessage().contains("Invalid credentials"))) {
            return GraphqlErrorBuilder.newError()
                .errorType(ErrorType.UNAUTHORIZED)
                .message("Invalid email or password. Please try again.")
                .path(env.getExecutionStepInfo().getPath())
                .location(env.getField().getSourceLocation())
                .build();
        }
        
        if (ex instanceof DataIntegrityViolationException) {
            String message = ex.getMessage();
            if (message != null && (message.contains("duplicate") || message.contains("unique"))) {
                return GraphqlErrorBuilder.newError()
                    .errorType(ErrorType.BAD_REQUEST)
                    .message("A record with this information already exists. Please use different values.")
                    .path(env.getExecutionStepInfo().getPath())
                    .location(env.getField().getSourceLocation())
                    .build();
            }
        }
        
        // Generic error handling
        String userMessage = ex.getMessage() != null ? ex.getMessage() : "An unexpected error occurred";
        
        // Don't expose internal errors in production
        if (!isDevelopment()) {
            userMessage = "An error occurred while processing your request. Please try again later.";
        }
        
        return GraphqlErrorBuilder.newError()
            .errorType(ErrorType.INTERNAL_ERROR)
            .message(userMessage)
            .path(env.getExecutionStepInfo().getPath())
            .location(env.getField().getSourceLocation())
            .build();
    }
    
    private boolean isDevelopment() {
        String env = System.getProperty("spring.profiles.active", "");
        return "dev".equals(env) || "development".equals(env) || 
               System.getProperty("java.class.path", "").contains("target/classes");
    }
}

