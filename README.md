# TOEIC Thông Minh

Web app ôn TOEIC (PWA, chạy tốt trên điện thoại và laptop, dùng offline sau lần mở đầu). Dữ liệu lấy từ file ghi chú: 513 thẻ từ vựng, 81 bài lý thuyết, 162 câu luyện công thức, 70 câu luyện theo Part.

## Chạy thử

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # kiểm tra kiểu + build ra dist/
```

## Deploy lên Vercel

**Cách 1 – GitHub (khuyên dùng):** đẩy thư mục này lên một repo, vào vercel.com → Add New → Project → chọn repo. Vercel tự nhận Vite (Build `npm run build`, Output `dist`). Bấm Deploy.

**Cách 2 – CLI:** `npx vercel` (lần đầu đăng nhập), sau đó `npx vercel --prod`.

Sau khi mở trên điện thoại: Chrome/Android → menu → “Cài đặt ứng dụng”; Safari/iOS → Chia sẻ → “Thêm vào MH chính”.

## Cập nhật nội dung

Sửa file `.md` rồi chạy: `node scripts/parse.mjs "đường dẫn/file.md" src/data` (tạo lại `parts.json`, `vocab.json`).

## Đề nghe có audio thật (Part 1–4)

Đề nằm ở `scripts/listening/set1.mjs` (nội dung tự soạn). Tạo mp3 và `src/data/listening.json`:

```bash
node scripts/build-audio.mjs        # cần Internet và ffmpeg; kết quả vào public/audio/
```

Thêm đề mới: copy `set1.mjs` thành `set2.mjs`, đổi `id`, nội dung, rồi chạy lại lệnh trên. Giọng đọc dùng dịch vụ TTS của Microsoft Edge qua thư viện `msedge-tts` (không chính thức, dùng cá nhân).

## Tính năng thông minh

- Ôn cách quãng: Chưa nhớ → 10 phút; Đã nhớ → 1, 3, 7, 14, 30 ngày (có nhiễu nhẹ để tránh dồn thẻ). Rất dễ nhảy 2 bậc. Thẻ sai ≥ 3 lần tự gắn “khó”.
- Phiên học thông minh: trộn xen kẽ thẻ đến hạn, từ mới (giới hạn mỗi ngày), câu sai đến hạn và câu của Part yếu nhất.
- Câu luyện sai đi vào lịch ôn cách quãng riêng; “Ôn câu sai” theo từng Part.
- Chế độ từ vựng: thẻ (Anh→nghĩa, nghĩa→Anh, điền câu), trắc nghiệm, gõ lại từ, nghe và gõ.
- Listening: đọc bằng giọng trình duyệt (0,8×), giọng nam/nữ cho hội thoại, lời thoại ẩn đến khi cần.
- Thi thử có bấm giờ, chấm theo Part, xem lại từng câu.
- Thống kê: độ thuộc từ, dự báo ôn 7 ngày, lịch hoạt động, chuỗi ngày, XP, huy hiệu.
- Sao lưu/khôi phục tiến độ (file JSON), chế độ tối, phím tắt trên laptop.
