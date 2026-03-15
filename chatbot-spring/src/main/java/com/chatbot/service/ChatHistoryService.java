package com.chatbot.service;

import com.chatbot.model.ChatMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

/**
 * Quản lý lịch sử chat theo session, lưu trữ trong Redis.
 * Key format: chat:history:{sessionId}
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ChatHistoryService {

    private static final String KEY_PREFIX = "chat:history:";

    private final RedisTemplate<String, Object> redisTemplate;

    @Value("${app.chat.history.max-messages:20}")
    private int maxMessages;

    @Value("${app.chat.history.ttl-hours:24}")
    private int ttlHours;

    public void addMessage(String sessionId, String role, String content) {
        String key = KEY_PREFIX + sessionId;
        ChatMessage message = new ChatMessage(role, content, LocalDateTime.now());

        redisTemplate.opsForList().rightPush(key, message);
        redisTemplate.expire(key, Duration.ofHours(ttlHours));

        // Giữ tối đa maxMessages
        Long size = redisTemplate.opsForList().size(key);
        if (size != null && size > maxMessages) {
            redisTemplate.opsForList().leftPop(key);
        }
    }

    @SuppressWarnings("unchecked")
    public List<ChatMessage> getHistory(String sessionId) {
        String key = KEY_PREFIX + sessionId;
        List<Object> raw = redisTemplate.opsForList().range(key, 0, -1);
        if (raw == null) return new ArrayList<>();

        List<ChatMessage> messages = new ArrayList<>();
        for (Object obj : raw) {
            if (obj instanceof ChatMessage msg) {
                messages.add(msg);
            }
        }
        return messages;
    }

    public void clearHistory(String sessionId) {
        redisTemplate.delete(KEY_PREFIX + sessionId);
        log.info("Cleared chat history for session: {}", sessionId);
    }

    /**
     * Format lịch sử thành chuỗi để đưa vào prompt
     */
    public String formatHistoryForPrompt(List<ChatMessage> history) {
        if (history.isEmpty()) return "";

        StringBuilder sb = new StringBuilder("Lịch sử hội thoại:\n");
        for (ChatMessage msg : history) {
            String prefix = "user".equals(msg.getRole()) ? "Người dùng" : "Trợ lý";
            sb.append(prefix).append(": ").append(msg.getContent()).append("\n");
        }
        return sb.toString();
    }
}
