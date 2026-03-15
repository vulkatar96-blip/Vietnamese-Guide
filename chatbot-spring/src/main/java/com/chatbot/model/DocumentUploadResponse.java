package com.chatbot.model;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DocumentUploadResponse {
    private String filename;
    private int chunkCount;     // Số đoạn văn bản được tạo
    private String status;
    private String message;
}
