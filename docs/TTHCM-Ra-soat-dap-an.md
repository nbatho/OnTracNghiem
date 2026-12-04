# Rà soát đáp án Tư tưởng Hồ Chí Minh

## LMS theo bản mới nhất

**95/95 câu chọn A theo thứ tự lựa chọn trong bản bạn gửi.** Nhóm 5 có 15 câu. Mỗi nhóm còn lại có 10 câu.

Tra theo số nhóm và số câu trong [bản LMS mới nhất](TTHCM-LMS-ban-nguoi-dung.txt). Trong [ngân hàng JSON](../data/tthcm-question-bank.json), bản này nằm ở `sources[].userProvidedVariant` của nguồn `LMS`.

## Kết quả rà soát 99 câu còn lại

Đã chốt **96** câu, còn **3** câu đề lỗi không có đáp án đúng. Độ tin cậy: 80 câu cao, 9 câu trung bình, 7 câu thấp.

Căn cứ chính là giáo trình Tư tưởng Hồ Chí Minh và sử liệu chuẩn, vì bản PDF bài giảng PTIT không chứa dữ kiện cho phần lớn các câu này — đó là lý do đợt đối chiếu trước để trống. Mọi câu chưa chắc chắn đã được rà lại bằng toàn văn PDF; ghi chú từng câu nói rõ PDF xác nhận, bác bỏ hay im lặng.

Cột **Key đề** là đáp án của bộ đề gốc: nơi khác với cột **Đáp án**, đề gốc chấm sai. Trong JSON, mỗi câu có `secondReview` kèm `confidence` và `note`; `status` đổi thành `reference_verified`.

### Câu cần đọc kỹ trước khi dùng

Độ tin cậy thấp — PDF không chốt được, tôi giữ theo key đề:

| Câu | Đáp án | Vì sao cần lưu ý |
|---|---|---|
| Azota Chương 2 câu 66 | A | Đã rà PDF trang 35: bài giảng chỉ ghi “Ngày 6-6-1938, Hồ Chí Minh viết thư cho một lãnh đạo Quốc tế Cộng sản, đề nghị cho phép trở về”, và việc điều động cuối 9/1938. Không có mốc 4/1928 nào. Giữ theo key đề là A nhưng độ tin cậy thấp. |
| Azota Chương 6 câu 1 | A | Đã rà toàn văn PDF: không có câu “không sợ thiếu, chỉ sợ không công bằng” và không có mốc 1966 hay 1967. Giữ theo key đề là 1966; một số tài liệu ghi 1967. |
| Azota Chương 6 câu 2 | B | PDF trang 155–158 nêu đúng ba nguyên tắc xây dựng đạo đức mới: nói đi đôi với làm – nêu gương, xây đi đôi với chống, tu dưỡng suốt đời. Không có nguyên tắc nào là “lập trường”; cụm “lập trường giai cấp công nhân” ở trang 120 thuộc nguyên tắc của Mặt trận. Giữ theo key đề là B nhưng câu hỏi lệch giáo trình. |
| Azota Chương 6 câu 67 | A | Đã rà PDF trang 154 và toàn văn: bài giảng không chép lời trích này. Nội dung lời trích mô tả cách thức tự phê bình và phê bình, tức phương án D; key đề lại chấm phương án gộp ở chữ A. Giữ theo key đề nhưng độ tin cậy thấp. |
| GradePTIT câu 60 | D | Đã rà PDF trang 45–46: bài giảng nói độc lập thật sự là “quyền tự quyết trên tất cả các lĩnh vực: từ kinh tế, chính trị, quân sự, ngoại giao” (gần phương án A) và độc lập gắn với cơm no, áo ấm, hạnh phúc (phương án D). Không có mệnh đề “độc lập về mặt kinh tế”. Giữ theo key đề là D. |
| GradePTIT câu 94 | B | Đã rà toàn văn PDF: không có chữ “khoán”. Giữ theo key đề là Hồ Chí Minh; lưu ý khoán hộ ở Vĩnh Phúc gắn với Kim Ngọc (1966). |
| GradePTIT câu 255 | C | Đã rà PDF trang 151–153: bài giảng chỉ có “Chữ Liêm phải đi đôi với chữ Kiệm. Cũng như chữ Kiệm phải đi với chữ Cần”, không có phép ví nào. Nguyên văn Hồ Chí Minh là “Cần với Kiệm phải đi đôi với nhau như hai chân của con người”, không khớp phương án nào; giữ theo key đề là C. |

### Câu tin cậy trung bình

Đáp án khớp giáo trình nhưng bài giảng PTIT không có nguyên văn để đối chiếu:

| Câu | Đáp án | Ghi chú |
|---|---|---|
| Azota Chương 2 câu 60 | B | Đã rà PDF trang 32: bài giảng kể việc đọc Sơ thảo Luận cương của Lênin tháng 7/1920 nhưng không ghi nhan đề bài viết chứa lời trích. Giữ theo key đề; nguyên văn là bài “Con đường dẫn tôi đến chủ nghĩa Lênin” (1960). |
| Azota Chương 3 câu 20 | B | Đã rà PDF trang 74–75: bài giảng nói phát huy dân chủ xã hội chủ nghĩa, không xếp hạng các thành tựu chính trị của đổi mới. Giữ theo key đề. |
| Azota Chương 3 câu 21 | D | Đã rà toàn văn PDF: không có chữ “tâm đắc”. Giữ theo key đề. |
| Azota Chương 3 câu 59; Azota Chương 3 câu 85 | D | Đã rà toàn văn PDF: không có câu “chủ nghĩa xã hội cộng với khoa học”. Chốt theo nguyên văn thường dẫn là “hạnh phúc vô tận”, khớp key của câu 85. |
| Azota Chương 3 câu 108 | C | Bài giảng trang 67 định nghĩa nhiệm vụ thời kỳ quá độ là “đấu tranh cải tạo, xóa bỏ tàn tích của chế độ xã hội cũ, xây dựng các yếu tố mới… trên tất cả các lĩnh vực”, tức kết hợp cải tạo với xây dựng (phương án C). Key đề chấm B; nếu giảng viên dùng key đó thì chọn B. |
| Azota Chương 4 câu 16 | D | Đã rà toàn văn PDF: không có cụm “phương thức cầm quyền” hay “năng lực cầm quyền”. Giữ theo key đề. |
| Azota Chương 4 câu 65 | B | PDF trang 64: “Trong buổi ra mắt Đảng lao động Việt Nam, ngày 3-3-1951, Người đã chỉ rõ: Mục đích của Đảng… 8 chữ là: Đoàn kết toàn dân, phụng sự Tổ quốc”. Bốn phương án không có tên sự kiện này; B (Đại hội II, 2/1951) là mốc gần nhất. |
| Azota Chương 5 câu 20 | C | PDF trang 124: đoàn kết quốc tế “tạo thành sức mạnh tổng hợp đảm bảo cho thắng lợi của cách mạng”. Nhãn “có ý nghĩa chiến lược, quyết định thành công” ở trang 109 là của đại đoàn kết toàn dân tộc. Phương án C vẫn sát nhất. |
| Azota Chương 6 câu 35 | A | Đã rà toàn văn PDF: không có phương châm “học đi đôi với hành”. Giữ theo key đề. |

### Câu đề lỗi, không chốt được

| Câu | Tình trạng |
|---|---|
| Azota Chương 2 câu 33 | Lời trích thuộc bức thư xin về nước năm 1938; không có mốc 1938 trong bốn lựa chọn. Key đề là 4-1928. |
| Azota Chương 5 câu 36 | Cả “Nhà nước xã hội chủ nghĩa” và “Tòa án nhân dân” đều không phải thành viên Mặt trận, nên câu phủ định có hai đáp án. Key đề chọn C. |
| LMS câu 73 | Câu phủ định không có đáp án rõ ràng: bài giảng xếp A, C và D đều thuộc vai trò của văn hóa. Key LMS là A. |

### Toàn bộ đáp án theo bộ đề

#### Azota Chương 2 (19 câu)

[Mở đề gốc](TTHCM-Chuong-2-co-dap-an.txt)

| Số câu gốc | Câu hỏi | Đáp án | Nội dung đáp án | Key đề | Độ tin cậy | Căn cứ | Trang PDF |
|---|---|---|---|---|---|---|---|
| Azota Chương 2 câu 6 | Tìm 1 câu có nội dung bị nhầm lẫn trong các câu sau: một trong những nguồn gốc của tư tưởng Hồ Chí Minh là tiếp thu tư tưởng và văn hoá phương Tây, cụ thể là: | **A** | Ở nước Anh, Nguyễn Ái Quốc đã tiếp nhận được lý tưởng tự do, bình đẳng, bác ái và tư tưởng dân chủ của các nhà khai sáng Anh | Azota Chương 2:A | Cao | Tự do – bình đẳng – bác ái gắn với Cách mạng Pháp và các nhà khai sáng Pháp, không phải nước Anh. | 26, 27 |
| Azota Chương 2 câu 14 | Nguyễn Tất Thành ở nước Anh vào thời gian nào? | **B** | 1913-1917 | Azota Chương 2:B | Cao | Nguyễn Tất Thành ở Anh khoảng cuối 1913 đến 1917 rồi trở lại Pháp. | 30, 31, 32 |
| Azota Chương 2 câu 17 | “Ỷ Pháp cầu tiến bộ chẳng khác nào xin giặc rủ lòng thương” là câu Nguyễn Ái Quốc nói về chủ trương cứu nước của ai? | **C** | Phan Chu Trinh | Azota Chương 2:C | Cao | “Ỷ Pháp cầu tiến bộ” là nhận xét về chủ trương của Phan Chu Trinh. | 20, 30, 31 |
| Azota Chương 2 câu 19 | Trong thời gian ở nước ngoài, Nguyễn Tất Thành làm những công việc gì? | **B** | Tất cả các công việc trên | Azota Chương 2:B | Cao | Người làm phụ bếp, cào tuyết, đốt lò, bán báo, thợ ảnh, làm bánh. | 29, 30, 31, 32 |
| Azota Chương 2 câu 20 | Nguyễn Tất Thành lên con tàu amiral Latusơ Torovil để tìm đường cứu nước vào thời gian nào và tại đâu? | **C** | Ngày 5/6/1911 tại Bến cảng Nhà Rồng | Azota Chương 2:C | Cao | Tàu Amiral Latouche-Tréville rời Bến cảng Nhà Rồng ngày 5/6/1911. | 31 |
| Azota Chương 2 câu 28 | Chọn đáp án trả lời đúng cho câu hỏi: Theo Hồ Chí Minh, ưu điểm lớn nhất của chủ nghĩa Mác là gì? | **C** | Phương pháp làm việc biện chứng | Azota Chương 2:C | Cao | Hồ Chí Minh: chủ nghĩa Mác có ưu điểm là phương pháp làm việc biện chứng. | 27, 28 |
| Azota Chương 2 câu 34 | Nguyễn Tất Thành ở nước Mỹ vào thời gian nào? | **C** | 1912-1913 | Azota Chương 2:C | Cao | Nguyễn Tất Thành ở Mỹ khoảng 1912–1913. | 30, 31, 32 |
| Azota Chương 2 câu 39 | Nguyễn Tất Thành dạy học ở trường Dục Thanh vào thời gian nào? | **A** | Tháng 9/1910 đến tháng 2/1911 | Azota Chương 2:A | Cao | Dạy ở trường Dục Thanh từ tháng 9/1910 đến tháng 2/1911. | 30 |
| Azota Chương 2 câu 46 | Theo Hồ Chí Minh, ở đời và làm người thì phải làm gì? | **D** | Cả A, B, C đều đúng | Azota Chương 2:D | Cao | “Ở đời và làm người” thì phải thương nước, thương dân, thương nhân loại bị áp bức. | 151, 152, 153, 154, 155 |
| Azota Chương 2 câu 48 | Nguyễn Tất Thành đã tham dự cuộc biểu tình chống thuế của nông dân tỉnh Thừa Thiên Huế vào thời gian nào? | **A** | Tháng 5/1908 | Azota Chương 2:A | Cao | Tham gia biểu tình chống thuế ở Trung Kỳ tháng 5/1908. | 30 |
| Azota Chương 2 câu 49 | Hồ Chí Minh lấy tên Nguyễn Ái Quốc vào thời gian nào? | **A** | Tại Hội Nghị Vécxay (Pháp) ngày 18/6/1919 | Azota Chương 2:A | Cao | Tên Nguyễn Ái Quốc xuất hiện cùng bản Yêu sách gửi Hội nghị Vécxay 18/6/1919. | 31, 32 |
| Azota Chương 2 câu 54 | Nguyễn Tất Thành nói: “Tôi muốn đi ra nước ngoài xem nước Pháp và các các nước khác làm như thế nào, tôi sẽ trở về giúp đồng bào chúng ta”. Câu nói trên vào thời gian nào? | **D** | Tháng 6/1911 | Azota Chương 2:D | Cao | Câu nói trước khi lên đường, tháng 6/1911. | 31, 47 |
| Azota Chương 2 câu 55 | Hồ Chí Minh viết tác phẩm “Đường Kách Mệnh” vào năm nào? | **B** | Năm 1927 | Azota Chương 2:B | Cao | Đường Kách Mệnh hoàn thành và xuất bản năm 1927. | 33, 34 |
| Azota Chương 2 câu 56 | Nguyễn Ái quốc gửi bản “Yêu sách của nhân dân Việt Nam” tới Hội nghị Vécxay vào ngày, tháng, năm nào? | **C** | 18/6/1919 | Azota Chương 2:C | Cao | Bản Yêu sách gửi Hội nghị Vécxay ngày 18/6/1919. | 31, 32 |
| Azota Chương 2 câu 59 | “Đưa hổ cửa trước, rước beo cửa sau” là câu Nguyễn Ái Quốc nói về chủ trương cứu nước của ai? | **B** | Phan Bội Châu | Azota Chương 2:B | Cao | “Đưa hổ cửa trước, rước beo cửa sau” là nhận xét về chủ trương của Phan Bội Châu. | 20, 30, 31 |
| Azota Chương 2 câu 60 | “Luận cương của V.I. Lênin làm cho tôi rất cảm động, phấn khởi, sáng tỏ, tin tưởng biết bao. Tôi vui mừng đến phát khóc lên. Ngồi một minh trong buồng tối mà tôi nói to lên nhhư đang nói trước quần chúng đông đảo: hỡi đồng bào bị đọa đày đau khổ? Đây là cái cần thiết cho chung ta, đây là con đường giải phóng của chúng ta”. Câu nói này của Nguyễn Ái Quốc được trích từ tác phẩm nào? | **B** | Con đường dẫn tôi đến với chủ nghĩa Mác - Lênin | Azota Chương 2:B | Trung bình | Đã rà PDF trang 32: bài giảng kể việc đọc Sơ thảo Luận cương của Lênin tháng 7/1920 nhưng không ghi nhan đề bài viết chứa lời trích. Giữ theo key đề; nguyên văn là bài “Con đường dẫn tôi đến chủ nghĩa Lênin” (1960). | 27, 32 |
| Azota Chương 2 câu 66 | Nguyễn Ái Quốc được Ban chấp hành Trung ương Quốc tế Cộng sản ra Quyết định đồng ý để Người trở về Đông Dương theo nguyện vọng vào thời gian nào? | **A** | 4-1928 | Azota Chương 2:A | Thấp | Đã rà PDF trang 35: bài giảng chỉ ghi “Ngày 6-6-1938, Hồ Chí Minh viết thư cho một lãnh đạo Quốc tế Cộng sản, đề nghị cho phép trở về”, và việc điều động cuối 9/1938. Không có mốc 4/1928 nào. Giữ theo key đề là A nhưng độ tin cậy thấp. | 35 |
| Azota Chương 2 câu 69 | Giai đoạn hình thành cơ bản Tư tưởng về cách mạng Việt Nam của Nguyễn Ái Quốc được tính từ... | **C** | 1921 → 1930 | Azota Chương 2:C | Cao | Giai đoạn hình thành cơ bản tư tưởng về cách mạng Việt Nam: 1921–1930. | 32, 33, 34 |
| Azota Chương 2 câu 70; Azota Chương 3 câu 50 | Năm 1941, Nguyễn Ái Quốc viết một tác phẩm có câu mở đầu: “Dân ta phải biết sử ta; Cho tường gốc tích nước nhà Việt Nam”. Đó là tác phẩm... ? | **C** | “Lịch sử nước ta” | Azota Chương 2:B, Azota Chương 3:C | Cao | Tác phẩm “Lịch sử nước ta”, 1941. Key B của đề Chương 2 sai. | 36, 37 |

#### Azota Chương 3 (21 câu)

[Mở đề gốc](TTHCM-Chuong-3-co-dap-an.txt)

| Số câu gốc | Câu hỏi | Đáp án | Nội dung đáp án | Key đề | Độ tin cậy | Căn cứ | Trang PDF |
|---|---|---|---|---|---|---|---|
| Azota Chương 3 câu 20 | Thành tựu nổi bật nhất của Việt Nam về chính trị trong những năm đổi mới là: | **B** | Chính trị ổn định | Azota Chương 3:B | Trung bình | Đã rà PDF trang 74–75: bài giảng nói phát huy dân chủ xã hội chủ nghĩa, không xếp hạng các thành tựu chính trị của đổi mới. Giữ theo key đề. | 72–138 |
| Azota Chương 3 câu 21 | Hồ Chí Minh tâm đắc nhất ở Lênin điều gì? | **D** | Lênin đã giải phóng cho dân tộc mình | Azota Chương 3:D | Trung bình | Đã rà toàn văn PDF: không có chữ “tâm đắc”. Giữ theo key đề. | 27, 28, 32, 48 |
| Azota Chương 3 câu 31; Azota Chương 3 câu 78; Azota Chương 4 câu 15 | Theo Hồ Chí Minh, chế độ chính trị mà chúng ta xây dựng là chế độ... | **B** | Do nhân dân lao động làm chủ | Azota Chương 3:B, Azota Chương 3:C, Azota Chương 4:A | Cao | Đặc trưng chính trị của CNXH theo Hồ Chí Minh: chế độ do nhân dân lao động làm chủ. | 55, 56, 57, 58 |
| Azota Chương 3 câu 34; Azota Chương 3 câu 39 | Chọn đáp án trả lời đúng cho câu hỏi: Những câu sau đây, câu nào là của Hồ Chí Minh? | **D** | Cả ba đáp án đều đúng | Azota Chương 3:D, Azota Chương 3:D | Cao | Cả ba lời trích đều của Hồ Chí Minh. | 26, 27, 28, 109, 110 |
| Azota Chương 3 câu 38; Azota Chương 3 câu 65 | Chọn đáp án trả lời đúng cho câu hỏi: Theo Hồ Chí Minh, chủ nghĩa cộng sản thích ứng ở đâu dễ hơn? | **A** | Ở các nước châu Á, phương Đông | Azota Chương 3:A, Azota Chương 3:C | Cao | Hồ Chí Minh: chủ nghĩa cộng sản thích ứng ở châu Á dễ hơn ở châu Âu. Key C của câu 65 sai. | 26, 27, 28, 56, 57 |
| Azota Chương 3 câu 49 | Theo Hồ Chí Minh, đâu là mâu thuẫn chủ yếu nhất trong thời kì quá độ ở nước ta? | **C** | Mâu thuẫn giữa yêu cầu phát triển cao đất nước với thực trạng nghèo nàn, lạc hậu | Azota Chương 3:C | Cao | Mâu thuẫn giữa yêu cầu phát triển cao với thực trạng kinh tế – xã hội thấp kém. | 65, 66, 67, 68 |
| Azota Chương 3 câu 51 | “Trong lúc này, quyền lợi của dân tộc là cao hơn hết thẩy”. Kết luận trên là nội dung của hội nghị nào của ban chấp hành TW Đảng Cộng sản Đông Dương do Nguyễn Ái Quốc chủ trì? | **B** | Hội nghị TW 8 (11/1941) | Azota Chương 3:B | Cao | PDF trang 36 xác nhận: “Tháng 5 năm 1941 Người triệu tập và chủ trì hội nghị Ban chấp hành Trung ương Đảng lần thứ 8” cùng nguyên văn “Trong lúc này quyền lợi dân tộc giải phóng cao hơn hết thảy”. Đáp án là Hội nghị Trung ương 8; phương án B in sai mốc 11/1941, đúng là 5/1941. | 44 |
| Azota Chương 3 câu 59; Azota Chương 3 câu 85 | Hồ Chí Minh đã khẳng định: “Chủ nghĩa xã hội cộng với khoa học sẽ đưa loài người đến ....”. Hãy điền vào chỗ trống để hoàn thiện câu trên. | **D** | Hạnh phúc vô tận | Azota Chương 3:D, Azota Chương 3:D | Trung bình | Đã rà toàn văn PDF: không có câu “chủ nghĩa xã hội cộng với khoa học”. Chốt theo nguyên văn thường dẫn là “hạnh phúc vô tận”, khớp key của câu 85. | — |
| Azota Chương 3 câu 74 | “... Phải nhìn cho rộng, suy cho kỹ/ Kiên quyết, không ngừng thế tấn công/ Lạc nước, hai xe đành bỏ phí/ Gặp thời, một tốt cũng thành công...”. Ý trong bài thơ trên của Bác nói gì? | **D** | Chiến lược, chiến thuật cách mạng | Azota Chương 3:D | Cao | Bài “Học đánh cờ”: nói về chiến lược, chiến thuật cách mạng. | 15, 16, 36, 37, 38 |
| Azota Chương 3 câu 76 | Theo Hồ Chí Minh, ai là người đầu tiên đã đặt cơ sở cho một thời đại mới, thật sự cách mạng trong các nước thuộc địa... | **B** | V.I. Lênin | Azota Chương 3:B | Cao | V.I. Lênin. | 22, 23, 27, 28 |
| Azota Chương 3 câu 83 | Chọn cụm từ điền vào chỗ trống đúng với tư tưởng Hồ Chí Minh: “Nông dân giàu thì nước ta giàu, ... thịnh thì nước ta thịnh”. | **C** | Nông nghiệp | Azota Chương 3:C | Cao | “Nông dân giàu thì nước ta giàu, nông nghiệp thịnh thì nước ta thịnh”. | 67, 68 |
| Azota Chương 3 câu 84 | Chọn đáp án trả lời đúng cho câu hỏi: Ai là người đã có công lớn trong việc cứu Hồ Chí Minh thoát khỏi nhà tù của thực dân Anh ở Hồng Kông...? | **B** | Luật sư Lôdobai (Lôdobi) | Azota Chương 3:B | Cao | Luật sư Loseby (Lôdơbai). | 35 |
| Azota Chương 3 câu 90 | Luận điểm “Chủ nghĩa tư bản là một con đĩa có 1 cái vòi bám vào giai cấp vô sản ở chính quốc và 1 cái vòi khác bám vào giai cấp vô sản ở các nước thuộc địa. Nếu muốn giết con vật ấy, người ta phải đồng thời cắt cả 2 vòi” của Hồ Chí Minh được trích từ tác phẩm nào? | **A** | Bản án chế độ thực dân pháp | Azota Chương 3:A | Cao | Hình tượng “con đỉa hai vòi” trong Bản án chế độ thực dân Pháp. | 52 |
| Azota Chương 3 câu 96 | Dưới đây là tóm tắt một số luận điểm của Hồ Chí Minh về mối quan hệ dân tộc và giai cấp. Luận điểm nào chứng tỏ từ rất sớm, Hồ Chí Minh đã có quan điểm hội nhập kinh tế quốc tế? | **A** | Đồng thời chúng tôi rất hoan nghênh tư bản Pháp và tư bản các nước khác thật thà cộng tác với chúng tôi. Một là để xây dựng lại Việt Nam sau lúc chiến tranh tàn phá, hai là để điều hoà kinh tế thế giới và giữ gìn hoà bình | Azota Chương 3:A | Cao | Lời hoan nghênh tư bản Pháp và tư bản các nước thật thà cộng tác. | 41, 133, 134, 135, 136 |
| Azota Chương 3 câu 102 | “Dân ta phải thuộc sử ta; Cho tường gốc tích nước nhà Việt Nam”. Câu thơ trên của Hồ Chí Minh hàm ý gì? | **C** | Cả 3 phương án trên | Azota Chương 3:C | Cao | Cả ba ý đều đúng. | 36, 37 |
| Azota Chương 3 câu 108 | Theo Hồ Chí Minh, nhiệm vụ cơ bản của nước ta khi bước vào thời kỳ quá độ lên CNXH là gì? | **C** | Kết hợp cải tạo với xây dựng mà xây dựng lá chủ yếu | Azota Chương 3:B | Trung bình | Bài giảng trang 67 định nghĩa nhiệm vụ thời kỳ quá độ là “đấu tranh cải tạo, xóa bỏ tàn tích của chế độ xã hội cũ, xây dựng các yếu tố mới… trên tất cả các lĩnh vực”, tức kết hợp cải tạo với xây dựng (phương án C). Key đề chấm B; nếu giảng viên dùng key đó thì chọn B. | 67, 68, 69 |
| Azota Chương 3 câu 115; Azota Chương 3 câu 127; GradePTIT câu 92 | Chọn đáp án trả lời đúng cho câu hỏi: Theo Hồ Chí Minh, tại sao cần thực hiện chế độ làm khoán dưới chủ nghĩa xã hội? | **D** | Cả A, B, C | Azota Chương 3:D, Azota Chương 3:B, GradePTIT:D | Cao | Làm khoán có lợi cho người lao động, cho tập thể và cho Nhà nước. Key B của câu 127 sai. | 55, 56, 63, 67, 68 |
| Azota Chương 3 câu 120 | Bác Hồ viết: “Nay chúng ta đã giành được quyền độc lập, một trong những công việc phải thực hiện cấp tốc trong lúc này, là nâng cao dân trí.... Phụ nữ lại càng phải đi học, đã lâu chị em bị kìm hãm, đây là lúc chị em phải cố gắng để kịp nam giới”. Đoạn văn trên trích từ văn bản nào của Hồ Chí Minh? | **A** | Chống nạn thất học | Azota Chương 3:A | Cao | Trích bài “Chống nạn thất học” (1945). | 145, 146, 164, 165 |
| Azota Chương 3 câu 121 | Thực chất của giải phóng giai cấp theo Tư tưởng Hồ Chí Minh là... | **D** | Xóa hết các giai cấp bóc lột với tính cách là giai cấp thống trị xã hội | Azota Chương 3:D | Cao | Xóa bỏ các giai cấp bóc lột với tính cách là giai cấp thống trị xã hội. | 11–163 |
| Azota Chương 3 câu 122 | Trong Tư tưởng Hồ Chí Minh, giải phóng con người trước hết là... | **D** | Giải phóng quần chúng lao động | Azota Chương 3:D | Cao | Giải phóng quần chúng lao động. | 11–163 |
| Azota Chương 3 câu 141 | Trong các luận điểm dưới đây, luận điểm nào của Hồ Chí Minh? | **B** | Cần xem xét lại chủ nghĩa Mác về cơ sở lịch sử của nó, củng cố nó bằng dân tộc học phương Đông | Azota Chương 3:B | Cao | “Xem xét lại chủ nghĩa Mác… bằng dân tộc học phương Đông” là của Hồ Chí Minh; A và C là của Mác – Ăngghen. | 26, 27, 28, 109, 110 |

#### Azota Chương 4 (9 câu)

[Mở đề gốc](TTHCM-Chuong-4-co-dap-an.txt)

| Số câu gốc | Câu hỏi | Đáp án | Nội dung đáp án | Key đề | Độ tin cậy | Căn cứ | Trang PDF |
|---|---|---|---|---|---|---|---|
| Azota Chương 4 câu 16 | Theo Tư tưởng Hồ Chí Minh, Đảng Cộng sản Việt Nam vừa là người lãnh đạo, vừa là đầy tớ trung thành của nhân dân, Đảng phải chăm lo mối quan hệ giữa Đảng với dân là nhằm... | **D** | Cả A, B, C | Azota Chương 4:D | Trung bình | Đã rà toàn văn PDF: không có cụm “phương thức cầm quyền” hay “năng lực cầm quyền”. Giữ theo key đề. | 87, 88, 106 |
| Azota Chương 4 câu 17 | Theo Hồ Chí Minh, nguy cơ lớn nhất của một đảng cầm quyền là... | **A** | Sai lầm về đường lối và suy thoái đạo đức của cán bộ, đảng viên | Azota Chương 4:A | Cao | Sai lầm về đường lối và suy thoái đạo đức của cán bộ, đảng viên. | 81–105 |
| Azota Chương 4 câu 32 | Vì sao giai cấp nông dân không thể lãnh đạo được cuộc cách mạng xã hội chủ nghĩa? | **C** | Họ không có hệ tư tưởng độc lập và không đại diện cho phương thức sản xuất tiên tiến | Azota Chương 4:C | Cao | Không có hệ tư tưởng độc lập và không đại diện cho phương thức sản xuất tiên tiến. | 49, 50, 51, 79, 80, 81 |
| Azota Chương 4 câu 43 | Theo Hồ Chí Minh, việc học phải được tiến hành như thế nào? | **D** | Cả A, B, C | Azota Chương 4:D | Cao | Học mọi lúc mọi nơi, học ở mọi người, tự học và đào tạo lại. | 13–165 |
| Azota Chương 4 câu 51 | Theo Hồ Chí Minh: “Đảng Cộng sản Việt Nam ra đời là sản phẩm của sự kết hợp chủ nghĩa Mác – Lênin, với phong trào công nhân và ... ở nước ta vào những năm cuối thập kỷ của của thế kỷ XX” | **A** | Phong trào yêu nước | Azota Chương 4:A | Cao | Phong trào yêu nước. Thân câu ghi sai: đúng là những năm cuối thập kỷ 20 của thế kỷ XX. | 34, 79, 80, 81 |
| Azota Chương 4 câu 65 | “Mục đích của Đảng lao động Việt Nam có thể gồm trong 8 chữ là: đoàn kết toàn dân, phụng sự Tổ quốc”. Hồ Chí Minh nói câu trên nhân sự kiện chính trị nào? | **B** | Đại hội II | Azota Chương 4:B | Trung bình | PDF trang 64: “Trong buổi ra mắt Đảng lao động Việt Nam, ngày 3-3-1951, Người đã chỉ rõ: Mục đích của Đảng… 8 chữ là: Đoàn kết toàn dân, phụng sự Tổ quốc”. Bốn phương án không có tên sự kiện này; B (Đại hội II, 2/1951) là mốc gần nhất. | 64, 111 |
| Azota Chương 4 câu 81 | “Việc gì lợi cho dân, ta phải hết sức làm. Việc gì hại đến dân, ta phải hết sức tránh. Chúng ta phải yêu dân, kính dân thì dân mới yêu ta, kính ta”. Những câu trên trích từ bài viết nào của Hồ Chí Minh? | **D** | Thư gửi ủy ban nhân dân các kỳ, tỉnh, huyện và làng | Azota Chương 4:D | Cao | Thư gửi Ủy ban nhân dân các kỳ, tỉnh, huyện và làng (17/10/1945). | 63, 96, 162 |
| Azota Chương 4 câu 82 | Một nhà nước pháp quyền có hiệu lực pháp lý mạnh mẽ theo Tư tưởng Hồ Chí Minh phải là... | **D** | Cả A, B, C | Azota Chương 4:B | Cao | Giáo trình nêu ba điều kiện: nhà nước hợp hiến, quản lý bằng pháp luật và đưa pháp luật vào cuộc sống, đội ngũ cán bộ đủ đức đủ tài. Key B của đề bỏ sót hai ý còn lại. | 97, 98, 99, 103, 104, 105 |
| Azota Chương 4 câu 88 | Nguyên tắc xây dựng Đảng kiểu mới theo theo Tư tưởng Hồ Chí Minh là... | **D** | Cả A, B, C | Azota Chương 4:D | Cao | Năm nguyên tắc: tập trung dân chủ; tập thể lãnh đạo – cá nhân phụ trách; tự phê bình và phê bình; kỷ luật nghiêm minh tự giác; đoàn kết thống nhất trong Đảng. | 83–89 |

#### Azota Chương 5 (9 câu)

[Mở đề gốc](TTHCM-Chuong-5-co-dap-an.txt)

| Số câu gốc | Câu hỏi | Đáp án | Nội dung đáp án | Key đề | Độ tin cậy | Căn cứ | Trang PDF |
|---|---|---|---|---|---|---|---|
| Azota Chương 5 câu 2 | Động lực chủ đạo của sự phát triển đất nước ta hiện nay là gì? | **D** | Đại đoàn kết dân tộc | Azota Chương 5:D | Cao | Đại đoàn kết dân tộc. | 136, 137, 138, 139 |
| Azota Chương 5 câu 4 | Luận điểm: “Chủ nghĩa dân tộc là một động lực lớn của đất nước” của Hồ Chí Minh được trích từ tác phẩm nào? | **D** | Báo cáo Bắc kỳ, trung kỳ, Nam kỳ | Azota Chương 5:D | Cao | Báo cáo về Bắc Kỳ, Trung Kỳ và Nam Kỳ (1924). | 109, 110 |
| Azota Chương 5 câu 5; Azota Chương 5 câu 14 | Trong các luận điểm sau, luận điểm nào của Hồ Chí Minh? | **B** | Lao động tất cả các nước đoàn kết lại | Azota Chương 5:B, Azota Chương 5:D | Cao | Hồ Chí Minh phát triển khẩu hiệu của Mác thành “Lao động tất cả các nước đoàn kết lại”. Key D của câu 14 là khẩu hiệu của Lênin. | 127, 128, 129 |
| Azota Chương 5 câu 6 | Tên khối đoàn kết dân tộc do Hội nghị Trung ương Đảng lần thứ 6 (11/1939) xác định là mặt trận nào? | **D** | Mặt trận dân tộc thống nhất phản đế Đông Dương | Azota Chương 5:D | Cao | Mặt trận dân tộc thống nhất phản đế Đông Dương. | 117, 118 |
| Azota Chương 5 câu 8 | Chọn cụm từ điền vào chỗ trống để hoàn thành câu thơ của Hồ Chí Minh “Rằng đây bốn bể một nhà....... đều là anh em”. | **A** | Vàng đen trắng đỏ | Azota Chương 5:A | Cao | “Rằng đây bốn bể một nhà, vàng đen trắng đỏ đều là anh em”. | 127, 128, 129 |
| Azota Chương 5 câu 15 | Chọn phương án đúng nhất: Luận điểm đoàn kết, đoàn kết, “thành công, thành công, đại thành công” của Hồ Chí Minh được trích từ tác phẩm nào? | **D** | Bài nói chuyện tại Đại hội Đại biểu Mặt trận Tổ quốc Việt Nam lần thứ II | Azota Chương 5:D | Cao | Bài nói tại Đại hội đại biểu Mặt trận Tổ quốc Việt Nam lần thứ II (1961). | 110 |
| Azota Chương 5 câu 20 | Theo Hồ Chí Minh, đoàn kết quốc tế có vai trò như thế nào đối với thắng lợi của cách mạng? | **C** | Là vấn đề có ý nghĩa chiến lược quyết định sự thắng lợi | Azota Chương 5:C | Trung bình | PDF trang 124: đoàn kết quốc tế “tạo thành sức mạnh tổng hợp đảm bảo cho thắng lợi của cách mạng”. Nhãn “có ý nghĩa chiến lược, quyết định thành công” ở trang 109 là của đại đoàn kết toàn dân tộc. Phương án C vẫn sát nhất. | 109, 110, 124, 125, 126, 127 |
| Azota Chương 5 câu 28 | Luận điểm: “Lao động tất cả các nước đoàn kết lại” là của ai? | **C** | Hồ Chí Minh | Azota Chương 5:A | Cao | “Lao động tất cả các nước đoàn kết lại” là cách diễn đạt của Hồ Chí Minh; của Mác là “Vô sản tất cả các nước đoàn kết lại”. Key A của đề sai. | 127, 128, 129 |
| Azota Chương 5 câu 37 | Mặt trận Việt Nam độc lập đồng minh độc lập đồng minh (Việt Minh) được thành lập vào thời gian nào? | **D** | 19/5/1941 | Azota Chương 5:D | Cao | Việt Minh thành lập ngày 19/5/1941. Mốc 1/5/1941 in trong bài giảng là sai. | 36, 37, 118 |

#### Azota Chương 6 (16 câu)

[Mở đề gốc](TTHCM-Chuong-6-co-dap-an.txt)

| Số câu gốc | Câu hỏi | Đáp án | Nội dung đáp án | Key đề | Độ tin cậy | Căn cứ | Trang PDF |
|---|---|---|---|---|---|---|---|
| Azota Chương 6 câu 1 | “Không sợ thiếu, chỉ sợ không công bằng; Không sợ nghèo, chỉ sợ lòng dân không yên”. Câu nói trên của Hồ Chí Minh được ra đời năm nào? | **A** | Năm 1966 | Azota Chương 6:A | Thấp | Đã rà toàn văn PDF: không có câu “không sợ thiếu, chỉ sợ không công bằng” và không có mốc 1966 hay 1967. Giữ theo key đề là 1966; một số tài liệu ghi 1967. | 59, 68 |
| Azota Chương 6 câu 2 | Theo Hồ Chí Minh để xây dựng nền tảng đạo đức mới cần phải dựa trên những nguyên tắc? | **B** | Lập trường giai cấp công nhân | Azota Chương 6:B | Thấp | PDF trang 155–158 nêu đúng ba nguyên tắc xây dựng đạo đức mới: nói đi đôi với làm – nêu gương, xây đi đôi với chống, tu dưỡng suốt đời. Không có nguyên tắc nào là “lập trường”; cụm “lập trường giai cấp công nhân” ở trang 120 thuộc nguyên tắc của Mặt trận. Giữ theo key đề là B nhưng câu hỏi lệch giáo trình. | 155, 156, 157, 158 |
| Azota Chương 6 câu 3 | Hãy cho biết câu nói dưới đây là của ai? “Việc học không bao giờ cùng, còn sống còn phải học”. | **B** | Hồ Chí Minh | Azota Chương 6:B | Cao | Lời của Hồ Chí Minh. | 146, 165 |
| Azota Chương 6 câu 5 | Theo tư tưởng Hồ Chí Minh, muốn thức tỉnh một dân tộc, trước hết phải thức tỉnh bộ phận dân cư nào? | **A** | Thanh niên | Azota Chương 6:A | Cao | Thanh niên. | 90, 91, 170 |
| Azota Chương 6 câu 9 | Tác phẩm “Đạo đức cách mạng” của Hồ Chí Minh được in lần đầu tiên trên tạp chí nào? | **C** | Tạp chí Học tập | Azota Chương 6:C | Cao | Tạp chí Học tập, tháng 12/1958. | 158 |
| Azota Chương 6 câu 23 | Tác phẩm “Đời sống mới” do Chủ tịch Hồ Chí Minh viết vào thời gian nào? | **D** | Tháng 3/1947 | Azota Chương 6:D | Cao | “Đời sống mới” viết tháng 3/1947, bút danh Tân Sinh. | 148, 149, 150, 151, 152, 153 |
| Azota Chương 6 câu 26 | Theo Hồ Chí Minh, đời sống mới gồm nhưng lĩnh vực nào? | **D** | Đạo đức mới, lối sống mới, nếp sống mới | Azota Chương 6:D | Cao | Đạo đức mới, lối sống mới, nếp sống mới. | 148, 149, 150, 151, 152, 153 |
| Azota Chương 6 câu 27 | Khi viết tác phẩm “Nâng cao đạo đức cách mạng, quét sạch chủ nghĩa cá nhân”, Hồ Chí Minh lấy bút danh là gì? | **B** | Trần Lực | Azota Chương 6:B | Cao | Bút danh T.L. (Trần Lực). | 91, 157 |
| Azota Chương 6 câu 28; Azota Chương 6 câu 38 | Vấn đề xây dựng đời sống mới được Hồ Chí Minh đặt ra từ khi nào ? | **C** | Sau Cách mạng Tháng Tám năm 1945 | Azota Chương 6:C, Azota Chương 6:C | Cao | Sau Cách mạng Tháng Tám năm 1945. | 148, 149, 150, 151, 152, 153 |
| Azota Chương 6 câu 35 | Hãy cho biết ý nghĩa của việc thực hiện phương châm của Hồ Chí Minh về giáo dục: Học đi đôi với hành, lý luận liên hệ với thực tế; học tập kết hợp với lao động; kết hợp gia đình – nhà trường – xã hội. | **A** | Để có chất lượng và hiệu quả cao trong học tập | Azota Chương 6:A | Trung bình | Đã rà toàn văn PDF: không có phương châm “học đi đôi với hành”. Giữ theo key đề. | 13, 14, 165 |
| Azota Chương 6 câu 39 | Nguyên tắc cơ bản để xây dựng nền đạo đức mới theo tư tưởng Hồ Chí Minh là gì? | **B** | A, B và C | Azota Chương 6:B | Cao | PDF trang 155–158 xác nhận ba nguyên tắc: “Nói đi đôi với làm, nêu gương về đạo đức”, “Xây đi đôi với chống”, “Tu dưỡng đạo đức suốt đời” — tức các phương án A, C và D. Vậy phải tô phương án gộp, nằm ở chữ B (dù chữ in là “A, B và C”). | 155, 156, 157, 158 |
| Azota Chương 6 câu 54 | “Đảng là trí tuệ, lương tâm, danh dự cả dân tộc và thời đại”. Hãy cho biết luận điểm trên là của ai? | **B** | Hồ Chí Minh | Azota Chương 6:B | Cao | Bài giảng trang 82 và 84: “Đảng văn minh là một đảng tiêu biểu cho lương tâm, trí tuệ và danh dự của dân tộc”, dẫn Hồ Chí Minh Toàn tập t.7 tr.5. Đáp án Hồ Chí Minh là đúng. | 81, 82, 83, 84 |
| Azota Chương 6 câu 64 | Vấn đề đạo đức được Hồ Chí Minh xem xét như thế nào? | **A** | A, B và C | Azota Chương 6:A | Cao | PDF trang 153: “Chính được thể hiện trong ba mối quan hệ cơ bản: đối với mình… đối với người… đối với công việc”, đúng phương án D. Vậy phải tô phương án gộp, nằm ở chữ A. | — |
| Azota Chương 6 câu 65 | Theo tư tưởng Hồ Chí Minh đạo đức có vai trò như thế nào trong đời sống xã hội? | **C** | A, B và C | Azota Chương 6:C | Cao | PDF trang 150: “Đức là đạo đức cách mạng. Đó là cái gốc” và “đạo đức là thước đo lòng cao thượng của mỗi con người” — đúng phương án B và D. Vậy phải tô phương án gộp, nằm ở chữ C. | 149, 150, 151 |
| Azota Chương 6 câu 67 | “Phê bình mình cũng như phê bình người phải ráo riết, triệt để, thật thà, không nể nang, không thêm bớt, phải vạch rõ ưu điểm và khuyết điểm. Đồng thời chớ dùng những lời mỉa mai, chua cay, đâm chọc. Phê bình việc làm, chứ không phê bình người”. Câu nói trên của Hồ Chí Minh chỉ cho chúng ta biết điều gì? | **A** | A, B và C | Azota Chương 6:A | Thấp | Đã rà PDF trang 154 và toàn văn: bài giảng không chép lời trích này. Nội dung lời trích mô tả cách thức tự phê bình và phê bình, tức phương án D; key đề lại chấm phương án gộp ở chữ A. Giữ theo key đề nhưng độ tin cậy thấp. | — |
| Azota Chương 6 câu 70 | “Người mà không liêm, không bằng súc vật”. Câu nói trên là của ai? | **B** | Khổng Tử | Azota Chương 6:B | Cao | Hồ Chí Minh dẫn lời Khổng Tử. | 24, 152, 153 |

#### GradePTIT (22 câu)

[Mở đề gốc](TTHCM-GradePTIT.txt)

| Số câu gốc | Câu hỏi | Đáp án | Nội dung đáp án | Key đề | Độ tin cậy | Căn cứ | Trang PDF |
|---|---|---|---|---|---|---|---|
| GradePTIT câu 11 | Nguyễn Ái Quốc trở về Tổ quốc sau 30 năm hoạt động ở nước ngoài vào ngày tháng năm nào? | **D** | 28-01-1941 | GradePTIT:D | Cao | Về đến Pắc Bó ngày 28/1/1941. | 35, 36, 37 |
| GradePTIT câu 23 | Thời kỳ nào Hồ Chí Minh hình thành những tư tưởng cơ bản về cách mạng Việt Nam? | **C** | Thời kỳ từ 1921 - 1930 | GradePTIT:C | Cao | Thời kỳ 1921–1930. | 32, 33, 34 |
| GradePTIT câu 28 | Hồ Chí Minh không chịu ảnh hưởng của tư tưởng nào? | **D** | Hồi giáo | GradePTIT:D | Cao | Hồi giáo. | 24, 25, 26, 27 |
| GradePTIT câu 44 | Hình thái bạo lực cách mạng ở Việt Nam được Hồ Chí Minh khẳng định là: | **C** | Khởi nghĩa vũ trang toàn dân | GradePTIT:C | Cao | Khởi nghĩa vũ trang toàn dân. | 53, 54 |
| GradePTIT câu 60 | Độc lập về mặt kinh tế, theo Hồ Chí Minh được thể hiện? | **D** | Nhân dân được hưởng tự do, ấm no, hạnh phúc | GradePTIT:D | Thấp | Đã rà PDF trang 45–46: bài giảng nói độc lập thật sự là “quyền tự quyết trên tất cả các lĩnh vực: từ kinh tế, chính trị, quân sự, ngoại giao” (gần phương án A) và độc lập gắn với cơm no, áo ấm, hạnh phúc (phương án D). Không có mệnh đề “độc lập về mặt kinh tế”. Giữ theo key đề là D. | 44, 45, 46 |
| GradePTIT câu 63 | Hồ Chí Minh viết Tuyên ngôn độc lập của nước Việt Nam dân chủ cộng hòa ở đâu? | **A** | Hà Nội | GradePTIT:A | Cao | Viết tại Hà Nội, nhà 48 Hàng Ngang. | 37, 44, 97 |
| GradePTIT câu 65 | Lựa chọn phương án đúng điền vào dấu "...": "Cả đời tôi chỉ có một mục đích, đó là phấn đấu cho quyền lợi của... Những lúc tôi ẩn nấp nơi núi non, vào ra chốn tù tội, xông pha sự hiểm nghèo cũng nhằm mục đích ấy" | **D** | Tổ quốc và hạnh phúc của quốc dân | GradePTIT:D | Cao | “Quyền lợi của Tổ quốc và hạnh phúc của quốc dân”. | 43, 44, 45, 154 |
| GradePTIT câu 69 | "tự do cho đồng bào tôi, độc lập cho Tổ quốc tôi, đó là tất cả những gì tôi muốn, đó là tất cả những gì tôi hiểu". Quan điểm trên là của ai? | **B** | Hồ Chí Minh | GradePTIT:B | Cao | Lời của Hồ Chí Minh. | 43, 44, 45, 154 |
| GradePTIT câu 94 | Ở việt Nam, ai là người đầu tiên đề cập đến chế độ khoán trong sản xuất? | **B** | Hồ Chí Minh | GradePTIT:B | Thấp | Đã rà toàn văn PDF: không có chữ “khoán”. Giữ theo key đề là Hồ Chí Minh; lưu ý khoán hộ ở Vĩnh Phúc gắn với Kim Ngọc (1966). | 63, 67, 68 |
| GradePTIT câu 102 | Lựa chọn phương án đúng điền vào chỗ trống: "Trình độ văn hóa của nhân dân nâng cao sẽ giúp cho chúng ta ... cần thiết để xây dựng nước ta thành một nước hòa bình, thống nhất, độc lập, dân chủ và giàu mạnh." | **B** | đẩy mạnh công cuộc khôi phục kinh tế, phát triển dân chủ | GradePTIT:B | Cao | PDF trang 61: “Trình độ văn hóa của nhân dân được nâng cao sẽ góp phần phát triển dân chủ, góp phần xây dựng nước ta thành một nước hòa bình, thống nhất độc lập, dân chủ và giàu mạnh”, khớp phương án B. | 61 |
| GradePTIT câu 103 | Hồ Chí Minh chỉ ra mâu thuẫn cơ bản của thời kỳ quá độ đi lên xây dựng CNXH là gì? | **A** | Mâu thuẫn giữa nhu cầu phát triển cao của đất nước theo xu hướng tiến bộ và thực trạng kinh tế - xã hội quá tháp kém của nước ta | GradePTIT:A | Cao | Mâu thuẫn giữa nhu cầu phát triển cao và thực trạng kinh tế – xã hội thấp kém. | 65, 66, 67, 68 |
| GradePTIT câu 108 | Nguyên tắc nào được xem là nguyên tắc lãnh đạo của Đảng? | **C** | Tập thể lãnh đạo, cá nhân phụ trách | GradePTIT:C | Cao | “Tập thể lãnh đạo, cá nhân phụ trách” là nguyên tắc lãnh đạo. | 83–89 |
| GradePTIT câu 110 | Trong xây dựng Đảng về chính trị, nội dung nào là quan trọng nhất? | **B** | Xây dựng đường lối chính trị | GradePTIT:A | Cao | Xây dựng đường lối chính trị là vấn đề cực kỳ quan trọng. Key A của đề sai. | 83, 84, 85, 86, 105, 106 |
| GradePTIT câu 116 | Đảng Cộng sản Việt Nam phải được xây dựng và hoạt động theo mấy nguyên tắc? | **A** | Năm nguyên tắc | GradePTIT:A | Cao | Năm nguyên tắc, khớp với câu tthcm-c4-088. | 83–89 |
| GradePTIT câu 129 | Theo Hồ Chí Minh, "công tác cán bộ là công tác ... của Đảng"? | **D** | Gốc | GradePTIT:D | Cao | “Công tác cán bộ là công tác gốc của Đảng”. | 91, 92, 107 |
| GradePTIT câu 163 | Hồ Chí Minh đã nêu lên yêu cầu đầu tiên trong việc xây dựng đội ngũ cán bộ, công chức trong Nhà nước ta là gì? | **B** | Tuyệt đối trung thành với cách mạng | GradePTIT:B | Cao | Tuyệt đối trung thành với cách mạng. | 89, 90, 91, 92, 106, 107 |
| GradePTIT câu 167 | Lựa chọn phương án đúng điền vào dấu "...": "Dân ta nên nhớ chữ đồng/Đồng tình, đồng..., đồng lòng, đồng minh" | **A** | sức | GradePTIT:A | Cao | “Đồng tình, đồng sức, đồng lòng, đồng minh”. | 109–121 |
| GradePTIT câu 205 | Theo Hồ Chí Minh, học để làm gì? | **B** | Làm việc, làm người, làm cán bộ | GradePTIT:B | Cao | Học để làm việc, làm người, làm cán bộ. | 146, 164, 165 |
| GradePTIT câu 226 | Lựa chọn phương án đúng điền vào dấu "...": Tục ngữ có câu: "Có thực mới vực được ..." | **B** | đạo | GradePTIT:B | Cao | “Có thực mới vực được đạo”. | 143, 145 |
| GradePTIT câu 241 | Hồ Chí Minh ví cần, kiệm, liêm, chính với gì? | **D** | Cả A và B | GradePTIT:D | Cao | Ví với bốn mùa của trời và bốn phương của đất. | 152, 153 |
| GradePTIT câu 254 | Lựa chọn phương án đúng điền vào dấu "...": "Người siêng năng thì mau tiến bộ. Cả nhà siêng năng thì chắc ấm no. Cả làng siêng năng thì làng phồn thịnh. Cả nước siêng năng thì nước ..." | **B** | Mạnh giàu | GradePTIT:B | Cao | “Cả nước siêng năng thì nước mạnh giàu”. | 152, 153 |
| GradePTIT câu 255 | Hồ Chí Minh ví mối quan hệ giữa cần và kiệm giống như: | **C** | Tay phải/ tay trái của hạnh phúc | GradePTIT:C | Thấp | Đã rà PDF trang 151–153: bài giảng chỉ có “Chữ Liêm phải đi đôi với chữ Kiệm. Cũng như chữ Kiệm phải đi với chữ Cần”, không có phép ví nào. Nguyên văn Hồ Chí Minh là “Cần với Kiệm phải đi đôi với nhau như hai chân của con người”, không khớp phương án nào; giữ theo key đề là C. | 152, 153 |

Số trang tính theo trình đọc PDF, gồm cả trang bìa. Dùng `python tools/pdftext.py "<đường dẫn PDF>" 67-69` để đọc lại một trang bất kỳ.

Hai tệp [báo cáo đợt đầu](TTHCM-Doi-chieu-dap-an-PTIT-2021.txt) và [báo cáo 293 câu còn lại](TTHCM-Doi-chieu-293-cau-con-lai.txt) là của lần đối chiếu trước, chỉ dựa trên bản PDF. Các kết luận “chưa đủ căn cứ” trong hai tệp đó đã được bảng trên thay thế; phần lập luận cho 519 câu đã khớp PDF vẫn còn giá trị.
