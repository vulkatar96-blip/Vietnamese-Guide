package com.chatbot.model;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ChatRequest {

    @NotBlank(message = "sessionId không được để trống")
    private String sessionId;

    @NotBlank(message = "Câu hỏi không được để trống")
    private String message;
}
