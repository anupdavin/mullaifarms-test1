package com.mullaifarm.service;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

@Service
@Slf4j
public class ChatbotService {
    
    private final OkHttpClient httpClient;
    private final Gson gson;
    
    @Value("${app.chatbot.mode:mock}")
    private String chatbotMode;
    
    @Value("${app.chatbot.gemini-api-key:}")
    private String geminiApiKey;
    
    @Value("${app.chatbot.gemini-model:gemini-2.0-flash-exp}")
    private String geminiModel;
    
    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent";
    
    public ChatbotService() {
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .build();
        this.gson = new Gson();
    }
    
    public String chat(String message) {
        if ("mock".equals(chatbotMode) || geminiApiKey == null || geminiApiKey.isEmpty()) {
            return getMockResponse(message);
        } else {
            return getGeminiResponse(message);
        }
    }
    
    private String getMockResponse(String message) {
        log.info("💬 CHATBOT (Mock Mode): User said: {}", message);
        
        String lowerMessage = message.toLowerCase();
        
        if (lowerMessage.contains("price") || lowerMessage.contains("cost")) {
            return "Our puppies are priced based on breed, pedigree, and health certifications. Please view individual puppy listings for specific pricing, or contact us directly for more information.";
        } else if (lowerMessage.contains("available") || lowerMessage.contains("puppy")) {
            return "We have several adorable puppies available! Please browse our current listings to see photos, details, and pricing. Feel free to inquire about any puppy that catches your eye.";
        } else if (lowerMessage.contains("health") || lowerMessage.contains("vaccination")) {
            return "All our puppies come with complete health records, up-to-date vaccinations, and health certificates. Each puppy is vet-checked before going to their new home.";
        } else if (lowerMessage.contains("contact") || lowerMessage.contains("visit")) {
            return "You can reach us through the contact form on our website, or check our Contact page for phone number and email. We'd love to hear from you!";
        } else if (lowerMessage.contains("breed") || lowerMessage.contains("what kind")) {
            return "We specialize in several premium dog breeds. Each breed has unique characteristics and care requirements. Please browse our available puppies to see which breeds we currently have.";
        } else if (lowerMessage.contains("delivery") || lowerMessage.contains("shipping")) {
            return "We offer safe and reliable puppy delivery services. Delivery options and costs vary by location. Please contact us with your location for specific delivery information.";
        } else if (lowerMessage.contains("reserve") || lowerMessage.contains("hold")) {
            return "To reserve a puppy, please submit an inquiry through our website or contact us directly. We'll guide you through the reservation process and payment options.";
        } else if (lowerMessage.contains("warranty") || lowerMessage.contains("guarantee")) {
            return "All our puppies come with a comprehensive health guarantee. We stand behind the quality and health of every puppy we place. Contact us for detailed warranty information.";
        } else {
            return "Thank you for your message! The MullaiFarm team will assist you shortly. For immediate assistance, please check our FAQ page or contact us directly through the inquiry form.";
        }
    }
    
    private String getGeminiResponse(String message) {
        try {
            log.info("💬 CHATBOT (Gemini Mode): User said: {}", message);
            
            // Build system instruction for MullaiFarm context
            String systemPrompt = "You are a helpful AI assistant for MullaiFarm, a premium dog breeding platform. " +
                    "Provide friendly, professional, and informative responses about dog breeding, puppy care, " +
                    "available breeds, health certifications, and general inquiries. " +
                    "Keep responses concise (2-3 sentences) and helpful. " +
                    "If you don't know specific pricing or availability, politely direct users to contact MullaiFarm directly.";
            
            // Build request body
            JsonObject requestBody = new JsonObject();
            
            JsonArray contents = new JsonArray();
            JsonObject content = new JsonObject();
            JsonArray parts = new JsonArray();
            
            // Add system instruction as first part
            JsonObject systemPart = new JsonObject();
            systemPart.addProperty("text", systemPrompt);
            parts.add(systemPart);
            
            // Add user message
            JsonObject userPart = new JsonObject();
            userPart.addProperty("text", message);
            parts.add(userPart);
            
            content.add("parts", parts);
            content.addProperty("role", "user");
            contents.add(content);
            
            requestBody.add("contents", contents);
            
            // Add generation config
            JsonObject generationConfig = new JsonObject();
            generationConfig.addProperty("temperature", 0.7);
            generationConfig.addProperty("maxOutputTokens", 256);
            generationConfig.addProperty("topP", 0.95);
            requestBody.add("generationConfig", generationConfig);
            
            // Build request
            String url = String.format(GEMINI_API_URL, geminiModel) + "?key=" + geminiApiKey;
            
            RequestBody body = RequestBody.create(
                    gson.toJson(requestBody),
                    MediaType.parse("application/json")
            );
            
            Request request = new Request.Builder()
                    .url(url)
                    .post(body)
                    .addHeader("Content-Type", "application/json")
                    .build();
            
            // Execute request
            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    log.error("❌ Gemini API call failed: {} - {}", response.code(), response.message());
                    return getMockResponse(message);
                }
                
                String responseBody = response.body().string();
                JsonObject jsonResponse = gson.fromJson(responseBody, JsonObject.class);
                
                // Extract text from response
                String generatedText = jsonResponse
                        .getAsJsonArray("candidates")
                        .get(0).getAsJsonObject()
                        .getAsJsonObject("content")
                        .getAsJsonArray("parts")
                        .get(0).getAsJsonObject()
                        .get("text").getAsString();
                
                log.info("✅ CHATBOT (Gemini): Response generated successfully");
                return generatedText.trim();
            }
            
        } catch (IOException e) {
            log.error("❌ Gemini API call exception: {}", e.getMessage(), e);
            return getMockResponse(message);
        } catch (Exception e) {
            log.error("❌ Unexpected error in Gemini API call: {}", e.getMessage(), e);
            return getMockResponse(message);
        }
    }
}
