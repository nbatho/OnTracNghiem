# OnTracNghiem

Ngân hàng **Tư tưởng Hồ Chí Minh** nằm tại [`data/tthcm-question-bank.json`](data/tthcm-question-bank.json). Dữ liệu gồm các đề Azota, GradePTIT, hai báo cáo đối chiếu bài giảng PTIT và 11 cặp đề–đáp án bổ sung trong [`docs/tthcm_de/`](docs/tthcm_de/).

## Chạy web ôn tập

Cần Node.js 20 trở lên. Chạy `npm run dev` rồi mở `http://127.0.0.1:4173`. Khi sửa tệp giao diện hoặc ngân hàng, dừng và chạy lại lệnh để tạo bản mới.

### Khai phá dữ liệu

Chọn **Khai phá dữ liệu** hoặc mở `/?subject=data-mining`. Lọc theo chương 1, 2, 4, 6, 8, 11 và mức độ từ cơ bản đến vận dụng cao. Tiến độ được lưu riêng theo môn. Trong chế độ luyện tập, câu hỏi chính bằng tiếng Anh, bản dịch tiếng Việt nằm bên dưới với cỡ chữ nhỏ hơn. Các phương án A, B, C, D chỉ dùng tiếng Anh. Lời giải tiếng Việt hiện sau khi trả lời, kèm phần tiếng Anh có thể mở rộng.

- **Lý thuyết cuối kỳ** (`&set=final-theory`) gồm [50 câu bổ sung](data/data-mining-final-theory.json) về khái niệm khai phá dữ liệu, đo lường và tiền xử lý, khai phá mẫu, phân loại, phân cụm và phát hiện ngoại lệ. Chọn **Khái niệm và thuật toán** (`&set=concept`) để luyện toàn bộ câu lý thuyết.
- **Hiểu bài theo chương** (`&set=focus`) gồm [48 câu](data/data-mining-questions.json), mỗi chương 8 câu từ nhận diện khái niệm đến bài toán nhiều bước.
- **Đề trắc nghiệm · Studocu** (`&set=studocu`) gồm [100 câu](data/data-mining-studocu.json) kèm bảng hoặc hình khi cần. **Ôn tập cuối kỳ · Ptweb** (`&set=final-review`) gồm [30 câu theo mục và 6 câu vận dụng](data/data-mining-final-review.json) thuộc phần Khai phá dữ liệu, trang 2–20. Lời giải ghi số trang PDF.
- **Câu chuyên sâu theo slide** dùng [bài theo chủ đề](data/data-mining-slide-practice.json). [Các câu theo mức độ](data/data-mining-levels.json) cũng lấy từ sáu bài giảng trong `web/data-mining-slides/`. Mỗi câu theo slide có liên kết mở trang liên quan.
- **Bài tính toán** (`&set=calculation`) lọc các câu trắc nghiệm có tính toán. Mục **Luyện bài tính** mở [bài tự nhập đáp án](data/data-mining-calculations.json) có bài mẫu và các bước giải. **Tóm tắt ôn tập** mở [kiến thức và công thức theo chương](data/data-mining-review.json).
- **Thi thử** có [5 đề](data/data-mining-mock-exams.json), mỗi đề 50 câu lý thuyết tiếng Anh trong 45 phút, chọn một đáp án. Các đề không trùng câu. Mỗi chủ đề có 8–9 câu để luyện đều vì thông báo thi chưa quy định tỷ lệ. Bộ Ptweb vẫn có trong phần luyện tập.
- Bấm **Bắt đầu làm bài** để tính giờ. Đóng hộp thoại, đổi đề hay tải lại trang trong cùng tab vẫn giữ hạn nộp và câu đã chọn nếu trình duyệt cho phép lưu phiên. Hết giờ, bài tự nộp. Sau khi nộp, xem điểm từng chương, bản dịch và lời giải hoặc bấm **Làm lại** để bắt đầu 45 phút mới.

Bước build kiểm tra chương, mức độ, phạm vi trang slide, đề thi, [bản dịch](data/data-mining-questions-vi.json) và [lời giải tiếng Việt](data/data-mining-explanations-vi.json). Các câu trong bộ Hiểu bài, Lý thuyết cuối kỳ và Ptweb lưu trực tiếp hai ngôn ngữ trong từng bản ghi.

### Chế độ luyện tập và môn Tư tưởng Hồ Chí Minh

- **Luyện tập tự do.** Web chấm ngay khi chọn. Câu trả lời sai được hỏi lại sau 3 câu khác, hoặc sớm hơn nếu lượt ôn còn ít câu. Mỗi lần trả lời sai, câu đó lại được xếp lịch hỏi lại. Lượt ôn hoàn thành khi bạn đã trả lời đúng tất cả các câu.
- **Đúng mới qua.** Chọn lại đúng để mở nút **Câu tiếp theo**. Sau khi chọn phương án, lời giải hiện ngay dưới các lựa chọn. Nếu khung câu hỏi chưa hiện hết nội dung, bấm **Xem lời giải** trên thanh chuyển câu để đến phần này.
- Chọn toàn bộ ngân hàng, một bộ đề từ Chương 1 đến Chương 6 hoặc bộ **LMS** gồm 95 câu theo đúng bản người dùng gửi. Các câu bổ sung xuất hiện sau các câu đã có trong từng chương. Tiến độ của từng phạm vi và chế độ được lưu trong trình duyệt.
- Trong **Phạm vi**, chọn **Mốc lịch sử và trích dẫn** để luyện các câu về thời điểm xảy ra sự kiện và nguồn của lời trích. Bộ đề soạn từ ngân hàng hiện có, đối chiếu bài giảng PTIT, giáo trình hệ không chuyên và văn bản gốc. Sau khi chọn đáp án, phần lời giải hiện tên tài liệu, số trang hoặc liên kết tra cứu. Dữ liệu nằm trong [tệp câu hỏi mốc lịch sử và trích dẫn](data/tthcm-history.json).
- **Toàn bộ ngân hàng** mặc định đi từ Chương 1 đến Chương 6, sau đó đến các câu tổng ôn chưa gắn chương. Câu thuộc nhiều chương xuất hiện một lần ở chương đầu tiên.
- Các câu bổ sung từ Ôn thi PTIT đã lọc trùng được đưa vào cuối chương tương ứng và xuất hiện trong **Toàn bộ ngân hàng**. Dữ liệu và nguồn nằm trong [tệp JSON Ôn thi PTIT](data/tthcm-onthiptit.json).
- Bật **Xáo trộn câu hỏi** hoặc **Xáo trộn phương án** để đổi thứ tự trong phạm vi đang chọn. Các câu có tham chiếu đến phương án khác theo chữ cái hoặc vị trí giữ thứ tự gốc. Mỗi tổ hợp tùy chọn có tiến độ riêng, giữ thứ tự khi tải lại trang và xáo lại khi bấm **Làm lại lượt ôn**.
- Phần phản hồi của câu bổ sung đã đối chiếu hiển thị dẫn chứng cùng liên kết nguồn. Với PDF, số trang tính cả bìa. Mục **Ngân hàng câu hỏi** liệt kê các câu chưa đủ căn cứ, hiện chấm tạm theo khóa đề, và các câu cần xem lại vì chưa có đáp án chấm được. Ở bộ LMS, câu về vai trò của văn hóa được chấm theo khóa của bản LMS và có ghi chú ngay dưới câu hỏi.

### Triển khai lên Vercel

Import repo vào Vercel với thư mục gốc là thư mục chứa `vercel.json`. Cấu hình trong repo chọn preset **Other**, chạy `npm run build` và phục vụ thư mục `dist/`. Web chạy hoàn toàn trong trình duyệt, không cần biến môi trường, database hay backend.

## Dùng ngân hàng câu hỏi

- Đọc mảng `questions` để lấy nội dung. Mỗi câu có `id`, `type`, `question` và `choices`. Hiển thị lựa chọn theo thứ tự trong tệp vì một số phương án nhắc đến chữ cái hoặc vị trí của lựa chọn khác.
- Khi chấm từ ngân hàng chung, chọn `status: "verified"` cho đáp án đã đối chiếu bài giảng PTIT, `status: "user_confirmed"` cho đáp án theo khóa LMS, `status: "textbook_verified"` cho câu bổ sung đã xác nhận hoặc sửa theo giáo trình, bài giảng hay nguồn chính thức, và `status: "source_key"` cho đáp án tạm theo khóa của đề bổ sung. Với trắc nghiệm, so lựa chọn với `answer.choiceId`.
- Chọn `status: "reference_verified"` cho các câu đã chốt ở đợt rà soát thứ hai. Các câu này có thêm `secondReview` ghi căn cứ (giáo trình và sử liệu chuẩn, không phải PDF bài giảng), `confidence` và ghi chú. Đọc [báo cáo của đợt rà soát](docs/TTHCM-Ra-soat-dap-an.md) trước khi dùng các câu `confidence: "low"`.
- Các câu `answer: null` được giữ để tham khảo. Xem `sources[].review` và `secondReview` để đọc lý do và số trang PDF.
- `canonicalSource` xác định phiên bản hiển thị. `sources` giữ số câu và đáp án từng đề trước khi gộp. Dùng `sourceId` để tra tên tệp và URL trong `sourceSets`. Với đề bổ sung, chương nằm trong `sourceSets[].chapter` hoặc trong `sources[].chapter` nếu là câu tổng ôn được phân theo nội dung. `hasSourceWarnings` báo câu có ít nhất một phiên bản nguồn cần lưu ý.
- `mergedVariants` lưu nội dung, phương án và kết quả rà soát của các bản trùng đã gộp. Dùng `sourceRefs` để đối chiếu với `sources` hoặc `sourceUrl` để mở nguồn Ôn thi PTIT.
- `textbookReview` ghi kết quả đối chiếu câu bổ sung. Mỗi mục trong `evidence` có `referenceId` trong `textbookReferences`. Nếu có, `pages` ghi số trang PDF và `locator` ghi mục, điều hoặc trang in. Dẫn chứng của câu `insufficient_evidence` ghi các nguồn liên quan đã tra, kèm lý do chưa chốt.

Bài giảng PDF trong `docs/` dùng phông nhúng nên không grep được trực tiếp. Dùng `python tools/pdftext.py "<đường dẫn PDF>" 67-69` để lấy văn bản theo trang, hoặc bỏ số trang để xuất cả 176 trang; `python tools/pdftext.py --selftest` kiểm tra bộ đọc còn chạy đúng. Sau khi sửa `secondReview` trong ngân hàng, chạy `python tools/genbaocao.py` để sinh lại báo cáo rà soát.

Các giá trị trong `pdfPages` là số thứ tự trang trong trình đọc PDF, tính cả bìa. `summary` ghi số câu gốc, số câu sau gộp và số câu theo trạng thái.

## Bản LMS do người dùng cung cấp

Bản [LMS người dùng gửi](docs/TTHCM-LMS-ban-nguoi-dung.txt) có 95 câu. Phương án A là đáp án theo đúng thứ tự lựa chọn trong bản này. Khi mở bộ LMS, đọc `sourceSets.LMS.userProvidedVersion.questionIdsInOrder` và dùng `userProvidedVariant` trong nguồn `LMS` của mỗi câu. Trường này có nội dung câu, thứ tự lựa chọn, đáp án và số thứ tự trong bản LMS.

Kết quả đối chiếu PDF vẫn nằm trong `sources[].review`. Riêng LMS gốc câu 73 về vai trò của văn hóa có khóa A trong bản người dùng gửi và vẫn mang cảnh báo lỗi phương án trong ngân hàng chung.
