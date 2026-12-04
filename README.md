# OnTracNghiem

Ngân hàng **Tư tưởng Hồ Chí Minh** nằm tại [`data/tthcm-question-bank.json`](data/tthcm-question-bank.json). Tệp JSON UTF-8 lấy từ các đề Azota, GradePTIT và hai báo cáo đối chiếu bài giảng PTIT trong [`docs/`](docs/).

## Chạy web ôn tập

Cần Node.js 20 trở lên. Chạy `npm run dev` rồi mở `http://127.0.0.1:4173`. Khi sửa tệp giao diện hoặc ngân hàng, dừng và chạy lại lệnh để tạo bản mới.

- **Luyện tập tự do.** Web chấm ngay khi chọn. Bạn có thể sang câu kế tiếp sau khi trả lời.
- **Đúng mới qua.** Khi chọn sai, phần giải thích hiện dưới các lựa chọn. Chọn lại đúng để mở nút **Câu tiếp theo**.
- Chọn toàn bộ ngân hàng, một bộ đề từ Chương 2 đến Chương 6 hoặc bộ **LMS** gồm 95 câu theo đúng bản người dùng gửi. Tiến độ của từng phạm vi và chế độ được lưu trong trình duyệt.
- Bật **Xáo trộn câu hỏi** hoặc **Xáo trộn phương án** để đổi thứ tự trong phạm vi đang chọn. Các câu có tham chiếu đến phương án khác theo chữ cái hoặc vị trí giữ thứ tự gốc. Mỗi tổ hợp tùy chọn có tiến độ riêng, giữ thứ tự khi tải lại trang và xáo lại khi bấm **Làm lại lượt ôn**.
- Ba câu chưa có đáp án chấm được trong ngân hàng chung vẫn xem được trong mục **Ngân hàng câu hỏi**. Ở bộ LMS, câu về vai trò của văn hóa được chấm theo khóa của bản LMS và có ghi chú ngay dưới câu hỏi.

### Triển khai lên Vercel

Import repo vào Vercel với thư mục gốc là thư mục chứa `vercel.json`. Cấu hình trong repo chọn preset **Other**, chạy `npm run build` và phục vụ thư mục `dist/`. Web chạy hoàn toàn trong trình duyệt, không cần biến môi trường, database hay backend.

## Dùng ngân hàng câu hỏi

- Đọc mảng `questions` để lấy nội dung. Mỗi câu có `id`, `type`, `question` và `choices`. Hiển thị lựa chọn theo thứ tự trong tệp vì một số phương án nhắc đến chữ cái hoặc vị trí của lựa chọn khác.
- Khi chấm từ ngân hàng chung, chọn `status: "verified"` cho đáp án đã đối chiếu PDF và `status: "user_confirmed"` cho đáp án theo khóa LMS do người dùng cung cấp. Với trắc nghiệm, so lựa chọn với `answer.choiceId`.
- Chọn `status: "reference_verified"` cho 96 câu đã chốt ở đợt rà soát thứ hai. Các câu này có thêm `secondReview` ghi căn cứ (giáo trình và sử liệu chuẩn, không phải PDF bài giảng), `confidence` và ghi chú. Đọc [báo cáo rà soát](docs/TTHCM-Ra-soat-dap-an.md) trước khi dùng các câu `confidence: "low"`.
- Chỉ còn 3 câu `answer: null` vì đề lỗi: `tthcm-c2-033`, `tthcm-c5-036`, `tthcm-lms-073`. Xem `sources[].review` và `secondReview` để đọc lý do và số trang PDF.
- `canonicalSource` xác định phiên bản hiển thị. `sources` giữ số câu và đáp án từng đề trước khi gộp. Dùng `sourceId` để tra tên tệp và URL trong `sourceSets`. `hasSourceWarnings` báo câu có ít nhất một phiên bản nguồn cần lưu ý.

Bài giảng PDF trong `docs/` dùng phông nhúng nên không grep được trực tiếp. Dùng `python tools/pdftext.py "<đường dẫn PDF>" 67-69` để lấy văn bản theo trang, hoặc bỏ số trang để xuất cả 176 trang; `python tools/pdftext.py --selftest` kiểm tra bộ đọc còn chạy đúng. Sau khi sửa `secondReview` trong ngân hàng, chạy `python tools/genbaocao.py` để sinh lại báo cáo rà soát.

Các giá trị trong `pdfPages` là số thứ tự trang trong trình đọc PDF, tính cả bìa. `summary` ghi số câu gốc, số câu sau gộp và số câu theo trạng thái.

## Bản LMS do người dùng cung cấp

Bản [LMS người dùng gửi](docs/TTHCM-LMS-ban-nguoi-dung.txt) có 95 câu. Phương án A là đáp án theo đúng thứ tự lựa chọn trong bản này. Khi mở bộ LMS, đọc `sourceSets.LMS.userProvidedVersion.questionIdsInOrder` và dùng `userProvidedVariant` trong nguồn `LMS` của mỗi câu. Trường này có nội dung câu, thứ tự lựa chọn, đáp án và số thứ tự trong bản LMS.

Kết quả đối chiếu PDF vẫn nằm trong `sources[].review`. Riêng LMS gốc câu 73 về vai trò của văn hóa có khóa A trong bản người dùng gửi và vẫn mang cảnh báo lỗi phương án trong ngân hàng chung.
