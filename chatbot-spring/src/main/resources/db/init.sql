-- Chạy script này một lần để enable pgvector extension
-- Spring AI sẽ tự tạo bảng vector_store khi initialize-schema: true

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
