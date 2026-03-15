package com.chatbot.controller;

import com.chatbot.model.DocumentUploadResponse;
import com.chatbot.service.DocumentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DocumentController {

    private final DocumentService documentService;

    /**
     * POST /api/documents/upload
     * Upload một file để index vào knowledge base
     * Hỗ trợ: PDF, Word (.docx), TXT, HTML, Markdown...
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentUploadResponse> uploadDocument(
            @RequestParam("file") MultipartFile file) {
        log.info("Upload document: {}", file.getOriginalFilename());
        DocumentUploadResponse response = documentService.uploadDocument(file);
        return ResponseEntity.ok(response);
    }

    /**
     * POST /api/documents/upload-batch
     * Upload nhiều files cùng lúc
     */
    @PostMapping(value = "/upload-batch", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<DocumentUploadResponse>> uploadDocuments(
            @RequestParam("files") List<MultipartFile> files) {
        log.info("Batch upload: {} files", files.size());
        List<DocumentUploadResponse> responses = documentService.uploadDocuments(files);
        return ResponseEntity.ok(responses);
    }
}
