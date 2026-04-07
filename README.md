# English Learning Platform (Fullstack Node.js + React)

Hệ thống học tiếng Anh toàn diện tích hợp Trí tuệ nhân tạo (Google Gemini AI), cung cấp lộ trình học tập cá nhân hóa, thi cử và trò chơi tương tác.

## 📁 Cấu trúc dự án

Dự án bao gồm 3 phần chính:
- **`backend/`**: Server Node.js (Express) + MongoDB.
- **`user-frontend/`**: Ứng dụng dành cho học viên (Vite + React).
- **`admin-frontend/`**: Ứng dụng quản trị viên (Vite + React).

---

## 🚀 Hướng dẫn khởi chạy nhanh

### 1. Cấu hình môi trường (.env)
Vào thư mục `backend/`, copy file `.env.example` (nếu có) hoặc tạo file `.env` với các thông tin sau:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/english_learning
JWT_SECRET=your_jwt_secret_key
GOOGLE_GEMINI_API_KEY=your_gemini_api_key
```

### 2. Cài đặt và Chạy Backend
```bash
cd backend
npm install
npm run dev
```

### 3. Cài đặt và Chạy User Frontend
```bash
cd user-frontend
npm install
npm run dev
```

### 4. Cài đặt và Chạy Admin Frontend
```bash
cd admin-frontend
npm install
npm run dev
```

---

## 🏗️ Hướng dẫn Seed dữ liệu (Quan trọng)

Để có dữ liệu mẫu ban đầu (Bài học, Đề thi, Trò chơi), bạn cần chạy các script sau trong thư mục `backend/`:

### A. Seed Bài học và Đề thi (Full IELTS Style)
Script này sẽ xóa toàn bộ tiến trình cũ và tạo mới dữ liệu bài học từ A1 đến C2.
```bash
cd backend
node seed-demo-data.js
```

### B. Seed Trò chơi (Word Match, Flashcard, Quiz, Puzzle, Spelling)
Script này tạo 15 trò chơi mẫu cho các cấp độ A2, B1, B2.
```bash
cd backend
node seed-games.js
```

### C. Seed Câu hỏi ôn tập (Questions Bank)
```bash
cd backend
node seed-questions.js
```

---

## 🛠️ Chức năng chính
- **AI Tutor**: Chatbot hỗ trợ học tập trực tuyến.
- **AI Writing Evaluation**: Chấm điểm và sửa lỗi bài viết IELTS Task 2.
- **Gamification**: Hệ thống 5 loại trò chơi tăng cường vốn từ vựng và ngữ pháp.
- **Learning Path**: Tự động gợi ý bài học dựa trên kết quả kiểm tra đầu vào.
- **Exam System**: Mô phỏng thi IELTS với đầy đủ các phần Reading, Listening (Text-based).

## 📝 Tài khoản mặc định (Sau khi seed)
- **Admin**: Cần đăng ký qua API hoặc thay đổi role trực tiếp trong Database (`role: 'ADMIN'`).
- **User**: Có thể đăng ký trực tiếp trên giao diện Frontend.
