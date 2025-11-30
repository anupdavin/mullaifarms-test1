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
import java.util.concurrent.ThreadLocalRandom;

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
    
    @Value("${app.chatbot.openai-api-key:}")
    private String openaiApiKey;
    
    @Value("${app.chatbot.openai-model:gpt-5-nano}")
    private String openaiModel;
    
    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent";
    private static final String OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
    
    public ChatbotService() {
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .build();
        this.gson = new Gson();
    }
    
    public String chat(String message) {
        return chat(message, null);
    }
    
    public String chat(String message, java.util.List<com.mullaifarm.service.ChatbotContextService.MessageContext> context) {
        if ("mock".equals(chatbotMode)) {
            return getMockResponse(message);
        } else if ("openai".equals(chatbotMode)) {
            if (openaiApiKey == null || openaiApiKey.isEmpty()) {
                log.warn("⚠️ OpenAI mode enabled but API key is missing. Falling back to mock mode.");
                return getMockResponse(message);
            }
            return getOpenAIResponse(message, context);
        } else if ("gemini".equals(chatbotMode)) {
            if (geminiApiKey == null || geminiApiKey.isEmpty()) {
                log.warn("⚠️ Gemini mode enabled but API key is missing. Falling back to mock mode.");
                return getMockResponse(message);
            }
            return getGeminiResponse(message);
        } else {
            return getMockResponse(message);
        }
    }
    
    /**
     * Estimate token count (rough approximation: 1 token ≈ 4 characters)
     */
    public int estimateTokens(String text) {
        if (text == null || text.isEmpty()) {
            return 0;
        }
        // Rough estimation: 1 token ≈ 4 characters
        return (int) Math.ceil(text.length() / 4.0);
    }
    
    public String getMode() {
        // Determine actual mode based on configuration
        if ("mock".equals(chatbotMode)) {
            return "mock";
        } else if ("openai".equals(chatbotMode) && openaiApiKey != null && !openaiApiKey.isEmpty()) {
            return "openai";
        } else if ("gemini".equals(chatbotMode) && geminiApiKey != null && !geminiApiKey.isEmpty()) {
            return "gemini";
        } else {
            return "mock";
        }
    }
    
    public String getModel() {
        // Return the model name based on current mode
        String mode = getMode();
        if ("openai".equals(mode)) {
            return openaiModel;
        } else if ("gemini".equals(mode)) {
            return geminiModel;
        }
        return null;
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
        return getGeminiResponseWithRetry(message, 0);
    }
    
    private String getGeminiResponseWithRetry(String message, int retryCount) {
        final int MAX_RETRIES = 3;
        final long BASE_DELAY_MS = 1000; // 1 second base delay
        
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
            
            // Add system instruction as separate field (correct structure for Gemini API)
            JsonObject systemInstruction = new JsonObject();
            JsonArray systemParts = new JsonArray();
            JsonObject systemPart = new JsonObject();
            systemPart.addProperty("text", systemPrompt);
            systemParts.add(systemPart);
            systemInstruction.add("parts", systemParts);
            requestBody.add("systemInstruction", systemInstruction);
            
            // Build user message content
            JsonArray contents = new JsonArray();
            JsonObject content = new JsonObject();
            JsonArray parts = new JsonArray();
            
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
            
            log.debug("🔗 Gemini API URL: {}", url.replace(geminiApiKey, "***"));
            log.debug("📤 Request body: {}", gson.toJson(requestBody));
            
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
                String responseBody = response.body().string();
                
                if (!response.isSuccessful()) {
                    // Handle 429 (Rate Limit) with retry
                    if (response.code() == 429 && retryCount < MAX_RETRIES) {
                        // Exponential backoff with jitter
                        long delay = BASE_DELAY_MS * (1L << retryCount); // 1s, 2s, 4s
                        long jitter = ThreadLocalRandom.current().nextLong(0, delay / 2);
                        long totalDelay = delay + jitter;
                        
                        log.warn("⚠️ Rate limit hit (429). Retrying in {}ms (attempt {}/{})", 
                                totalDelay, retryCount + 1, MAX_RETRIES);
                        
                        try {
                            Thread.sleep(totalDelay);
                        } catch (InterruptedException ie) {
                            Thread.currentThread().interrupt();
                            log.error("❌ Retry delay interrupted");
                            return getMockResponse(message);
                        }
                        
                        return getGeminiResponseWithRetry(message, retryCount + 1);
                    }
                    
                    log.error("❌ Gemini API call failed: {} - {}", response.code(), response.message());
                    log.error("❌ Response body: {}", responseBody);
                    
                    if (response.code() == 429) {
                        log.error("❌ Rate limit exceeded. Please wait before making more requests.");
                        return "I'm currently experiencing high demand. Please try again in a few moments, or contact us directly for immediate assistance.";
                    }
                    
                    return getMockResponse(message);
                }
                
                log.debug("📥 Response body: {}", responseBody);
                JsonObject jsonResponse = gson.fromJson(responseBody, JsonObject.class);
                
                // Check if response has candidates
                if (!jsonResponse.has("candidates") || jsonResponse.getAsJsonArray("candidates").size() == 0) {
                    log.error("❌ No candidates in Gemini response: {}", responseBody);
                    return getMockResponse(message);
                }
                
                // Extract text from response
                JsonObject candidate = jsonResponse.getAsJsonArray("candidates").get(0).getAsJsonObject();
                
                if (!candidate.has("content")) {
                    log.error("❌ No content in candidate: {}", candidate);
                    return getMockResponse(message);
                }
                
                JsonObject contentObj = candidate.getAsJsonObject("content");
                if (!contentObj.has("parts") || contentObj.getAsJsonArray("parts").size() == 0) {
                    log.error("❌ No parts in content: {}", contentObj);
                    return getMockResponse(message);
                }
                
                JsonObject part = contentObj.getAsJsonArray("parts").get(0).getAsJsonObject();
                if (!part.has("text")) {
                    log.error("❌ No text in part: {}", part);
                    return getMockResponse(message);
                }
                
                String generatedText = part.get("text").getAsString();
                
                log.info("✅ CHATBOT (Gemini): Response generated successfully");
                return generatedText.trim();
            }
            
        } catch (IOException e) {
            log.error("❌ Gemini API call exception: {}", e.getMessage(), e);
            e.printStackTrace();
            return getMockResponse(message);
        } catch (Exception e) {
            log.error("❌ Unexpected error in Gemini API call: {}", e.getMessage(), e);
            e.printStackTrace();
            return getMockResponse(message);
        }
    }
    
    private String getOpenAIResponse(String message, java.util.List<com.mullaifarm.service.ChatbotContextService.MessageContext> context) {
        return getOpenAIResponseWithRetry(message, context, 0);
    }
    
    private String getOpenAIResponseWithRetry(String message, java.util.List<com.mullaifarm.service.ChatbotContextService.MessageContext> context, int retryCount) {
        final int MAX_RETRIES = 3;
        final long BASE_DELAY_MS = 1000; // 1 second base delay
        
        try {
            log.info("💬 CHATBOT (OpenAI Mode): User said: {}", message);
            
            // Build system prompt for MullaiFarm context
            String systemPrompt = "You are a helpful AI assistant for MullaiFarm, a premium dog breeding platform. " +
                    "Provide friendly, professional, and informative responses about dog breeding, puppy care, " +
                    "available breeds, health certifications, and general inquiries. " +
                    "Keep responses concise (2-3 sentences) and helpful. " +
                    "If you don't know specific pricing or availability, politely direct users to contact MullaiFarm directly.";
            
            // Build request body for OpenAI API
            JsonObject requestBody = new JsonObject();
            requestBody.addProperty("model", openaiModel);
            
            // Add messages array
            JsonArray messages = new JsonArray();
            
            // Add system message
            JsonObject systemMessage = new JsonObject();
            systemMessage.addProperty("role", "system");
            systemMessage.addProperty("content", systemPrompt);
            messages.add(systemMessage);
            
            // Add conversation context if available
            if (context != null && !context.isEmpty()) {
                for (com.mullaifarm.service.ChatbotContextService.MessageContext ctx : context) {
                    JsonObject contextMessage = new JsonObject();
                    contextMessage.addProperty("role", ctx.role);
                    contextMessage.addProperty("content", ctx.content);
                    messages.add(contextMessage);
                }
            }
            
            // Add current user message
            JsonObject userMessage = new JsonObject();
            userMessage.addProperty("role", "user");
            userMessage.addProperty("content", message);
            messages.add(userMessage);
            
            requestBody.add("messages", messages);
            
            // Add generation parameters
            requestBody.addProperty("temperature", 0.7);
            requestBody.addProperty("max_tokens", 256);
            
            log.debug("🔗 OpenAI API URL: {}", OPENAI_API_URL);
            log.debug("📤 Request body: {}", gson.toJson(requestBody));
            
            RequestBody body = RequestBody.create(
                    gson.toJson(requestBody),
                    MediaType.parse("application/json")
            );
            
            Request request = new Request.Builder()
                    .url(OPENAI_API_URL)
                    .post(body)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Authorization", "Bearer " + openaiApiKey)
                    .build();
            
            // Execute request
            try (Response response = httpClient.newCall(request).execute()) {
                String responseBody = response.body().string();
                
                if (!response.isSuccessful()) {
                    // Handle 429 (Rate Limit) with retry
                    if (response.code() == 429 && retryCount < MAX_RETRIES) {
                        // Exponential backoff with jitter
                        long delay = BASE_DELAY_MS * (1L << retryCount); // 1s, 2s, 4s
                        long jitter = ThreadLocalRandom.current().nextLong(0, delay / 2);
                        long totalDelay = delay + jitter;
                        
                        log.warn("⚠️ Rate limit hit (429). Retrying in {}ms (attempt {}/{})", 
                                totalDelay, retryCount + 1, MAX_RETRIES);
                        
                        try {
                            Thread.sleep(totalDelay);
                        } catch (InterruptedException ie) {
                            Thread.currentThread().interrupt();
                            log.error("❌ Retry delay interrupted");
                            return getMockResponse(message);
                        }
                        
                        return getOpenAIResponseWithRetry(message, context, retryCount + 1);
                    }
                    
                    log.error("❌ OpenAI API call failed: {} - {}", response.code(), response.message());
                    log.error("❌ Response body: {}", responseBody);
                    
                    if (response.code() == 429) {
                        log.error("❌ Rate limit exceeded. Please wait before making more requests.");
                        return "I'm currently experiencing high demand. Please try again in a few moments, or contact us directly for immediate assistance.";
                    }
                    
                    return getMockResponse(message);
                }
                
                log.debug("📥 Response body: {}", responseBody);
                JsonObject jsonResponse = gson.fromJson(responseBody, JsonObject.class);
                
                // Check if response has choices
                if (!jsonResponse.has("choices") || jsonResponse.getAsJsonArray("choices").size() == 0) {
                    log.error("❌ No choices in OpenAI response: {}", responseBody);
                    return getMockResponse(message);
                }
                
                // Extract text from response
                JsonObject choice = jsonResponse.getAsJsonArray("choices").get(0).getAsJsonObject();
                
                if (!choice.has("message")) {
                    log.error("❌ No message in choice: {}", choice);
                    return getMockResponse(message);
                }
                
                JsonObject messageObj = choice.getAsJsonObject("message");
                if (!messageObj.has("content")) {
                    log.error("❌ No content in message: {}", messageObj);
                    return getMockResponse(message);
                }
                
                String generatedText = messageObj.get("content").getAsString();
                
                log.info("✅ CHATBOT (OpenAI): Response generated successfully");
                return generatedText.trim();
            }
            
        } catch (IOException e) {
            log.error("❌ OpenAI API call exception: {}", e.getMessage(), e);
            e.printStackTrace();
            return getMockResponse(message);
        } catch (Exception e) {
            log.error("❌ Unexpected error in OpenAI API call: {}", e.getMessage(), e);
            e.printStackTrace();
            return getMockResponse(message);
        }
    }
}
