# OnTracNghiem

Ngân hàng **Tư tưởng Hồ Chí Minh** nằm tại [`data/tthcm-question-bank.json`](data/tthcm-question-bank.json). Dữ liệu gồm các đề Azota, GradePTIT, hai báo cáo đối chiếu bài giảng PTIT và 11 cặp đề–đáp án bổ sung trong [`docs/tthcm_de/`](docs/tthcm_de/).

## Chạy web ôn tập

Cần Node.js 20 trở lên. Chạy `npm run dev` rồi mở `http://127.0.0.1:4173`. Khi sửa tệp giao diện hoặc ngân hàng, dừng và chạy lại lệnh để tạo bản mới.

Chọn **Khai phá dữ liệu** trong bộ chọn môn hoặc mở `/?subject=data-mining`. Môn này có tóm tắt, ví dụ giải mẫu và câu hỏi tiếng Anh trải đều 12 chương của giáo trình, với trọng tâm là sáu chương có slide trong `docs/DataMining/`. Tiến độ luyện tập được lưu riêng theo môn. Nội dung nằm trong [ngân hàng Data Mining](data/data-mining-questions.json) và [hướng dẫn ôn tập](data/data-mining-review.json).

Mục **Thi thử** có năm đề tiếng Anh, mỗi đề 30 câu và có lời giải sau khi nộp. Các đề 3–5 lấy 15 bài tính và 15 câu khái niệm hoặc thuật toán từ ngân hàng. Mỗi đề có ba câu từ mỗi chương có slide và hai câu từ mỗi chương còn lại. Danh sách câu theo đề nằm trong [tệp cấu hình đề thi thử](data/data-mining-mock-exams.json).

Trong **Phạm vi**, chọn **Câu chuyên sâu theo slide** để luyện từng bước thuật toán, cách chọn tham số và phân tích tình huống. Lời giải ghi tên bộ slide và khoảng số slide liên quan. Các câu chuyên sâu nằm trong [ngân hàng luyện theo slide](data/data-mining-slide-practice.json).

Trong **Phạm vi**, chọn một chương thuộc **Luyện theo chương trong slide**. Sáu chương ứng với sáu bộ slide trong `docs/DataMining/`, giữ số chương 1, 2, 4, 6, 8 và 11. Mỗi chương gộp câu từ tất cả ngân hàng và đi từ mức dễ đến mức khó. Mục **Ngoài slide (theo giáo trình)** chứa câu của các chương 3, 5, 7, 9, 10 và 12. Dùng ô **Mức độ** để chỉ luyện một mức trong phạm vi đang chọn. Mọi câu Data Mining đều được xếp vào một trong bốn mức. [Tệp mức độ](data/data-mining-levels.json) chứa các câu soạn riêng theo mức trong `levels` và mức của các câu ở những ngân hàng khác trong `existingQuestions`. Khi thêm câu vào ngân hàng khác, ghi thêm ID của câu vào `existingQuestions`; bước build báo lỗi nếu có câu chưa xếp mức.

- **Cơ bản** hỏi định nghĩa, công thức và thành phần của thuật toán.
- **Nhận biết** đưa ra mô tả hoặc ví dụ, yêu cầu gọi đúng khái niệm hay phương pháp.
- **Vận dụng** yêu cầu tính một bước hoặc áp dụng trực tiếp công thức, thuật toán.
- **Vận dụng cao** yêu cầu kết hợp nhiều bước, so sánh phương pháp hoặc phát hiện kết luận sai.

Dưới mỗi câu hỏi Data Mining có bản dịch tiếng Việt, kể cả trong **Thi thử**; các phương án giữ nguyên tiếng Anh. Bản dịch nằm trong [tệp dịch câu hỏi](data/data-mining-questions-vi.json), mỗi dòng ứng với một ID câu, và cũng được bước build kiểm tra đủ câu.

Lời giải của mỗi câu Data Mining có phần tiếng Anh và phần **Giải thích tiếng Việt**, kể cả trong **Thi thử**. Phần tiếng Việt nằm trong [tệp giải thích tiếng Việt](data/data-mining-explanations-vi.json), mỗi dòng ứng với một ID câu. Khi thêm câu mới, ghi thêm phần giải thích vào tệp này; bước build báo lỗi nếu còn thiếu.

Trong **Phạm vi**, chọn **Ôn theo Studocu (tiếng Anh)** để luyện đủ 100 câu theo thứ tự của bản HTML người dùng gửi, kèm dữ kiện, hình minh họa và lời giải đã đối chiếu. Dữ liệu nằm trong [ngân hàng ôn theo Studocu](data/data-mining-studocu.json).

Trong **Phạm vi**, chọn **Câu luyện thêm (tiếng Anh)** để luyện các câu bổ sung theo chương. Mỗi lời giải có liên kết tài liệu tham khảo. Dữ liệu nằm trong [ngân hàng câu luyện thêm](data/data-mining-extra-practice.json).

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
