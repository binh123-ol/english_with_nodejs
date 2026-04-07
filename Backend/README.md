# English Learning Platform - Node.js Backend

Dự án này là hệ thống học tiếng Anh (English Learning Platform) được chuyển đổi từ Java Spring Boot sang **Node.js (JavaScript)** sử dụng **MongoDB** và tích hợp trí tuệ nhân tạo **Google Gemini AI**.

## 🚀 Công nghệ sử dụng
- **Runtime:** [Node.js](https://nodejs.org/) (v16+)
- **Framework:** [Express.js](https://expressjs.com/) (Version 5+)
- **Database:** [MongoDB](https://www.mongodb.com/) (Mongoose ODM)
- **AI Integration:** [Google Gemini API](https://ai.google.dev/) (Grammar, Spelling, Evaluation, Chatbot)
- **Security:** JWT Authentication, Helmet (Security Headers), CORS
- **File Management:** Multer (Upload files & Recordings)

## 📋 Các tính năng chính
- **Xác thực:** Đăng ký, Đăng nhập người dùng bằng JWT.
- **Hành trình học tập:** Quản lý bài học, bài tập, học liệu và tự động tạo lộ trình học (Learning Path) dựa trên Level.
- **Tính năng AI:**
  - Kiểm tra lỗi ngữ pháp và chính tả theo ngữ cảnh.
  - Chấm điểm và sửa lỗi bài thi Writing (IELTS/TOEFL).
  - Chatbot giáo viên ảo (AI Tutor).
- **Trò chơi học thuật:** Quiz, Flashcards, Puzzle, Word Pairing với hệ thống thưởng XP.
- **Hệ thống thi:** Quản lý đề thi theo trình độ, phiên thi (Session) và đề xuất đề thi phù hợp vùng kiến thức yếu.
- **Phân tích (Analytics):** Theo dõi tiến độ hàng ngày, tuần, tháng và chuỗi ngày học tập (Streak).
- **Ghi âm & Đánh giá:** Hỗ trợ lưu trữ file ghi âm và đánh giá phát âm qua AI.

## 🛠️ Yêu cầu hệ thống
- Đã cài đặt **Node.js** (v18.x trở lên).
- Đã cài đặt **MongoDB** (Local hoặc MongoDB Atlas).
- Có **Google Gemini API Key**.

## ⚙️ Hướng dẫn cài đặt

1. **Clone project:**
   ```bash
   cd Backend
   ```

2. **Cài đặt các thư viện cần thiết:**
   ```bash
   npm install
   ```

3. **Cấu hình biến môi trường:**
   Tạo file `.env` tại thư mục gốc (nếu chưa có) và điền các thông tin sau:
   ```env
   PORT=5000
   DATABASE_URL=mongodb://localhost:27017/english_learning
   JWT_SECRET=your_jwt_secret_key_here
   GOOGLE_GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Tạo thư mục upload:**
   Mở terminal (PowerShell hoặc CMD) và chạy:
   ```powershell
   mkdir uploads
   ```

## 🏗️ Hướng dẫn Seed dữ liệu mẫu

Dự án cung cấp các script để chuẩn bị dữ liệu mẫu ban đầu (IELTS-style). **Lưu ý: Các script này có thể xóa bớt các dữ liệu cũ cùng loại để cấu trúc lại.**

1. **Seed Bài học & Đề thi đầy đủ (A1 -> C2):**
   ```bash
   node seed-demo-data.js
   ```

2. **Seed Trò chơi (A2, B1, B2 - Word Match, Flashcard, Quiz, etc.):**
   ```bash
   node seed-games.js
   ```

3. **Seed Câu hỏi ôn tập & Đề thi phụ:**
   ```bash
   node seed-questions.js
   ```

## 🏃 Cách chạy dự án
... (phần trước)
   ```bash
   npm run dev
   ```

## 📂 Cấu trúc thư mục
```text
Backend/
├── src/
│   ├── controllers/   # Xử lý logic nghiệp vụ cho API
│   ├── middlewares/   # Xử lý trung gian (Xác thực, Phân quyền)
│   ├── models/        # Định nghĩa cấu trúc dữ liệu Mongoose
│   ├── routes/        # Định nghĩa các endpoint API
│   ├── services/      # Các dịch vụ bổ trợ (AI, Analytics, Recommendation)
│   └── server.js      # File entry point khởi chạy dự án
├── uploads/           # Chứa các tệp tải lên (Avatar, Học liệu)
├── package.json       # Danh sách dependency và script
└── .env               # Cấu hình biến môi trường (Bảo mật)
```

## 📡 Danh sách API Endpoint tối quan trọng
- **Auth:** `/api/auth/register`, `/api/auth/login`
- **Lessons:** `/api/lessons`, `/api/lessons/users/:userId/learning-path`
- **AI:** `/api/ai/grammar/check`, `/api/ai/writing/evaluate`
- **Competition:** `/api/exams`, `/api/games`
- **Statistics:** `/api/analytics/users/:userId/statistics`

## 📄 Giấy phép
ISC License.
