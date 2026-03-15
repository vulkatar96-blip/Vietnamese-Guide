# Chatbot Spring Boot — RAG với pgvector + Redis + Ollama

## Kiến trúc

```
User → REST API → ChatService
                     ├── Redis          (lịch sử hội thoại)
                     ├── pgvector       (tìm kiếm tài liệu ngữ nghĩa)
                     └── Ollama local   (Deepseek chat + nomic-embed-text)
```

## Yêu cầu

- Java 21+
- Maven 3.8+
- Docker & Docker Compose
- Ollama đang chạy local

## Chuẩn bị Ollama

```bash
# Kiểm tra Ollama đang chạy
curl http://localhost:11434/api/tags

# Pull embedding model (nếu chưa có)
ollama pull nomic-embed-text

# Kiểm tra model Deepseek đã có
ollama list
```

> **Lưu ý:** Deepseek dùng để chat, `nomic-embed-text` dùng để tạo embedding cho RAG.
> Hai model này bắt buộc phải có trước khi chạy app.

---

## Khởi động

### 1. Start PostgreSQL + Redis
```bash
docker-compose up -d
```

### 2. Chạy ứng dụng (không cần API key)
```bash
mvn spring-boot:run
```

Hoặc build jar:
```bash
mvn clean package -DskipTests
java -jar target/chatbot-0.0.1-SNAPSHOT.jar
```

---

## Đổi model Deepseek

Mở `src/main/resources/application.yml`, sửa dòng:
```yaml
spring:
  ai:
    ollama:
      chat:
        options:
          model: deepseek-r1:7b   # ← đổi thành deepseek-r1:14b hoặc bất kỳ model nào trong `ollama list`
```

---

## API Endpoints

### Health Check
```bash
curl http://localhost:8080/api/health
```

---

### Chat

**Gửi tin nhắn:**
```bash
curl -X POST http://localhost:8080/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "user-001",
    "message": "Xin chào, bạn có thể giúp gì cho tôi?"
  }'
```

**Lấy lịch sử:**
```bash
curl http://localhost:8080/api/chat/user-001/history
```

**Xóa session:**
```bash
curl -X DELETE http://localhost:8080/api/chat/user-001
```

---

### Documents (Knowledge Base)

**Upload một file:**
```bash
curl -X POST http://localhost:8080/api/documents/upload \
  -F "file=@/path/to/document.pdf"
```

**Upload nhiều files:**
```bash
curl -X POST http://localhost:8080/api/documents/upload-batch \
  -F "files=@doc1.pdf" \
  -F "files=@doc2.docx"
```

Hỗ trợ: PDF, Word (.docx), TXT, HTML, Markdown

---

## Luồng RAG hoạt động như thế nào

```
INDEXING (làm 1 lần khi upload file):
File → Tika đọc nội dung → Chia chunks ~512 token
→ nomic-embed-text tạo vector 768 chiều
→ Lưu vào pgvector

QUERYING (mỗi lần user hỏi):
Câu hỏi → nomic-embed-text → vector
→ pgvector tìm top-5 chunks gần nhất
→ Prompt = System + History (Redis) + Context (chunks) + Câu hỏi
→ Deepseek sinh câu trả lời
→ Lưu Q&A vào Redis
```

## Tools hữu ích

- **RedisInsight**: http://localhost:8001 — Xem data Redis trực quan
- **pgAdmin**: Kết nối `localhost:5432` để xem bảng `vector_store`
- **Ollama UI**: https://github.com/ollama/ollama — Quản lý models
