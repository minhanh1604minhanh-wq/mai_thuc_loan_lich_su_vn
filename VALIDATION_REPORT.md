# VALIDATION REPORT — MAI THÚC LOAN / MAI HẮC ĐẾ

Ngày kiểm tra: 2026-08-27

## Project và asset

- Character: **Mai Thúc Loan – Mai Hắc Đế**
- Slug: `mai-thuc-loan`
- JSON: `public/data/mai-thuc-loan.json`
- GLB runtime: `public/assets/mai-thuc-loan.glb`
- Audio VI: `public/assets/mai-thuc-loan-vi.mp3`
- Audio EN: `public/assets/mai-thuc-loan-en.mp3`
- Analytics Manager mặc định: `https://quan-ly-sigma.vercel.app`
- Analytics relay: `[ANALYTICS_API_URL]/api/events`

## Tối ưu GLB

Asset người dùng cung cấp có kích thước 125,977,400 bytes. Để giảm đáng kể package deploy mà không decimate mặt tam giác, model runtime được tối ưu cách lưu vertex:

- Input: 4,499,126 vertices; 1,499,770 faces; 125,977,400 bytes.
- Runtime: 749,885 vertices; **1,499,770 faces giữ nguyên**; 35,995,740 bytes.
- Bounds input và runtime giống nhau: `[-0.211164, 0, -0.158116] → [0.198595, 1.104555, 0.177704]`.
- GLB runtime: magic `glTF`, version 2, declared length = actual length.

Không dùng face decimation và không đổi bounds của model.

## Đã kiểm tra tự động

- `node --check public/app.js`: PASS.
- `node --check server.js`: PASS.
- `node --check validate-project.js`: PASS.
- `npm run validate`: **PASS — 140/140 checks**.
- JSON: parse được; kiểm tra duplicate key; đủ VI/EN; 8 mục Hồ sơ; 8 mốc Timeline; 16 facts; sourceIds hợp lệ.
- Lịch sử: validator kiểm tra riêng khác biệt niên đại 713/722, chuyện “cống vải” phải ở nhóm truyền thuyết, và không biến quân số lớn trong nguồn cũ thành số liệu chắc chắn.
- Runtime scan: không còn hard-code tên/slug nhân vật mẫu trong `public/`, `server.js`, config/data runtime; không còn asset/data cũ.
- Secret scan: không có `.env`, API key thật, service-role key hay Supabase secret trong project.
- Google Sheets/Apps Script runtime: không có.
- MP3 VI: 1,582,436 bytes, khoảng 98.87 giây; FFmpeg decode toàn file PASS.
- MP3 EN: 976,032 bytes, khoảng 162.67 giây; FFmpeg decode toàn file PASS.
- Roleplay validator: learner/NPC/address rule/identity guard, corrective retry + fallback, semantic choice de-dup, đúng 3 choice, max 6 lượt, lượt 6 ended, score ±1 mức.
- Audio validator: AI speech `1.12×`, language lock VI/EN, stop/abort khi chuyển tác vụ.
- PDF validator: html2pdf local + license, `.pdf-export-sheet` `position: static`, không `left:-10000px`, dùng toàn role history, fonts/2 RAF trước render, filename đúng slug.
- Analytics validator: server-only `ANALYTICS_API_URL`/`ANALYTICS_INGEST_KEY`, Manager relay `/api/events`, stable session ID và đầy đủ các event bắt buộc.

## Đã kiểm tra trình duyệt / trực quan

Chromium headless chạy với chính HTML/CSS/JS/html2pdf của project. Do browser sandbox trong môi trường không thể dùng external `model-viewer`/backend live một cách ổn định, test harness chỉ mock same-domain API và stub `model-viewer`; GLB thật được kiểm tra binary/scene riêng.

Kết quả browser automation: **59/59 PASS**.

Đã kiểm tra:

- Desktop `1366×768`.
- Desktop `1920×1080`.
- Mobile `390×844`.
- Tên người tham gia bắt buộc; lớp/trường tùy chọn.
- Intro → màn bụi → website.
- Mapping GLB/Audio VI/Audio EN.
- 8 mục Hồ sơ, 8 mốc Timeline, 5 source cards.
- Chuyển VI ↔ EN.
- Camera reset orbit/target.
- Tra cứu có đúng 4 khu vực, nguồn hiển thị tên tài liệu, không `[object Object]`/JSON thô.
- Giả định có đúng 4 phần; source chỉ gắn vào “Mốc có thật”; có câu cảnh báo bắt buộc về mô phỏng.
- Nhập vai `start → choice → choice → new scenario`; state cũ được xóa.
- Luồng roleplay đủ 6 lượt; đúng 3 lựa chọn trước lượt cuối; lượt 6 không còn choice; không đảo vai trong luồng test.
- Mobile không làm tràn toàn document theo chiều ngang; dock/panel vẫn sử dụng được.
- Không ghi nhận fatal JavaScript/page error trong test harness.

## PDF thực tế

PDF được export bằng chính `public/vendor/html2pdf.bundle.min.js` trong browser test:

- `Nhap_vai_mai-thuc-loan.pdf`: **A4, 3 trang, 1,045,151 bytes**.
- `Tong_ket_mai-thuc-loan.pdf`: **A4, 1 trang, 148,709 bytes**.

Tất cả 4 trang đã render PNG ở 150 DPI và kiểm tra trực quan:

- không blank;
- không cắt trái/phải;
- không chồng chữ;
- tiếng Việt hiển thị đúng dấu;
- block lượt không bị cắt bất hợp lý;
- không `[object Object]`;
- không JSON thô;
- không sessionId/API key/database ID;
- nguồn trong phiếu nhập vai hiển thị bằng tên tài liệu dễ đọc thay vì chỉ mã S1/S2.

PDF/PNG test nằm ngoài project và không được đưa vào ZIP cuối.

## Nguồn lịch sử đã kiểm tra

- *Đại Việt sử ký toàn thư* — Tập II, Cuốn thứ năm, đời thuộc Tùy và Đường: URL mở đúng văn bản và có mục năm 722 về Mai Thúc Loan.
- *Việt Nam sử lược* — Quyển I, Phần II, Chương V: URL mở đúng chương.
- *Khảo cứu lại cuộc khởi nghĩa của Mai Thúc Loan* — Phan Huy Lê, Nghiên Cứu Lịch Sử: dùng để thể hiện phục dựng 713–722 và giới hạn khoa học của chuyện cống vải.
- *Lịch sử Việt Nam – Tập 1* được khai báo bằng direct PDF; web reader của môi trường không nạp được vì file nguồn lớn, không phải URL giả/404 được phát hiện.
- Người Kể Sử chỉ dùng bổ trợ.

## Không thể kiểm tra đầy đủ do giới hạn môi trường

- `npm install` đã được thử nhưng npm registry không truy cập được (`EAI_AGAIN registry.npmjs.org`), nên không tuyên bố đã cài mới dependencies hoặc chạy Express bằng dependency vừa tải.
- Không có `OPENAI_API_KEY`/billing thật nên không gọi OpenAI live cho `/ask`, `/whatif`, `/roleplay`, `/speak`.
- Không có `ANALYTICS_INGEST_KEY` thật nên không thể xác nhận event cuối cùng đã được Manager ghi vào Supabase; code relay/payload và frontend event flow được kiểm tra tĩnh/browser mock.
- External `model-viewer` không được dùng trong browser harness; model thật đã được kiểm tra glTF 2.0, scene geometry, faces, bounds và path mapping riêng.

## Vercel Environment Variables

```env
OPENAI_API_KEY=
OPENAI_TEXT_MODEL=gpt-5-mini

OPENAI_TTS_MODEL=

ANALYTICS_API_URL=https://quan-ly-sigma.vercel.app
ANALYTICS_INGEST_KEY=

PORT=3000
```

Health sau deploy: `GET https://<domain>/health`.
