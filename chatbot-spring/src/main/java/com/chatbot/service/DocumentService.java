package com.chatbot.service;

import com.chatbot.model.DocumentUploadResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.document.Document;
import org.springframework.ai.reader.tika.TikaDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * Xử lý upload tài liệu và lưu vào Vector Store (pgvector).
 * Flow: File → TikaDocumentReader → TokenTextSplitter → VectorStore
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentService {

    private final VectorStore vectorStore;

    /**
     * Upload và index một file vào vector store
     */
    public DocumentUploadResponse uploadDocument(MultipartFile file) {
        String filename = file.getOriginalFilename();
        log.info("Processing document: {}", filename);

        try {
            Resource resource = file.getResource();

            // Đọc document (hỗ trợ PDF, Word, TXT, HTML...)
            TikaDocumentReader reader = new TikaDocumentReader(resource);
            List<Document> documents = reader.get();

            // Thêm metadata filename vào mỗi document
            documents.forEach(doc ->
                doc.getMetadata().put("filename", filename)
            );

            // Chia nhỏ thành chunks (~512 token mỗi chunk)
            TokenTextSplitter splitter = new TokenTextSplitter(512, 128, 5, 10000, true);
            List<Document> chunks = splitter.apply(documents);

            log.info("Split '{}' into {} chunks", filename, chunks.size());

            // Tạo embedding và lưu vào pgvector
            vectorStore.add(chunks);

            return DocumentUploadResponse.builder()
                .filename(filename)
                .chunkCount(chunks.size())
                .status("SUCCESS")
                .message("Đã index " + chunks.size() + " đoạn từ file " + filename)
                .build();

        } catch (Exception e) {
            log.error("Error processing document: {}", filename, e);
            return DocumentUploadResponse.builder()
                .filename(filename)
                .chunkCount(0)
                .status("FAILED")
                .message("Lỗi: " + e.getMessage())
                .build();
        }
    }

    /**
     * Upload nhiều files cùng lúc
     */
    public List<DocumentUploadResponse> uploadDocuments(List<MultipartFile> files) {
        return files.stream()
            .map(this::uploadDocument)
            .toList();
    }

    /**
     * Xóa toàn bộ documents (xóa hết vector store)
     */
    public void deleteAllDocuments() {
        log.warn("Deleting all documents from vector store");
        // Spring AI VectorStore không có deleteAll trực tiếp
        // Cần execute SQL: DELETE FROM vector_store;
    }
}
