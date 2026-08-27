# Analytics Integration — Mai Thúc Loan

Luồng runtime:

```text
Browser → POST /analytics-event → backend website nhân vật → ANALYTICS_API_URL/api/events → Supabase
```

Mặc định:

```env
ANALYTICS_API_URL=https://quan-ly-sigma.vercel.app
ANALYTICS_INGEST_KEY=
```

Backend gửi metadata nhân vật đúng runtime:

```json
{"slug":"mai-thuc-loan","nameVi":"Mai Thúc Loan – Mai Hắc Đế","nameEn":"Mai Thuc Loan (Mai Hac De)"}
```

Các event tối thiểu: `session_start`, `session_end`, `character_open`, `profile_open`, `timeline_view`, `narration_play`, `narration_pause`, `ask_question`, `whatif_question`, `roleplay_start`, `roleplay_new_scenario`, `roleplay_choice`, `roleplay_end`, `language_change`, `pdf_export`.

Secret `ANALYTICS_INGEST_KEY` chỉ tồn tại ở backend/Vercel. Nếu Manager không sẵn sàng, website học tập vẫn tiếp tục hoạt động.
