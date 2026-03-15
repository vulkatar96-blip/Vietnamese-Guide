# Chatbot Spring Boot — RAG với pgvector + Redis

## Kiến trúc

```
User → REST API → ChatService
                     ├── Redis (lịch sử hội thoại)
                     ├── pgvector (tìm kiếm tài liệu)
                     └── OpenAI GPT (sinh câu trả lời)
```

## Yêu cầu

- Java 21+
- Maven 3.8+
- Docker & Docker Compose
- OpenAI API Key

## Khởi động

### 1. Start infrastructure
```bash
docker-compose up -d
```

### 2. Kiểm tra containers đã chạy
```bash
docker-compose ps
```

### 3. Cấu hình API Key
```bash
export OPENAI_API_KEY=sk-your-key-here
```

### 4. Chạy ứng dụng
```bash
./mvnw spring-boot:run
```

Hoặc build jar:
```bash
./mvnw clean package -DskipTests
java -jar target/chatbot-0.0.1-SNAPSHOT.jar
```

---

## API Endpoints

### Health Check
```
GET /api/health
```
Kiểm tra kết nối PostgreSQL và Redis.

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
  -F "file=@/path/to/your/document.pdf"
```

**Upload nhiều files:**
```bash
curl -X POST http://localhost:8080/api/documents/upload-batch \
  -F "files=@doc1.pdf" \
  -F "files=@doc2.docx"
```

Hỗ trợ định dạng: PDF, Word (.docx), TXT, HTML, Markdown

---

## Luồng hoạt động RAG

```
1. Upload tài liệu → Tika đọc nội dung → Chia thành chunks
2. Mỗi chunk → OpenAI Embedding → Vector → Lưu vào pgvector

3. User hỏi → Embedding câu hỏi → Tìm top-5 chunks giống nhất
4. Prompt = System + History (Redis) + Context (chunks) + Câu hỏi
5. Gửi prompt lên GPT-4o-mini → Trả lời
6. Lưu Q&A vào Redis history
```

## Tools hữu ích

- **RedisInsight**: http://localhost:8001 — Xem data Redis trực quan
- **pgAdmin**: Kết nối `localhost:5432` để xem bảng `vector_store`
