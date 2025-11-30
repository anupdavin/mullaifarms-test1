package com.mullaifarm.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Serve uploaded files with proper cache control for videos
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:./uploads/")
                .setCachePeriod(3600) // Cache for 1 hour
                .resourceChain(true);

        // Serve frontend static files
        registry.addResourceHandler("/**")
                .addResourceLocations("file:../frontend/dist/")
                .resourceChain(false);
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // Redirect all non-API routes to index.html for SPA routing
        registry.addViewController("/").setViewName("forward:/index.html");
        registry.addViewController("/{path:[^.]*}").setViewName("forward:/index.html");
    }
}
