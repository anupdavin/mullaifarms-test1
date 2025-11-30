package com.mullaifarm.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@Slf4j
public class ApiVersionController {
    
    @Value("${app.api.version:v1}")
    private String apiVersion;
    
    @Value("${app.api.default-version:v1}")
    private String defaultVersion;
    
    @GetMapping("/version")
    public ResponseEntity<Map<String, Object>> getApiVersion() {
        Map<String, Object> response = new HashMap<>();
        response.put("version", apiVersion);
        response.put("defaultVersion", defaultVersion);
        response.put("supportedVersions", new String[]{"v1"});
        response.put("status", "active");
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("apiVersion", apiVersion);
        response.put("message", "MullaiFarm API is running");
        return ResponseEntity.ok(response);
    }
}

