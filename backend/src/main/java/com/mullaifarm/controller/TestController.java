package com.mullaifarm.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TestController {
    
    private final PasswordEncoder passwordEncoder;
    
    @GetMapping("/hash-password")
    public Map<String, String> hashPassword(@RequestParam String password) {
        Map<String, String> result = new HashMap<>();
        result.put("password", password);
        result.put("hash", passwordEncoder.encode(password));
        return result;
    }
    
    @GetMapping("/verify-password")
    public Map<String, Object> verifyPassword(@RequestParam String password, @RequestParam String hash) {
        Map<String, Object> result = new HashMap<>();
        result.put("matches", passwordEncoder.matches(password, hash));
        return result;
    }
}

