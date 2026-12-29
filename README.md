# OnTracNghiem

Ngân hàng **Tư tưởng Hồ Chí Minh** nằm tại [`data/tthcm-question-bank.json`](data/tthcm-question-bank.json). Dữ liệu gồm các đề Azota, GradePTIT, hai báo cáo đối chiếu bài giảng PTIT và 11 cặp đề–đáp án bổ sung trong [`docs/tthcm_de/`](docs/tthcm_de/).

## Chạy web ôn tập

Cần Node.js 20 trở lên. Chạy `npm run dev` rồi mở `http://127.0.0.1:4173`. Khi sửa tệp giao diện hoặc ngân hàng, dừng và chạy lại lệnh để tạo bản mới.

### Khai phá dữ liệu

Chọn **Khai phá dữ liệu** hoặc mở `/?subject=data-mining`. Ngân hàng gồm **555 câu trắc nghiệm lý thuyết tiếng Anh**, mỗi câu có bốn phương án và một đáp án đúng. Có thể lọc theo chương và mức độ. Bản dịch và lời giải tiếng Việt hiện sau khi chọn đáp án trong chế độ luyện tập.

- **Thi thử** có [9 đề](data/data-mining-mock-exams.json), mỗi đề 50 câu trong 45 phút. Các đề không trùng câu. Đề 6 và Đề 7 gồm các câu soạn thêm cho những phần slide trước đó chưa có câu hỏi. Đề 8 và Đề 9 kết hợp câu hiểu bản chất với câu tình huống. Mỗi chủ đề có 8–9 câu để luyện đều vì thông báo thi chưa quy định tỷ lệ.
- Bấm **Bắt đầu làm bài** để tính giờ. Đóng hộp thoại, đổi đề hay tải lại trang trong cùng tab vẫn giữ hạn nộp và câu đã chọn nếu trình duyệt cho phép lưu phiên. Hết giờ, bài tự nộp. Sau khi nộp, xem điểm từng chương, bản dịch và lời giải hoặc bấm **Làm lại** để bắt đầu 45 phút mới.
- **Tóm tắt ôn tập** và **Ôn theo mốc** dùng [54 chủ đề](data/data-mining-review.json) theo sáu nội dung trong thông báo thi. Trang tóm tắt mở đầu bằng cấu trúc đề thi. Mỗi chương mở đầu bằng phần **Nhớ nhanh** gồm câu hỏi của chương, mẹo nhớ và bảng khái niệm có thể che cột phải để tự kiểm tra. Tiếp theo là các cặp dễ nhầm, từ khóa tiếng Anh, bảng chọn phương pháp theo tình huống, kiến thức chi tiết, công thức và câu luyện nhanh.
- **Tình huống** (`&set=scenario`) gồm [72 câu](data/data-mining-scenarios.json) về cách xử lý và lý do chọn phương pháp. Một nửa dựa trên slide, một nửa mở rộng từ giáo trình Han, Pei, Tong (ấn bản 4) và tài liệu scikit-learn. Lời giải ghi nguồn của từng câu.
- **Lý thuyết cuối kỳ** (`&set=final-theory`) gồm [170 câu](data/data-mining-final-theory.json). **Hiểu bài theo chương** (`&set=focus`) gồm [120 câu](data/data-mining-questions.json). Các bộ [chuyên sâu](data/data-mining-slide-practice.json) và [theo mức độ](data/data-mining-levels.json) có liên kết đến slide.
- **Lý thuyết · Studocu** (`&set=studocu`) gồm [31 câu](data/data-mining-studocu.json). **Lý thuyết · Ptweb** (`&set=final-review`) gồm [20 câu](data/data-mining-final-review.json). Số câu và trang tham chiếu theo tài liệu gốc.

Bước build kiểm tra loại câu, chương, mức độ, trang slide, mốc ôn tập, cấu trúc đề thi, [bản dịch](data/data-mining-questions-vi.json) và [lời giải tiếng Việt](data/data-mining-explanations-vi.json). Các câu trong bộ Hiểu bài, Lý thuyết cuối kỳ và Ptweb lưu trực tiếp hai ngôn ngữ trong từng bản ghi.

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
