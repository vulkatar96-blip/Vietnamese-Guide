package com.chatbot.model;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ChatResponse {
    private String sessionId;
    private String answer;
    private List<String> sources;       // Tên tài liệu được dùng để trả lời
    private LocalDateTime timestamp;
}
