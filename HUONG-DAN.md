# Sổ link du lịch: đưa lên web cho cả hội dùng (bản Gemini)

Làm trên máy tính, khoảng 45 phút. Các dịch vụ dùng: **GitHub** (giữ code), **Supabase** (database dùng chung), **Google AI Studio** (khoá Gemini), **Vercel** (đưa lên web).

> Bạn nhắc tới Firebase: bản này dùng **Supabase** làm database nên **không cần Firebase**. Hai cái làm cùng một việc là lưu dữ liệu dùng chung.

Giải nén zip trước. Mọi lệnh bên dưới chạy trong thư mục `so-link-du-lich-web`.

## Bước 1. Database (Supabase)
1. Vào supabase.com, đăng nhập, bấm **New project**. Đặt tên bất kỳ, vùng **Singapore**, đặt mật khẩu database, chờ 1 đến 2 phút.
2. Menu trái chọn **SQL Editor** > **New query**. Dán toàn bộ nội dung file `supabase.sql` vào, bấm **Run**. Thấy "Success" là xong.
3. **Project Settings** > **API** (hoặc **Data API**), chép lại:
   - **Project URL** (dạng `https://abcd.supabase.co`)
   - Khoá **service_role** (bấm Reveal). Đây là khoá bí mật, không gửi cho ai.

## Bước 2. Kích hoạt Gemini
1. Vào aistudio.google.com, đăng nhập bằng tài khoản Google.
2. Bấm **Get API key** > **Create API key** (chọn hoặc tạo một project nếu được hỏi). Chép khoá, dạng `AIza...`.
3. Mặc định là gói **miễn phí** có giới hạn lượt mỗi phút/ngày. Đủ cho nhóm nhỏ. Nếu báo "AI đang bị giới hạn lượt", đợi một lát hoặc bật thanh toán trong AI Studio để tăng hạn mức, nên đặt ngưỡng chi tiêu.
4. Lưu ý: ở gói miễn phí Google có thể dùng nội dung gửi lên để cải thiện sản phẩm. Đừng đưa ảnh chụp chứa thông tin riêng tư.
5. Gói Gemini Plus/AI Pro của bạn **không** cần cho việc này và cũng không thay được khoá API.

## Bước 3. Đưa code lên GitHub
1. Tạo tài khoản ở github.com. Bấm **New repository**, đặt tên `so-link-du-lich`, chọn **Private**, **không** tick thêm README, rồi **Create**.
2. Cài Git nếu chưa có (git-scm.com). Trong thư mục dự án chạy:
```
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/TEN-CUA-BAN/so-link-du-lich.git
git push -u origin main
```
(Thay `TEN-CUA-BAN` bằng tên GitHub của bạn. Lần đầu nó sẽ hỏi đăng nhập.)

Không có file khoá nào trong thư mục: khoá chỉ nhập trên Vercel ở bước sau. File `.gitignore` đã chặn `.env`.

## Bước 4. Đưa lên web bằng Vercel
1. Vào vercel.com, đăng nhập bằng tài khoản GitHub.
2. **Add New** > **Project** > chọn repo `so-link-du-lich` > **Import**.
3. Mở mục **Environment Variables** và thêm 4 biến:

| Tên | Giá trị |
|---|---|
| `APP_PASSCODE` | mã nhóm bạn tự đặt, ví dụ `hoi-di-choi-2027` |
| `SUPABASE_URL` | Project URL ở bước 1 |
| `SUPABASE_SERVICE_KEY` | khoá service_role ở bước 1 |
| `GEMINI_API_KEY` | khoá Gemini ở bước 2 |

4. Bấm **Deploy**, chờ khoảng 1 phút. Vercel cho link dạng `https://so-link-du-lich.vercel.app`.
5. Sau này sửa code: `git add . && git commit -m "..." && git push`, Vercel tự đưa bản mới lên. Đổi biến môi trường (kể cả mã nhóm) thì vào **Deployments** > **Redeploy**.

## Bước 5. Dùng và mời bạn bè
1. Mở link, nhập **tên** và **mã nhóm**.
2. Gửi bạn bè link và mã nhóm. Ai vào cũng nhập tên mình.
3. Mỗi mục có dòng "Thêm bởi …", chỉ người thêm mới sửa hoặc xoá được mục của mình.

## Bước 6. Cài như app trên điện thoại (không cần App Store, Google Play)
Trang đã là **PWA** (web app cài được), có sẵn icon và chế độ toàn màn hình:
- **iPhone**: mở bằng **Safari** (không phải Chrome) > nút Chia sẻ > **Thêm vào Màn hình chính** > Thêm.
- **Android**: mở bằng Chrome > menu ⋮ > **Cài đặt ứng dụng** (hoặc **Thêm vào màn hình chính**).
- **Máy tính**: Chrome/Edge có biểu tượng cài đặt ở thanh địa chỉ.

Mở từ icon đó sẽ không có thanh địa chỉ, giống app thật, và giữ nguyên mọi chức năng vì nó chính là trang web.
Hạn chế cần biết: không có thông báo đẩy trên iPhone trừ khi cài vào màn hình chính (và cần làm thêm), không có trên App Store để tìm kiếm, và app chỉ chạy khi có mạng (dữ liệu nằm trên server).

## Chi phí và lưu ý
- Vercel, Supabase, Gemini đều có gói miễn phí đủ cho nhóm bạn bè.
- Ai có mã nhóm là dùng được AI bằng khoá của bạn. Chỉ gửi mã cho người tin tưởng.
- Chặn sửa xoá mục của người khác chỉ làm ở giao diện, chưa phải khoá cứng ở server.
- Hai người sửa cùng một chuyến đúng lúc: người lưu sau có thể ghi đè người trước.
- Xếp lịch trình có thể mất 30 đến 60 giây. Nếu chuyến quá dài mà báo lỗi, giảm số ngày hoặc số điểm. Gói Hobby của Vercel có giới hạn thời gian chạy hàm, nếu hay bị cắt thì thử chọn ít điểm hơn.
- Khi xếp lịch trình, Gemini được phép tra Google Search để kiểm tra giờ mở cửa, khoảng cách. Vẫn nên đối chiếu lại bằng nút Google Maps trong từng điểm. Tắt tra cứu bằng biến `GEMINI_SEARCH=off`.
- Tên model mặc định là `gemini-2.5-flash`. Nếu Google đổi tên hoặc ngừng model này, đổi bằng biến `MODEL_DEFAULT` và `MODEL_QUICK`, không cần sửa code.
- Mình mới chỉ thử trên máy với Supabase và Gemini giả, chưa thử với dịch vụ thật.

## Gặp lỗi thì xem
- "Chưa kết nối được": kiểm tra `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, đã chạy `supabase.sql` chưa, rồi Redeploy.
- "Mã nhóm chưa đúng": kiểm tra `APP_PASSCODE`, và đã Redeploy sau khi thêm biến chưa.
- AI không trả lời: kiểm tra `GEMINI_API_KEY`, xem Vercel > project > **Logs** để biết thông báo lỗi từ Google (hết lượt, sai model, khoá sai...).
