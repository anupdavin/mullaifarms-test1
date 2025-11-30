package com.mullaifarm.config;

import com.mullaifarm.interceptor.ConcurrencyInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class WebMvcConfig implements WebMvcConfigurer {
    
    private final ConcurrencyInterceptor concurrencyInterceptor;
    
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(concurrencyInterceptor)
                .addPathPatterns("/**")
                .excludePathPatterns(
                    "/api/health",
                    "/graphiql",
                    "/uploads/**",
                    "/favicon.ico"
                );
    }
}

