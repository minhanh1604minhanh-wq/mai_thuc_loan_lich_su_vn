# WEBSITE LỊCH SỬ TƯƠNG TÁC — MAI THÚC LOAN / MAI HẮC ĐẾ

Project song ngữ VI/EN về **Mai Thúc Loan – Mai Hắc Đế**, kế thừa kiến trúc và giao diện giấy cổ của website Trưng Trắc mới nhất: model 3D, narration, Hồ sơ, Timeline, Tra cứu sử liệu, Giả định lịch sử, Nhập vai quyết sách, PDF, OpenAI và Analytics Manager.

## Chạy local

```bash
npm install
npm run validate
npm start
```

Mặc định server chạy tại `http://localhost:3000`.

## Health check

```text
GET /health
```

Kết quả mong đợi khi ENV AI và Analytics đã cấu hình:

```json
{"ok":true,"character":"mai-thuc-loan","aiReady":true,"analyticsReady":true}
```

`aiReady:true` chỉ xác nhận `OPENAI_API_KEY` tồn tại trong environment; không thay thế kiểm tra billing/quota thực tế của OpenAI API.

## Assets và dữ liệu

- `public/data/mai-thuc-loan.json` — toàn bộ dữ liệu nhân vật VI/EN, sources, facts, timeline, profile, suggestions và roleplay.
- `public/assets/mai-thuc-loan.glb` — model 3D đã tối ưu kích thước để phù hợp deploy Vercel nhưng giữ nguyên số mặt tam giác và bounds của asset đầu vào.
- `public/assets/mai-thuc-loan-vi.mp3` — narration tiếng Việt.
- `public/assets/mai-thuc-loan-en.mp3` — narration tiếng Anh.
- `public/vendor/html2pdf.bundle.min.js` + license — PDF local, không phụ thuộc CDN html2pdf.

## Environment Variables

Không commit `.env`. Local có thể copy `.env.example` thành `.env`; trên Vercel nhập trực tiếp:

```env
OPENAI_API_KEY=
OPENAI_TEXT_MODEL=gpt-5-mini

OPENAI_TTS_MODEL=

ANALYTICS_API_URL=https://quan-ly-sigma.vercel.app
ANALYTICS_INGEST_KEY=

PORT=3000
```

- `OPENAI_API_KEY`: chỉ backend sử dụng.
- `OPENAI_TEXT_MODEL`: mặc định `gpt-5-mini`. Backend bỏ `temperature` cho GPT-5 family để tránh request không tương thích; với model family hỗ trợ, lần retry khóa vai có thể dùng mức thấp hơn.
- `OPENAI_TTS_MODEL`: có thể để trống để dùng fallback TTS hiện hành trong `server.js`.
- `ANALYTICS_API_URL`: History Analytics Manager.
- `ANALYTICS_INGEST_KEY`: secret server-to-server, phải khớp với Manager.
- `PORT`: cổng local.

## Deploy GitHub → Vercel

1. Giải nén ZIP; ở thư mục gốc phải thấy trực tiếp `package.json`, `server.js`, `public/`, `README.md`, `.env.example`.
2. Push toàn bộ project lên GitHub; không push `.env`, secret hay `node_modules/`.
3. Vercel → **Add New → Project → Import Git Repository**.
4. Nhập Environment Variables ở trên cho Production/Preview theo nhu cầu.
5. Deploy; mở `https://<domain>/health`.
6. Kiểm thử Tra cứu, Giả định, Nhập vai, narration và PDF.

## Backend endpoints

```text
GET  /health
POST /ask
POST /whatif
POST /roleplay
POST /speak
POST /analytics-event
```

AI chỉ nhận bộ facts đã biên tập trong `public/data/mai-thuc-loan.json`. Khi bộ dữ liệu không đủ chứng minh một điểm lịch sử, prompt backend yêu cầu trả **“Chưa đủ nguồn để khẳng định.”**

## Lịch sử và giới hạn chứng cứ

Project chỉ sử dụng các nhóm nguồn được MASTER PROMPT cho phép. Hai lớp niên đại được trình bày tách bạch: sử cũ tập trung sự kiện vào năm 722, trong khi nghiên cứu hiện đại của Phan Huy Lê phục dựng quá trình khởi nghĩa từ khoảng 713 đến 722. Chuyện “cống vải” được gắn nhãn truyền thuyết dân gian, không dùng như nguyên nhân lịch sử đã được chứng minh; các quân số rất lớn trong sử liệu cũ không được biến thành số liệu chắc chắn.

## Nhập vai

- Người học: **Mai Thúc Loan**.
- AI: **cố vấn mô phỏng** của lực lượng khởi nghĩa, không phải Mai Thúc Loan.
- Backend kiểm tra `forbiddenNpcPhrases`; nếu đảo vai sẽ reject và regenerate một lần, sau đó dùng `fallbackNpcDialogue` nếu vẫn sai.
- Mỗi lượt chưa kết thúc có đúng 3 lựa chọn khác nhau; tối đa 6 lượt; lượt 6 kết thúc và không còn choice.
- Chỉ số chỉ hiển thị định tính; từ lượt 2 mỗi chỉ số thay đổi tối đa 1 mức.
- `Bắt đầu tình huống mới` hủy request/audio cũ và xóa sạch state trước khi tạo scenario mới.

## Audio

Narration theo luồng Intro → màn bụi → website → narration. Mở panel pause; đóng panel resume đúng vị trí. Chuyển VI/EN dùng đúng file narration tương ứng. AI speech dùng `1.12×`; VI chỉ dùng voice Việt, EN chỉ dùng voice Anh; nếu browser không có voice đúng ngôn ngữ thì fallback `/speak`.

## PDF

PDF dùng `public/vendor/html2pdf.bundle.min.js`. Phiếu nhập vai dựng từ toàn bộ role history bằng `.pdf-export-sheet` `position: static`, nền trắng, A4 và chống ngắt block lượt.

```text
Nhap_vai_mai-thuc-loan.pdf
Tong_ket_mai-thuc-loan.pdf
```

UI/PDF hiển thị tên nguồn dễ đọc thay vì chỉ mã kỹ thuật S1/S2 khi có thể.

## Analytics

```text
Browser
  ↓
backend cùng domain website nhân vật
  ↓
History Analytics Manager
  ↓
Supabase
```

Manager mặc định: `https://quan-ly-sigma.vercel.app`.
Backend relay tới `[ANALYTICS_API_URL]/api/events`. `ANALYTICS_INGEST_KEY` không xuống frontend. Analytics failure không được làm hỏng AI, roleplay, profile, audio hay PDF.

## Validate

```bash
node --check public/app.js
node --check server.js
npm run validate
```

Validator kiểm tra JSON/sourceIds, duplicate JSON keys, GLB/MP3, source policy, hard-code nhân vật mẫu, secrets, Google Sheets, roleplay identity/choices/turns/scores, audio 1.12×, PDF local, analytics, HTML/JS IDs và kích thước source deploy.
