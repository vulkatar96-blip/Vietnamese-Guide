package com.chatbot.service;

import com.chatbot.model.ChatMessage;
import com.chatbot.model.ChatResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Xử lý logic chatbot với RAG:
 * 1. Lấy lịch sử hội thoại từ Redis
 * 2. Tìm context liên quan từ pgvector
 * 3. Gọi LLM với prompt đầy đủ
 * 4. Lưu kết quả vào Redis
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatClient.Builder chatClientBuilder;
    private final VectorStore vectorStore;
    private final ChatHistoryService historyService;

    @Value("${app.rag.top-k:5}")
    private int topK;

    @Value("${app.rag.similarity-threshold:0.3}")
    private double similarityThreshold;

    private static final String SYSTEM_PROMPT = """
        Bạn là trợ lý AI thông minh. Hãy trả lời câu hỏi của người dùng dựa trên:
        1. Tài liệu được cung cấp trong phần CONTEXT (nếu có)
        2. Lịch sử hội thoại
        3. Kiến thức chung của bạn (nếu không có tài liệu liên quan)
        
        Quy tắc:
        - Trả lời bằng tiếng Việt nếu câu hỏi bằng tiếng Việt
        - Nếu dùng thông tin từ tài liệu, hãy đề cập nguồn
        - Nếu không tìm thấy thông tin liên quan, hãy thành thật nói không biết
        - Giữ câu trả lời rõ ràng, có cấu trúc
        """;

    public ChatResponse chat(String sessionId, String userMessage) {
        log.debug("Chat request - session: {}, message: {}", sessionId, userMessage);

        // 1. Lấy lịch sử hội thoại
        List<ChatMessage> history = historyService.getHistory(sessionId);
        String historyText = historyService.formatHistoryForPrompt(history);

        // 2. RAG: Tìm tài liệu liên quan
        List<Document> relevantDocs = searchRelevantDocuments(userMessage);
        String contextText = buildContext(relevantDocs);
        List<String> sources = extractSources(relevantDocs);

        // 3. Build prompt
        String fullPrompt = buildPrompt(historyText, contextText, userMessage);

        // 4. Gọi LLM
        ChatClient chatClient = chatClientBuilder.build();
        String answer = chatClient.prompt()
            .system(SYSTEM_PROMPT)
            .user(fullPrompt)
            .call()
            .content();

        // 5. Lưu vào Redis history
        historyService.addMessage(sessionId, "user", userMessage);
        historyService.addMessage(sessionId, "assistant", answer);

        log.debug("Chat response - session: {}, sources: {}", sessionId, sources);

        return ChatResponse.builder()
            .sessionId(sessionId)
            .answer(answer)
            .sources(sources)
            .timestamp(LocalDateTime.now())
            .build();
    }

    private List<Document> searchRelevantDocuments(String query) {
        try {
            SearchRequest request = SearchRequest.builder()
                .query(query)
                .topK(topK)
                .similarityThreshold(similarityThreshold)
                .build();
            return vectorStore.similaritySearch(request);
        } catch (Exception e) {
            log.warn("Vector search failed: {}", e.getMessage());
            return List.of();
        }
    }

    private String buildContext(List<Document> docs) {
        if (docs.isEmpty()) return "";

        StringBuilder sb = new StringBuilder("CONTEXT (Thông tin từ tài liệu):\n");
        for (int i = 0; i < docs.size(); i++) {
            Document doc = docs.get(i);
            String filename = (String) doc.getMetadata().getOrDefault("filename", "unknown");
            sb.append(String.format("[%d] (Nguồn: %s)\n%s\n\n", i + 1, filename, doc.getText()));
        }
        return sb.toString();
    }

    private String buildPrompt(String history, String context, String userMessage) {
        StringBuilder prompt = new StringBuilder();

        if (!context.isEmpty()) {
            prompt.append(context).append("\n");
        }
        if (!history.isEmpty()) {
            prompt.append(history).append("\n");
        }

        prompt.append("Câu hỏi hiện tại: ").append(userMessage);
        return prompt.toString();
    }

    private List<String> extractSources(List<Document> docs) {
        return docs.stream()
            .map(doc -> (String) doc.getMetadata().getOrDefault("filename", "unknown"))
            .distinct()
            .collect(Collectors.toList());
    }

    public void clearSession(String sessionId) {
        historyService.clearHistory(sessionId);
        log.info("Session cleared: {}", sessionId);
    }

    public List<ChatMessage> getHistory(String sessionId) {
        return historyService.getHistory(sessionId);
    }
}
