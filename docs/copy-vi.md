# Lanaut — nội dung tiếng Việt (bản dịch nháp v1)

- **Language / Ngôn ngữ:** Vietnamese / Tiếng Việt (vi)
- **Date / Ngày:** 2026-10-20
- **Status / Trạng thái:** machine-assisted draft — needs native-speaker review (bản nháp có máy hỗ trợ, cần người bản ngữ rà soát). Chưa có người bản ngữ nào rà soát bản này.
- **Biến thể:** tiếng Việt chuẩn, viết đầy đủ dấu, chọn từ mà người đọc ở cả miền Bắc và miền Nam đều hiểu. Những chỗ có khác biệt vùng miền được ghi trong bảng thuật ngữ ở cuối file. Dấu thanh đặt theo kiểu mới (ví dụ “xóa”, “hòa”, “thỏa”), văn bản lưu ở dạng Unicode NFC (ký tự dựng sẵn).
- **Phông chữ:** tiếng Việt có dấu chồng nhiều tầng (ví dụ ấ, ể, ỗ, ặ, Ở). Phông tiêu đề đậm và phông thân bài phải có bộ ký tự tiếng Việt, và chiều cao dòng phải đủ để dấu không bị cắt. Xem mục 7 trong phần câu hỏi cần phối hợp ở cuối file.

> **Ghi chú của người dịch (không phải nội dung trang):** File này là bản dịch tiếng Việt của `docs/copy-en.md`. Số thứ tự các mục khớp hoàn toàn với bản tiếng Anh. Các biến giữ chỗ (`{amount}`, `{item}`, `{left}`, `{Lender}`, `{Name}`, `{n}`, `{email}`, `{listing / user}`) và các chỗ giữ trong ngoặc vuông (`[contact email]`, `[Link to privacy policy]`) được giữ nguyên, đường dẫn (`/terms`, `/privacy`, `/lending/new`) cũng không đổi. Thuật ngữ còn chờ xác nhận, xem bảng “Thuật ngữ chờ xác nhận” ở cuối file. Mục 8 và 15 là bản nháp pháp lý: chỉ dịch trung thành, giữ nguyên các dấu DRAFT, TO CONFIRM và NEEDS LAWYER CONFIRMATION của bản gốc.
>
> Bản tiếng Anh đối chiếu: copy-en.md (phiên bản 2026-11-01). Khi bản tiếng Anh thay đổi, cần cập nhật file này.

Giọng văn: kiểu game, thân thiện, thẳng thắn. Không phóng đại, không hứa những gì trang không làm được (ở v1, trang không xử lý bất kỳ khoản thanh toán hay tranh chấp nào). Trong toàn bộ giao diện, gọi người dùng là “bạn”; riêng hai trang pháp lý (mục 8 /terms và mục 15 chính sách quyền riêng tư) gọi người dùng là “Quý vị”. Trang luôn tự xưng là “chúng tôi”.

## 1. Tên trang và khẩu hiệu (ĐÃ QUYẾT ĐỊNH)

**Tên trang:** Lanaut (không dịch)
**Dòng nhỏ dưới tên:** alpha (không dịch)
**Khẩu hiệu:** Mượn đồ. Trả đồ. Chơi lại.

(Đổi tên ngày 2026-12-25 (owner): Lanaut, một từ, chữ L viết hoa, không có å; không bao giờ dịch. Logo ghi “Låna ut”. Tên miền và địa chỉ gửi thư vẫn là project-arcade.ricebarrel.com.)

**Thông báo alpha (chân trang hoặc banner nhỏ):** Lanaut đang ở giai đoạn alpha. Đây là phiên bản thử nghiệm sớm, nên tính năng và dữ liệu có thể thay đổi hoặc bị đặt lại.
**Bản ngắn (chú thích của huy hiệu):** Phiên bản thử nghiệm sớm. Mọi thứ có thể thay đổi.
**Bản dài (trang giới thiệu hoặc lần ghé đầu tiên):** Bạn đến sớm đấy. Lanaut là một dự án cộng đồng đang ở giai đoạn alpha, nên sẽ còn chỗ chưa mượt, tính năng thay đổi và thỉnh thoảng bị đặt lại. Thấy chỗ nào bị lỗi hoặc khó hiểu, hãy cho chúng tôi biết qua Gửi góp ý (xem mục 19).

Mô tả meta ngắn (khoảng 150 ký tự): Thư viện cộng đồng phi lợi nhuận để mượn đồ dùng. Khám phá, xếp hàng, mượn từ người ở gần rồi chuyền tay tiếp. Không quảng cáo, trang không thu phí.

## 2. Phần mở đầu trang chủ

**Tiêu đề:** Mượn về. Dùng ngay. Chuyền tiếp.

**Tiêu đề phụ:** Thư viện cộng đồng để mượn đồ dùng. Xem những người quanh bạn sẵn lòng cho mượn gì, thêm vào hàng chờ của bạn, và đến lấy khi tới lượt.

**Nút:** Đăng đồ của bạn  (nút duy nhất, kiểu nền đặc màu chính. “Browse the catalogue” đã bị bỏ khỏi phần mở đầu ngày 2026-11-01, khi Khám phá được gộp vào trang chủ.)

**Chú thích dưới phần mở đầu:** Phi lợi nhuận. Không quảng cáo. Không phí nền tảng.

## 3. Cách hoạt động

**Tiêu đề mục:** Cách hoạt động

1. **Khám phá** — Tìm món bạn cần trong kho đồ: dụng cụ, máy ảnh, đồ cắm trại, trò chơi, nhạc cụ và nhiều thứ khác. Lọc theo loại đồ và khu vực.
2. **Xếp hàng** — Thêm món bạn muốn vào hàng chờ. Nếu món đó đang có người mượn, bạn vẫn giữ được chỗ của mình trong hàng. Khi món đó có sẵn, bạn là người tiếp theo.
3. **Mượn** — Người cho mượn duyệt yêu cầu của bạn, rồi hai bên thống nhất thời gian và địa điểm giao nhận. Nhận đồ, dùng đồ, tận hưởng.
4. **Trả** — Trả lại đồ trong tình trạng như lúc bạn nhận. Người cho mượn đánh dấu là đã trả, và người tiếp theo trong hàng được lên lượt.

**Câu kết:** Có món gì đang nằm bám bụi? [Đăng nó lên](/lending/new) để người khác được dùng tới.

## 4. Giới thiệu trang /lending/new (biểu mẫu đăng đồ; địa chỉ cũ /list chuyển hướng về đây)

**Tiêu đề:** Đăng đồ của bạn

**Giới thiệu:** Bạn có món đồ sẵn lòng cho mượn? Thêm vào đây. Chỉ mất vài phút: một tiêu đề, vài tấm ảnh, tình trạng món đồ và khu vực của bạn.

**Chữ hướng dẫn cho các ô**
- **Miễn phí hay có phí:** Mặc định, cho mượn là miễn phí. Nếu muốn thu một khoản phí nhỏ, bạn có thể đặt phí. Mọi khoản phí đều do bạn và người mượn thỏa thuận và trả trực tiếp cho nhau, không qua trang này.
- **Giá đền bù:** Số tiền người mượn phải trả nếu món đồ bị trả về trong tình trạng hư hỏng hoặc bị mất. Hãy đặt mức hợp lý, ví dụ chi phí sửa chữa hoặc chi phí thay món mới. Người mượn thấy giá này trước khi gửi yêu cầu.
- **Khu vực nhận đồ:** Chọn một thành phố hoặc khu vực chung. Đừng ghi địa chỉ chính xác của bạn trong tin đăng.

**Câu trấn an:** Bạn duyệt mọi yêu cầu. Bạn có thể từ chối, và có thể gỡ tin đăng bất cứ lúc nào.

**Nút:** Đăng tin

## 5. Tuyên bố phi lợi nhuận

**Tiêu đề:** Không vì lợi nhuận. Chỉ để cho mượn.

Trang này được vận hành như một dự án cộng đồng phi lợi nhuận. Không quảng cáo, không phí nền tảng, và không thanh toán qua trang. Chúng tôi không lấy phần trăm từ bất cứ thứ gì, và không bán dữ liệu của bạn. Người cho mượn có thể chọn thu một khoản phí nhỏ cho món đồ; khoản đó do hai người tự thỏa thuận và trả trực tiếp cho nhau, không qua trang.

Ý tưởng rất đơn giản: rất nhiều đồ hữu ích đang nằm không, và rất nhiều người chỉ cần chúng cho một dịp cuối tuần. Chúng tôi muốn kết nối hai bên lại với nhau.

*(Ghi chú cho chủ trang: trước khi ra mắt, hãy xác nhận dự án thực sự được vận hành và có nguồn tiền từ đâu, và chỉnh câu “không bán dữ liệu” cho khớp với chính sách quyền riêng tư thật.)*

## 6. Giải thích giá đền bù

**Tiêu đề:** Giá đền bù là gì?

Tin đăng nào cũng có giá đền bù. Đó là số tiền người mượn đồng ý sẽ trả cho người cho mượn nếu món đồ bị trả về hư hỏng hoặc bị mất.

- **Người cho mượn** đặt giá này khi đăng tin. Hãy đặt cho hợp lý: theo chi phí sửa chữa hoặc giá trị thay thế.
- **Người mượn** thấy giá này trước khi gửi yêu cầu, nên không có gì bất ngờ.
- **Nếu có chuyện không hay,** người cho mượn đánh dấu món đồ là hư hỏng khi nhận lại, và giá đền bù được áp dụng.
- **Việc thanh toán là chuyện giữa hai bạn.** Trang này không thu hay giữ tiền và không thể ép ai phải trả. Hãy nói chuyện với nhau, cư xử hợp lý và tự giải quyết trực tiếp.

Hao mòn thông thường không tính là hư hỏng. Nếu chưa chắc, hãy chụp ảnh lúc giao nhận và lúc trả.

**Bản ngắn (cho chú thích/bước gửi yêu cầu):** Giá đền bù: số tiền bạn sẽ phải trả cho người cho mượn nếu món này bị trả về hư hỏng hoặc bị mất. Hai bạn tự giải quyết trực tiếp với nhau.

## 6a. Câu hỏi về giá đền bù trên trang /lending/new

**Tiêu đề câu hỏi:** Nếu món này bị hư hỏng hoặc bị mất, người mượn nên trả bao nhiêu?

**Nhãn ô nhập:** Giá đền bù
**Gợi ý ô nhập:** Nhập một số tiền. Đây là số tiền người mượn đồng ý sẽ trả cho bạn nếu món đồ bị trả về hư hỏng hoặc bị mất.

**Chữ trợ giúp:** Hãy nghĩ tới chi phí sửa chữa hoặc giá trị thay thế, cái nào hợp lý hơn thì dùng. Người mượn thấy con số này trước khi gửi yêu cầu, nên một con số thực tế sẽ giúp mọi người dễ đồng ý hơn. Trang này không thu khoản tiền này. Bạn và người mượn tự giải quyết trực tiếp.

**Thông báo kiểm tra:** Vui lòng nhập giá đền bù, dù chỉ là một khoản nhỏ.

## 6b. Ô xác nhận của người mượn

Hiển thị ở bước gửi yêu cầu, cạnh giá đền bù của món đồ.

**Ô đánh dấu:** Tôi hiểu rằng nếu món này bị trả về hư hỏng hoặc bị mất, tôi sẽ phải trả cho người cho mượn giá đền bù là {amount}, và hai bên sẽ tự giải quyết trực tiếp với nhau.

**Chữ dưới ô đánh dấu:** Trang này không nhận hay giữ bất kỳ khoản thanh toán nào.

**Lỗi khi chưa đánh dấu:** Vui lòng xác nhận giá đền bù để gửi yêu cầu.

## 6c. Hỏi đáp: giá đền bù

**Ai đặt giá đền bù?**
Người cho mượn đặt, khi đăng món đồ. Bạn sẽ thấy giá này trên tin đăng trước khi gửi yêu cầu, nên lúc nào bạn cũng biết trước.

**Ai thu tiền? Trang này có nhận thanh toán không?**
Không. Trang này không bao giờ thu, giữ hay chuyển tiền. Nếu một món đồ bị đánh dấu là hư hỏng hoặc bị mất, người mượn và người cho mượn tự thanh toán giá đền bù trực tiếp với nhau. Trang này không thể ép ai phải trả, nên hãy giữ hòa khí và cư xử hợp lý.

**Làm sao đặt một mức giá hợp lý?**
Dùng chi phí sửa chữa hoặc chi phí thay mới món đồ, cái nào thực tế hơn thì dùng. Nếu là đồ cũ, hãy tham khảo giá một món đã qua sử dụng tương tự. Đặt quá cao sẽ khiến người mượn ngại; đặt quá thấp thì bạn sẽ chịu thiệt nếu có chuyện. Một ghi chú ngắn về tình trạng món đồ trong tin đăng sẽ giúp ích cho cả hai bên.

**Nếu không có gì hư hỏng thì sao?**
Thì không có gì cả. Giá đền bù chỉ phải trả khi người cho mượn đánh dấu món đồ là hư hỏng hoặc bị mất lúc nhận lại. Nếu đồ trở về bình thường, người cho mượn đánh dấu là trả lại nguyên vẹn và không ai phải trả gì. Hao mòn thông thường không tính là hư hỏng.

## 7. Chữ nhỏ trên giao diện (tùy chọn)

- Kho đồ trống: Chưa có gì ở đây. Hãy là người đầu tiên đăng đồ.
- Hàng chờ trống: Hàng chờ của bạn đang trống. Đi tìm món gì hay ho đi.
- Món đồ có sẵn: Có thể mượn ngay
- Món đồ đang được mượn: Đang có người mượn. Hãy xếp hàng.
- Đã gửi yêu cầu: Đã gửi yêu cầu. Người cho mượn sẽ phản hồi bạn.
- Trả lại nguyên vẹn: Đã về an toàn, còn nguyên vẹn. Tuyệt lắm.
- Trả về bị hư hỏng: Đã đánh dấu là hư hỏng. Giá đền bù được áp dụng; hãy trao đổi với người cho mượn để giải quyết.

## 8. /terms — điều khoản ngắn và tuyên bố miễn trừ (BẢN NHÁP)

> **DRAFT — needs review by a lawyer before launch.** (BẢN NHÁP — cần luật sư xem xét trước khi ra mắt.) Đây là nội dung sản phẩm viết bằng ngôn ngữ dễ hiểu, không phải tư vấn pháp lý. Câu chữ, khu vực tài phán, giới hạn trách nhiệm và quy định về độ tuổi phải được một luật sư có chuyên môn kiểm tra.
>
> **Ghi chú của người dịch (không phải nội dung trang):** Bản tiếng Việt của mục này là bản dịch trung thành từ bản nháp tiếng Anh, không thay đổi ý nghĩa nào và không phải tư vấn pháp lý. Bản tiếng Việt cũng cần luật sư xem xét trước khi đăng.

**Tiêu đề:** Điều khoản sử dụng

**Cập nhật lần cuối:** Ngày 20 tháng 10 năm 2026

> **TODO before launch:** (việc cần làm trước khi ra mắt) điền ngày công bố thật vào mục "Cập nhật lần cuối" ở cả điều khoản (mục 8) và chính sách quyền riêng tư (mục 15). Ngày 20 tháng 10 năm 2026 hiện tại chỉ là ngày tạm của bản nháp. Cập nhật cả tất cả các bản dịch. Từ đó trở đi, đổi ngày mỗi khi nội dung thay đổi.

**Tóm tắt:** Trang này giúp hàng xóm cho nhau mượn đồ. Chúng tôi giới thiệu Quý vị với nhau; phần còn lại là chuyện giữa Quý vị và người kia.

1. **Chúng tôi là bảng tin, không phải người cho mượn.** Trang này không phải người cho mượn, không phải người mượn, cũng không phải một bên trong bất kỳ lượt mượn nào. Chúng tôi chỉ kết nối mọi người.
2. **Chúng tôi không giữ đồ hay tiền.** Chúng tôi không bao giờ nắm giữ đồ dùng, và không thu, giữ hay chuyển bất kỳ khoản thanh toán nào dưới bất kỳ hình thức nào.
3. **Chúng tôi không bảo đảm bất cứ điều gì về đồ dùng.** Chúng tôi không kiểm tra, xác minh hay bảo đảm tình trạng, độ an toàn, chất lượng hay tính hợp pháp của bất kỳ món đồ nào, cũng như danh tính hay độ tin cậy của bất kỳ người dùng nào. Nội dung mô tả trong tin đăng do người dùng viết.
4. **Quý vị phải từ 18 tuổi trở lên** để tạo tài khoản, đăng đồ hoặc mượn đồ.
5. **Tự chịu rủi ro khi sử dụng.** Quý vị chịu trách nhiệm quyết định có cho mượn hay mượn hay không, sử dụng đồ một cách an toàn, và tuân thủ mọi quy định áp dụng cho Quý vị. Vui lòng kiểm tra đồ trước khi dùng và không cho mượn hay mượn bất cứ thứ gì không an toàn hoặc phạm pháp.
6. **Giá đền bù do Quý vị tự giải quyết với nhau.** Nếu một món đồ bị trả về hư hỏng hoặc bị mất, người mượn và người cho mượn tự giải quyết giá đền bù trực tiếp với nhau. Trang này không thu, không cưỡng chế việc trả khoản này và không giải quyết tranh chấp liên quan đến nó.
7. **Vui lòng cư xử tử tế.** Không tin đăng giả, không quấy rối, không làm bất cứ điều gì phạm pháp. Chúng tôi có thể gỡ tin đăng hoặc tài khoản vi phạm các quy tắc này.
8. **Báo cáo.** Nếu Quý vị thấy một tin đăng hoặc một người dùng có dấu hiệu lạm dụng, không an toàn hoặc giả mạo, vui lòng dùng nút Báo cáo. Chúng tôi sẽ xem xét các báo cáo, nhưng không thể hứa sẽ xử lý mọi báo cáo hay giải quyết tranh chấp giữa người dùng. Để báo lỗi hoặc gửi ý tưởng, vui lòng dùng Gửi góp ý thay cho nút Báo cáo.
9. **Thay đổi.** Chúng tôi có thể cập nhật các điều khoản này. Tiếp tục sử dụng trang nghĩa là Quý vị chấp nhận phiên bản hiện hành.
10. **Không được phép trong v1.** Để giữ an toàn, hiện tại không thể đăng các loại sau: dụng cụ chạy điện hoặc động cơ, phương tiện giao thông, đồ leo núi và thiết bị y tế. Chúng tôi có thể gỡ tin đăng thuộc các loại này hoặc các loại rủi ro cao khác.
11. **Người cho mượn chịu trách nhiệm về độ an toàn của món đồ.** Khi đăng một món đồ, Quý vị xác nhận món đó an toàn để cho mượn và được mô tả chính xác. Người mượn chịu trách nhiệm sử dụng đồ an toàn trong thời gian giữ đồ.
12. **Quyền riêng tư (một dòng, chủ trang cần xác nhận trước khi ra mắt).** Chúng tôi chỉ thu thập những gì cần để vận hành trang, và chúng tôi không bán dữ liệu của Quý vị. [Link to privacy policy]
13. **Phi lợi nhuận.** Trang này là phi lợi nhuận. Bản thân trang không thu bất kỳ khoản phí nào, không hiển thị quảng cáo và không nhận thanh toán. Người cho mượn có thể chọn thu một khoản phí nhỏ cho một món đồ; mọi khoản phí đều do người cho mượn và người mượn thỏa thuận và trả trực tiếp cho nhau, không qua trang. [NEEDS LAWYER CONFIRMATION: câu chữ về phí.]

**Liên hệ:** [contact email]

*(Việc cần làm của chủ trang/luật sư: câu chữ về giới hạn trách nhiệm và bồi hoàn (indemnity), luật áp dụng, yêu cầu độ tuổi theo từng khu vực tài phán, đường dẫn tới chính sách quyền riêng tư, hình thức pháp lý của tổ chức phi lợi nhuận, cách xử lý tranh chấp.)*

## 9. Nút và hộp thoại Báo cáo

**Chữ trên nút:** Báo cáo
**Chú thích của nút:** Tin đăng hoặc người dùng này có vấn đề? Cho chúng tôi biết nhé.

**Tiêu đề hộp thoại:** Báo cáo {listing / user} này
(Trong code là hai câu riêng: Báo cáo tin đăng này / Báo cáo người dùng này)

**Giới thiệu:** Cảm ơn bạn đã lên tiếng. Hãy cho chúng tôi biết có gì không ổn, chúng tôi sẽ xem xét.

**Lý do (chọn một):**
- Món đồ không an toàn hoặc nguy hiểm
- Món đồ phạm pháp hoặc bị cấm
- Tin đăng giả hoặc gây hiểu lầm
- Món đồ không đúng mô tả
- Quấy rối hoặc lăng mạ
- Spam
- Lý do khác

**Nhãn ô chi tiết:** Còn điều gì chúng tôi nên biết không? (không bắt buộc)
**Chữ gợi ý ô chi tiết:** Chuyện gì đã xảy ra? Hãy kể đúng sự việc.

**Nút:** Gửi báo cáo / Hủy

**Xác nhận:** Đã gửi báo cáo. Cảm ơn bạn đã giúp Lanaut luôn thân thiện.

**Hỏi lại trước khi gửi:** Gửi báo cáo này? Chúng tôi sẽ xem xét, nhưng có thể không trả lời riêng cho bạn được.

**Chữ nhỏ dưới hộp thoại:** Chúng tôi xem xét báo cáo với tư cách một dự án phi lợi nhuận nhỏ, nên có thể mất một thời gian mới phản hồi được. Trường hợp khẩn cấp, hãy liên hệ dịch vụ khẩn cấp tại địa phương, đừng liên hệ chúng tôi. Gặp lỗi hoặc có ý tưởng? Hãy dùng Gửi góp ý thay vì báo cáo.

## 10. Thời hạn phản hồi trong hàng chờ (48 giờ)

**Thông báo cho người mượn tiếp theo trong hàng chờ (khi món đồ sẵn sàng):**
Tới lượt bạn rồi! Hãy phản hồi trong vòng 48 giờ để nhận món đồ này. Nếu chúng tôi không nhận được phản hồi của bạn, món đồ sẽ chuyển cho người tiếp theo trong hàng chờ.

**Banner trong danh sách hàng chờ (cho người đang tới lượt):**
Tới lượt bạn: {item}. Hãy phản hồi trong {left} để giữ chỗ.

**Nút:** Nhận ngay / Tạm bỏ qua

**Sắp hết giờ (dưới 6 giờ):** Cơ hội cuối: chỉ còn {left} để phản hồi.

**Thông báo hết hạn:** Hết giờ. Món này đã chuyển sang người tiếp theo trong hàng chờ. Bạn có thể xếp hàng lại bất cứ lúc nào.

**Giải thích (trang hàng chờ / hỏi đáp):**
Vì sao là 48 giờ? Để đồ không nằm không trong lúc mọi người không cầm điện thoại. Khi tới lượt, bạn có 48 giờ để phản hồi. Lỡ mất thì món đồ chuyển cho người tiếp theo; bạn luôn có thể xếp hàng lại.

## 11. Ô xác nhận trách nhiệm an toàn

Hiển thị cho người mượn khi gửi yêu cầu (và cho người cho mượn khi đăng tin, với câu chữ được điều chỉnh).

**Ô của người mượn:** Tôi chịu trách nhiệm về độ an toàn của món đồ này trong thời gian tôi giữ nó. Tôi sẽ kiểm tra trước khi dùng và sử dụng đúng cách.

**Ô của người cho mượn (khi đăng tin):** Tôi đã kiểm tra rằng món đồ này an toàn để cho mượn và phần mô tả của tôi là chính xác theo hiểu biết tốt nhất của tôi.

**Lỗi khi chưa đánh dấu:** Vui lòng xác nhận để tiếp tục.

**Dòng phụ dưới ô đánh dấu:** Trang này không kiểm tra hay bảo đảm đồ dùng. Hãy kiểm tra kỹ trước khi cho mượn, và kiểm tra lại trước khi bạn dùng.

## 12. Xác nhận từ 18 tuổi trở lên

**Ô đánh dấu khi đăng ký:** Tôi từ 18 tuổi trở lên.

**Chữ hướng dẫn:** Bạn phải từ 18 tuổi trở lên để sử dụng trang này.

**Lỗi khi chưa đánh dấu:** Bạn cần từ 18 tuổi trở lên để tham gia.

**Câu gộp khi đăng ký (phương án khác):** Tôi xác nhận tôi từ 18 tuổi trở lên và đồng ý với [Điều khoản sử dụng](/terms).

## 13. Đánh dấu khi trả: Nguyên vẹn / Hư hỏng

Hiển thị cho người cho mượn khi người mượn trả lại đồ.

**Tiêu đề câu hỏi:** Món đồ trở về thế nào?

**Giới thiệu:** Kiểm tra món đồ rồi cho chúng tôi biết. Bước này sẽ kết thúc lượt mượn.

**Lựa chọn 1 — Nguyên vẹn**
- **Nhãn:** Trả lại nguyên vẹn
- **Mô tả:** Mọi thứ đều ổn. Không ai nợ ai.
- **Xác nhận:** Đã đánh dấu là trả lại nguyên vẹn. Cảm ơn bạn đã cho mượn!

**Lựa chọn 2 — Hư hỏng hoặc mất**
- **Nhãn:** Hư hỏng hoặc mất
- **Mô tả:** Món đồ bị trả về hư hỏng, hoặc không được trả lại. Giá đền bù {amount} được áp dụng.
- **Nhãn ô ghi chú (bắt buộc):** Chuyện gì đã xảy ra?
- **Quy tắc ghi chú:** Ghi chú là bắt buộc khi báo hư hỏng: ít nhất 10 ký tự.
- **Lỗi khi quá ngắn:** Vui lòng mô tả hư hỏng bằng ít nhất 10 ký tự.
- **Chữ gợi ý ô ghi chú:** ví dụ: nứt màn hình, thiếu bộ phận
- **Nhắc nhở:** Bạn và người mượn tự giải quyết khoản này trực tiếp. Trang này không thu hay giữ tiền thanh toán. Ảnh chụp lúc giao nhận và lúc trả có thể giúp ích.
- **Xác nhận:** Đã đánh dấu là hư hỏng. Giá đền bù {amount} được áp dụng; hãy trao đổi với người mượn để giải quyết.

**Ghi chú về hao mòn:** Hao mòn thông thường không tính là hư hỏng.

**Thông báo cho người mượn (nguyên vẹn):** {Lender} đã đánh dấu lượt trả của bạn là nguyên vẹn. Xong hết rồi. Tuyệt lắm.

**Thông báo cho người mượn (hư hỏng):** {Lender} đã đánh dấu lượt trả này là hư hỏng. Giá đền bù {amount} được áp dụng. Hãy liên hệ với người cho mượn để giải quyết.

**Hộp thoại xác nhận trước khi lưu “Hư hỏng”:** Đánh dấu là hư hỏng? Người mượn sẽ được báo rằng giá đền bù được áp dụng. Bạn có thể thêm ghi chú về chuyện đã xảy ra.
**Nút:** Đánh dấu là hư hỏng / Quay lại

## 14. Mô tả hình minh họa (cho SVG, không dùng emoji ở bất cứ đâu)

(Mục này là ghi chú nội bộ cho thiết kế và phát triển, không phải nội dung trang. Hình minh họa không có chữ thì không cần bản địa hóa.)

Phong cách (cập nhật ngày 2026-11-01): các hình minh họa hiện có giữ nguyên nét vẽ như mô tả dưới đây. Không dùng bất kỳ loại bóng đổ nào (không vẽ hình lệch làm bóng, không dùng bóng CSS trên khung hình minh họa). Hình minh họa luôn dùng màu của giao diện sáng, kể cả ở chế độ tối (khung hình minh họa có phạm vi .theme-light); màu chỉ lấy từ các token giao diện trong app/globals.css (currentColor hoặc màu tô bằng token). Được dùng đường viền dày trong các SVG của chính chúng ta. Không dùng màu chuyển sắc, không dùng hiệu ứng phát sáng. Không dùng emoji trong nội dung hay giao diện; dùng biểu tượng Lucide hoặc các hình minh họa SVG dưới đây. Ở chế độ tối, vùng chứa hình minh họa dùng nền của giao diện sáng, nên hình minh họa trông giống như ở chế độ sáng; phần còn lại của thẻ vẫn tối.

**Phần mở đầu trang chủ:** Một quầy cho mượn, bên trên có một chiếc lều, một hộp dụng cụ và một máy ảnh, sẵn sàng để mượn. (Cập nhật ngày 2026-12-25 cho khớp với hình vẽ trong components/illustrations/hero.tsx.)

**Bước 1, Khám phá:** Một lưới thẻ danh mục (lều, quả bóng, hộp, cốc và đàn guitar), với một chiếc kính lúp lớn phóng to một trò chơi (nút phát). (Cập nhật ngày 2026-12-25 cho khớp với components/illustrations/step-browse.tsx.)

**Bước 2, Xếp hàng:** Ba hình người, từ nhỏ đến lớn, xếp hàng hướng về một chiếc hộp có nắp. (Cập nhật ngày 2026-12-25 cho khớp với components/illustrations/step-queue.tsx.)

**Bước 3, Mượn:** Hai người đứng đối diện nhau, chuyền một chiếc hộp dán băng keo, phía trên có mũi tên cong chỉ hướng chuyền. (Cập nhật ngày 2026-12-25 cho khớp với components/illustrations/step-borrow.tsx.)

**Bước 4, Trả:** Một hộp bưu kiện được bao quanh bởi một mũi tên trả lại hình tròn lớn, kèm huy hiệu dấu tích. (Cập nhật ngày 2026-12-25 cho khớp với components/illustrations/step-return.tsx.)

**Kho đồ trống:** Một chiếc tủ trống có hai ngăn kệ, và một chiếc kính lúp hiện dấu chấm hỏi. (Cập nhật ngày 2026-12-25 cho khớp với components/illustrations/empty-search.tsx.)

**Hàng chờ trống:** Hai cột xếp hàng nối với nhau bằng một sợi dây võng xuống, không có ai xếp hàng, và một mũi tên chỉ về phía trước. (Cập nhật ngày 2026-12-25 cho khớp với components/illustrations/empty-queue.tsx.)

## 15. Chính sách quyền riêng tư (BẢN NHÁP)

> **DRAFT — needs lawyer review.** (BẢN NHÁP — cần luật sư xem xét.) Mô tả thực tế về cách trang hoạt động, viết bằng ngôn ngữ dễ hiểu, không phải tư vấn pháp lý. Các mục có đánh dấu **[TO CONFIRM]** (cần xác nhận) chưa được chủ trang xác nhận. Không đăng cho tới khi đã được xác nhận và xem xét.
>
> **Ghi chú của người dịch (không phải nội dung trang):** Bản tiếng Việt của mục này là bản dịch trung thành từ bản nháp tiếng Anh, không thay đổi ý nghĩa nào và không phải tư vấn pháp lý. Bản tiếng Việt cũng cần luật sư xem xét trước khi đăng.

**Tiêu đề:** Chính sách quyền riêng tư

**Cập nhật lần cuối:** Ngày 25 tháng 12 năm 2026

> **TODO before launch:** (việc cần làm trước khi ra mắt) điền ngày công bố thật vào mục "Cập nhật lần cuối" ở cả điều khoản (mục 8) và chính sách quyền riêng tư (mục 15). Ngày 20 tháng 10 năm 2026 hiện tại chỉ là ngày tạm của bản nháp. Cập nhật cả tất cả các bản dịch. Từ đó trở đi, đổi ngày mỗi khi nội dung thay đổi.

**Tóm tắt:** Chúng tôi thu thập những gì cần để vận hành thư viện cho mượn đồ, lưu trữ tại nhà cung cấp cơ sở dữ liệu của chúng tôi, và không dùng chúng cho quảng cáo.

### Chúng tôi thu thập gì
- **Thông tin tài khoản:** địa chỉ email của Quý vị (được xác minh khi đăng ký) và thông tin đăng nhập.
- **Hồ sơ:** tên hiển thị, thành phố hoặc khu vực, và mọi thông tin hồ sơ khác mà Quý vị chọn thêm vào.
- **Tin đăng:** tiêu đề, mô tả, loại đồ, tình trạng, nơi gặp mặt mà Quý vị xác nhận trên bản đồ (tọa độ chính xác của nơi đó) và nội dung địa chỉ của nơi đó, việc Quý vị có chọn khu vực rộng hơn hay không, khu vực ước chừng và tên khu vực được xác định từ các thông tin đó, các mức giá Quý vị đặt (phí và giá đền bù) và ảnh Quý vị tải lên. Xem mục “Vị trí và bản đồ” bên dưới. [NEEDS REVIEW: dựa trên bảng item_locations và các cột approx_lat, approx_lng, approx_step và city của bảng items trong supabase/23-item-locations.sql (đã áp dụng).]
- **Lịch sử mượn đồ:** yêu cầu, lượt xếp hàng, lượt duyệt, đánh dấu giao nhận và trả đồ (nguyên vẹn hoặc hư hỏng), và các ghi chú liên quan. Bên nào cũng có thể đánh dấu việc giao nhận, người mượn có thể đánh dấu món đồ là đã trả, và người cho mượn có thể trả lời rằng món đồ chưa được trả về; chúng tôi lưu ai đã đánh dấu từng bước và vào lúc nào, kể cả một lần giao nhận đã được hoàn tác. Mỗi bước cũng hiển thị dưới dạng một thẻ lượt mượn trong cuộc trò chuyện giữa Quý vị và người kia: đó là bước nào, tên món đồ, ai đã chạm và vào lúc nào. [NEEDS REVIEW: dựa trên các cột handed_off_by và borrower_returned_at của bảng loans và bảng loan_cards trong supabase/27-loan-cards.sql, đã áp dụng.]
- **Tin nhắn và đoạn chat:** các tin nhắn Quý vị gửi và nhận (nội dung, ai đã gửi và vào lúc nào) và các đoạn chat của Quý vị, mà ở đây chúng tôi gọi là cuộc trò chuyện: mỗi cặp thành viên có một cuộc trò chuyện. Với mỗi cuộc trò chuyện, chúng tôi lưu hai thành viên của cuộc trò chuyện đó, ai đã bắt đầu, bắt đầu bằng cách nào (bằng một tin nhắn, một yêu cầu hoặc bằng việc tham gia một hàng chờ) và vào lúc nào; giới hạn hằng ngày về số cuộc trò chuyện mới được tính theo cách này. Chúng tôi cũng lưu các thành viên mà Quý vị chặn, và Quý vị đã đọc đến đâu trong mỗi cuộc trò chuyện, chỉ để đếm số tin nhắn chưa đọc của Quý vị. [NEEDS REVIEW: dựa trên các bảng conversations, conversation_reads và blocks cùng các cột mới của bảng messages trong supabase/26-conversations.sql, đã áp dụng.]
- **Báo cáo:** báo cáo Quý vị gửi, và báo cáo về Quý vị hoặc tin đăng của Quý vị. Một báo cáo có thể gắn với một tin nhắn. Khi đó, một bản sao nội dung của tin nhắn đó được giữ lại cùng với báo cáo, kể cả khi người gửi tin nhắn đó sau này xóa tài khoản. [NEEDS REVIEW: dựa trên các cột reported_message_id và message_snapshot của bảng reports trong supabase/26-conversations.sql, đã áp dụng; quyết định của chủ trang O4, ngày 2026-11-04.]
- **Góp ý:** nếu Quý vị dùng Gửi góp ý, chúng tôi lưu nội dung Quý vị viết, loại góp ý Quý vị chọn (lỗi, ý tưởng hoặc khác), trang Quý vị đang xem, và một ghi chú ngắn về trình duyệt của Quý vị. Nếu Quý vị đã đăng nhập, góp ý được liên kết với tài khoản của Quý vị. Nếu Quý vị thêm thông tin liên hệ để chúng tôi trả lời, chúng tôi cũng lưu thông tin đó. [TO CONFIRM: các trường dữ liệu chính xác, dựa trên supabase/08-feedback.sql, tệp này chưa tồn tại khi nội dung này được viết.]
- **Dữ liệu kỹ thuật cơ bản:** khi Quý vị truy cập trang, các nhà cung cấp dịch vụ lưu trữ web và dịch vụ phân tích truy cập của chúng tôi xử lý thông tin kỹ thuật cơ bản, chẳng hạn như các trang Quý vị xem, vị trí gần đúng của Quý vị (quốc gia hoặc vùng), và loại trình duyệt và loại thiết bị của Quý vị. Xem mục “Phân tích truy cập và cookie” bên dưới. [TO CONFIRM: cách Vercel và Supabase xử lý nhật ký máy chủ và địa chỉ IP. NEEDS REVIEW.]

### Dữ liệu được lưu ở đâu
Tài khoản, hồ sơ, tin đăng, lịch sử mượn đồ, tin nhắn, cuộc trò chuyện và ảnh của Quý vị được lưu trữ tại Supabase (cơ sở dữ liệu, xác thực và lưu trữ tệp). Dữ liệu được lưu tại Canada (khu vực Supabase ca-central-1). Trang web được lưu trữ (hosting) trên Vercel. Trước khi một tấm ảnh được tải lên, trình duyệt của Quý vị lưu lại ảnh đó thành một tệp ảnh mới, qua đó loại bỏ những dữ liệu ẩn mà một tấm ảnh có thể chứa, chẳng hạn như vị trí GPS và thông tin về máy ảnh. Ảnh được lưu trữ cho đến khi Quý vị gỡ ảnh khỏi tin đăng, xóa tin đăng, hoặc xóa tài khoản của Quý vị. [NEEDS REVIEW: dựa trên components/listing/photos.ts (ảnh được vẽ lại lên một canvas và lưu thành một tệp JPEG mới) và phần dọn dẹp ảnh trong components/listing/actions.ts, components/loans/actions.ts và components/settings/actions.ts.] [TO CONFIRM: thử với một ảnh chụp thật bằng điện thoại có vị trí GPS.]

### Người dùng khác thấy được gì
Hồ sơ công khai của Quý vị hiển thị với bất kỳ ai, dù họ có đăng nhập hay không. Hồ sơ này cho thấy tên hiển thị, thành phố hoặc khu vực (nếu Quý vị có thêm vào), phần giới thiệu, tháng và năm Quý vị tham gia, và các tin đăng của Quý vị cùng ảnh của chúng. Hồ sơ cũng cho thấy các con số đơn giản: số món đồ Quý vị đã đăng, đã cho mượn và đã mượn, số lượt trả lại nguyên vẹn, và số lượt hư hỏng hoặc mất (khi Quý vị là người cho mượn và khi Quý vị là người mượn). Hồ sơ không liệt kê Quý vị đã cho ai mượn hay đã mượn của ai. [NEEDS REVIEW: đã đối chiếu với components/profile-stats.tsx và trang hồ sơ vào ngày 2026-10-20; cần kiểm tra lại nếu trang hồ sơ thay đổi.]

**Bản ghi hồ sơ của Quý vị là công khai (BẢN NHÁP, cần xem xét).** Bản ghi dữ liệu đứng sau hồ sơ của Quý vị có thể được bất kỳ ai đọc, kể cả những người chưa đăng nhập. Bản ghi này chứa tên hiển thị, thành phố hoặc khu vực, phần giới thiệu, liên kết tới ảnh đại diện của Quý vị (nếu có), ngày Quý vị tham gia, và việc Quý vị có xác nhận mình từ 18 tuổi trở lên hay không cùng thời điểm Quý vị xác nhận. Vui lòng không ghi vào phần giới thiệu hay mục thành phố bất cứ điều gì mà Quý vị không muốn công khai. [NEEDS REVIEW: dựa trên bảng profiles và chính sách profiles_select (using true) trong supabase/02-rls.sql, cùng quyền SELECT trên bảng profiles được cấp cho anon trong supabase/09-table-grants.sql. Việc thông tin xác nhận độ tuổi và liên kết ảnh đại diện có nên tiếp tục nằm trong bản ghi công khai hay không là quyết định của chủ trang; không có gì được thay đổi trong cơ sở dữ liệu.]

**Các con số mà bất kỳ ai cũng có thể tra cứu (BẢN NHÁP, cần xem xét).** Với bất kỳ thành viên nào, bất kỳ ai cũng có thể tra cứu các con số sau: số món đồ thành viên đó đã đăng mà không bị ẩn; số lượt mượn họ đã hoàn tất với tư cách người cho mượn; số món đồ họ cho mượn bị trả về hư hỏng hoặc bị mất; và, với tư cách người mượn, số món đồ họ đã trả lại nguyên vẹn và số món đồ họ đã trả về hư hỏng hoặc bị mất. [NEEDS REVIEW: dựa trên hàm profile_stats trong supabase/06-queue-fixes.sql, hàm này có thể được anon và authenticated thực thi (supabase/09-table-grants.sql); 6号 đã xác nhận hàm này được công khai có chủ ý, bao gồm cả con số về đồ đã mượn bị trả về hư hỏng.]

**Hàng chờ (BẢN NHÁP, cần xem xét).** Chủ của một món đồ có thể thấy ai đang chờ trong hàng chờ của món đồ đó, và ghi chú kèm theo mỗi lượt xếp hàng, nếu có. Các thành viên khác không thể thấy lượt xếp hàng của nhau. Số người đang chờ một món đồ là thông tin công khai. [NEEDS REVIEW: dựa trên chính sách queue_select trong supabase/02-rls.sql và hàm item_queue_length trong supabase/01-schema.sql, hàm này có thể được anon thực thi.] Nếu một món đồ đang có người mượn, trang của món đồ đó hiển thị cho bất kỳ ai thấy thời điểm món đồ dự kiến được trả về, mà không nêu tên những người liên quan. [NEEDS REVIEW: dựa trên hàm item_return_time trong supabase/16-loan-return-date.sql, hàm này có thể được anon thực thi; hàm này chỉ trả về hạn trả và việc cả hai người đã đồng ý hay chưa, không bao giờ trả về tên, lượt mượn hay tin nhắn nào.] Ảnh Quý vị tải lên cho một tin đăng là công khai: bất kỳ ai có liên kết tới một tấm ảnh đều có thể mở ảnh đó, dù họ có đăng nhập hay không. [NEEDS REVIEW: dựa trên supabase/03-storage.sql, trong đó bucket item-photos ở chế độ công khai.] Vui lòng không ghi địa chỉ chính xác vào tiêu đề hay phần mô tả của tin đăng: ô địa chỉ gặp mặt là nơi dành cho địa chỉ đó, và chỉ người mượn mà Quý vị duyệt mới thấy được. [NEEDS REVIEW: thay cho câu “Your exact address should not be put in listings.” trong đợt G.] Các thành viên đã đăng nhập có thể thấy nơi gặp mặt chính xác của từng tin đăng của Quý vị dưới dạng một ghim trên bản đồ (không phải địa chỉ bằng chữ), trừ khi một trong hai bên đã chặn bên kia; xem mục “Vị trí và bản đồ”. [NEEDS REVIEW: item_spots trong supabase/31-exact-spots.sql.] Địa chỉ email của Quý vị không bao giờ được hiển thị công khai hay hiển thị cho các thành viên khác.

**Tin nhắn và cuộc trò chuyện (BẢN NHÁP, cần xem xét).** Bất kỳ thành viên nào đã đăng nhập cũng có thể nhắn tin cho bất kỳ thành viên nào khác. Trên trang, chỉ hai thành viên của một cuộc trò chuyện mới xem được cuộc trò chuyện đó, cùng các tin nhắn và thẻ lượt mượn trong đó. Tin nhắn không được mã hóa đầu cuối: những người vận hành trang có thể đọc tin nhắn trong cơ sở dữ liệu. [NEEDS REVIEW: dựa trên bảo mật cấp hàng (row-level security) của conversations, messages và loan_cards trong supabase/26-conversations.sql và 27-loan-cards.sql, đã áp dụng.] Người kiểm duyệt đọc một tin nhắn bị báo cáo và phần cuộc trò chuyện xung quanh tin nhắn đó trên trang quản trị của Supabase; các cuộc trò chuyện khác không bị đọc, trừ khi pháp luật yêu cầu. Không có thông báo đã xem, chỉ báo đang nhập hay trạng thái trực tuyến: người kia không được báo khi Quý vị đọc tin nhắn của họ. [NEEDS REVIEW: đợt tin nhắn, các mục 1.11 và 4.12 của kế hoạch; cần kiểm tra lại khi có thêm tính năng cập nhật trực tiếp.]

**Chặn (BẢN NHÁP, cần xem xét).** Quý vị có thể chặn bất kỳ thành viên nào. Khi đó, hai bên không thể nhắn tin cho nhau, gửi yêu cầu mượn đồ của nhau hay xếp hàng chờ đồ của nhau. Các yêu cầu đang mở giữa hai bên sẽ bị đóng, và chỗ của hai bên trong hàng chờ của nhau sẽ kết thúc. Nếu Quý vị là người cho mượn trong một lượt mượn chưa được giao nhận, lượt mượn đó sẽ bị hủy và địa chỉ gặp mặt của Quý vị sẽ không còn hiển thị. Các lượt mượn mà Quý vị là người mượn, và các lượt mượn đã được giao nhận, vẫn tiếp tục diễn ra qua các thẻ của chúng cho đến khi kết thúc; với một món đồ Quý vị cho mượn đã được giao nhận, người mượn vẫn thấy địa chỉ gặp mặt của Quý vị cho đến khi lượt mượn kết thúc. Người bị Quý vị chặn vẫn có thể xem hồ sơ công khai và tin đăng của Quý vị, đọc các tin nhắn trước đây của Quý vị và báo cáo Quý vị. Chúng tôi không gửi thông báo cho họ, nhưng họ có thể nhận ra, vì tin nhắn, yêu cầu và lượt xếp hàng của họ tới Quý vị không còn thực hiện được nữa. [NEEDS REVIEW: dựa trên block_member trong supabase/26-conversations.sql (đã áp dụng) và mục 1.8 của kế hoạch tin nhắn.]

### Vị trí và bản đồ (DRAFT, needs review) (BẢN NHÁP, cần xem xét)
**Những gì chúng tôi lưu về vị trí**
- Khi đăng một món đồ, Quý vị chọn một nơi gặp mặt: chỗ Quý vị giao món đồ, chẳng hạn như một thư viện, một lối vào công viên hay cửa nhà Quý vị. Quý vị di chuyển bản đồ bên dưới một ghim cố định và xác nhận vị trí đó. Quý vị có thể tìm một địa điểm hoặc bắt đầu từ vị trí hiện tại của mình, và bản đồ cũng có thể tự mở ở khu vực hiện tại của Quý vị (xem “Vị trí thiết bị của Quý vị” bên dưới). Sau đó chúng tôi điền một địa chỉ cho vị trí đó, và Quý vị có thể sửa địa chỉ này, ví dụ “Thư viện, cửa phía bắc”. Chúng tôi lưu vị trí Quý vị xác nhận (tọa độ chính xác của vị trí đó; nếu bản đồ đang ở vị trí hiện tại của Quý vị và Quý vị xác nhận tại đó, thì đó là nơi Quý vị đang ở), nội dung địa chỉ và việc Quý vị có chọn khu vực rộng hơn hay không. Thông qua trang, chỉ Quý vị mới đọc được nội dung địa chỉ (người mượn mà Quý vị duyệt nhận được nội dung này, xem bên dưới), và các thành viên đã đăng nhập thấy chính vị trí đó (xem bên dưới). Những người vận hành trang có thể đọc cơ sở dữ liệu. [NEEDS REVIEW: dựa trên bảng item_locations (chủ sở hữu chỉ đọc được các dòng của chính mình, chỉ được ghi thông qua set_item_location) trong supabase/23-item-locations.sql (đã áp dụng), và bộ chọn vị trí trên bản đồ ở biểu mẫu đăng tin (thay đổi ngày 2026-11-02: điểm được lưu là vị trí đã xác nhận, không còn là điểm do dịch vụ địa chỉ trả về; thay đổi ngày 2026-11-03: bản đồ có thể tự mở ở vị trí hiện tại, ở mức thu nhỏ, quyết định của chủ trang D5; kể từ supabase/31-exact-spots.sql, item_spots cung cấp cho các thành viên đã đăng nhập điểm của mọi tin đăng trên bản đồ công khai, không bao giờ cung cấp nội dung địa chỉ).]
- Từ vị trí Quý vị xác nhận, chúng tôi xác định một khu vực ước chừng công khai và một tên khu vực (chẳng hạn như một khu phố và một thành phố). Bất kỳ ai cũng có thể thấy các thông tin này, kể cả khách truy cập chưa đăng nhập, và khách truy cập chưa đăng nhập chỉ thấy khu vực, không bao giờ thấy vị trí. Khu vực này nằm trên một lưới được dịch đi một khoảng bí mật, cố định cho mỗi người cho mượn, nên điểm được hiển thị có thể cách nơi gặp mặt của Quý vị tới khoảng 1,5 km, hoặc khoảng 7 km nếu Quý vị chọn khu vực rộng hơn. Khu vực rộng hơn chỉ thay đổi những gì được hiển thị cho những người thấy khu vực thay vì vị trí (xem ý tiếp theo). Nhiều tin đăng ở cùng một nơi dùng chung một khu vực. Nếu không tìm thấy tên khu phố hay tên thị trấn cho vị trí của Quý vị, khu vực rộng hơn sẽ tự động được dùng. Hồ sơ công khai của Quý vị hiển thị tên khu vực của các tin đăng của Quý vị (không gồm các tin đăng Quý vị đã gỡ xuống) cùng với tên của Quý vị. [NEEDS REVIEW: dựa trên location_offsets, item_location_cell và các cột approx_lat, approx_lng, approx_step và city của bảng items trong supabase/23-item-locations.sql (đã áp dụng), và các bước đặt tên khu vực trong components/listing/actions.ts; những gì các thành viên đã đăng nhập thấy thay vào đó: supabase/31-exact-spots.sql; hồ sơ chỉ liệt kê những tin đăng mà bất kỳ ai cũng có thể xem, mỗi thẻ có nhãn khu vực của tin đăng đó (app/[locale]/profile/[id]/page.tsx, components/item-card.tsx).]
- Các thành viên đã đăng nhập có thể thấy vị trí chính xác mà Quý vị đã xác nhận cho từng tin đăng của Quý vị trên bản đồ công khai, kể cả các món đồ đang có người mượn (không gồm các tin đăng Quý vị đã gỡ xuống). Vị trí này được hiển thị dưới dạng một ghim trên bản đồ trang chủ và trên trang món đồ, là trang cũng hiển thị tên hiển thị của Quý vị, và trình duyệt của họ nhận được tọa độ chính xác của vị trí đúng như Quý vị đã xác nhận, chứ không chỉ một hình ảnh bản đồ. Họ không nhận được nội dung địa chỉ. Bất kỳ ai đăng ký bằng một địa chỉ email và xác nhận mình từ 18 tuổi trở lên đều có thể trở thành thành viên, và một thành viên có thể thu thập hàng loạt vị trí chính xác của tất cả tin đăng, chứ không chỉ xem từng vị trí một. Nếu Quý vị chặn một thành viên, hoặc họ chặn Quý vị, họ chỉ thấy khu vực ước chừng của các tin đăng của Quý vị, giống như một khách truy cập chưa đăng nhập. Việc chặn không thu hồi được một vị trí mà họ đã thấy, và họ vẫn có thể thấy vị trí đó bằng cách đăng nhập bằng một tài khoản khác. Điều này áp dụng cho mọi tin đăng có nơi gặp mặt, kể cả các tin đăng được tạo trước thay đổi này; không có cài đặt nào để tắt điều này cho riêng một tin đăng. Vị trí đó thường là nhà ở. Nếu Quý vị không muốn các thành viên thấy cửa nhà mình, vui lòng chọn một nơi công cộng, chẳng hạn như một thư viện hay một lối vào công viên: Quý vị có thể đổi nơi gặp mặt của một tin đăng bất cứ lúc nào, và vị trí cũ bị ghi đè (xem mục “Lưu giữ và xóa dữ liệu”). [NEEDS REVIEW: dựa trên item_spots trong supabase/31-exact-spots.sql (các thành viên đã đăng nhập và đã xác nhận mình từ 18 tuổi trở lên, không phải người dùng ẩn danh; các tin đăng có trạng thái không phải là bị ẩn (hidden) và có khu vực công khai; không có việc chặn theo chiều nào giữa thành viên và người cho mượn, _blocked của 26; tối đa 1000 tin đăng mỗi lần gọi; trả về id của món đồ và điểm với đầy đủ độ chính xác đã lưu, không có địa chỉ), lib/data/spots.ts, components/catalogue/map-panel.tsx và app/[locale]/item/[id]/page.tsx.]
- Người mượn mà Quý vị duyệt nhận được địa chỉ chính xác dưới dạng văn bản trên thẻ của lượt mượn đó trong cuộc trò chuyện giữa Quý vị và họ, kể từ lúc Quý vị duyệt và trong khi món đồ ở trạng thái đã duyệt hoặc đã giao nhận; bản thân thẻ không lưu địa chỉ nào. Đó là địa chỉ tại thời điểm Quý vị duyệt: nếu sau đó Quý vị đổi địa chỉ, họ chỉ thấy thay đổi đó nếu Quý vị chạm “Chia sẻ địa chỉ mới”. Khi món đồ đã được trả lại, hoặc yêu cầu bị từ chối hay bị hủy, họ không còn thấy địa chỉ đó trên trang nữa, nhưng họ có thể đã ghi lại. Giống như các thành viên đã đăng nhập khác, họ có thể thấy vị trí đó trên bản đồ trong khi tin đăng còn ở trên bản đồ, trừ khi một trong hai bên đã chặn bên kia (xem ở trên). [NEEDS REVIEW: dựa trên loan_meeting_places, loan_meeting_place và share_meeting_place trong supabase/23-item-locations.sql (đã áp dụng); thẻ đọc bản sao của người mượn và không lưu địa chỉ nào (kế hoạch tin nhắn mục 1.14, supabase/27-loan-cards.sql, đã áp dụng); câu cuối thay cho câu “They never get the coordinates.” theo supabase/31-exact-spots.sql.]
- Các tin đăng được tạo trước khi có địa chỉ gặp mặt sẽ không có khu vực gặp mặt cho đến khi Quý vị thêm vào. Các tin đăng đó vẫn xuất hiện trong danh sách và trong kết quả tìm kiếm, nhưng không xuất hiện trên bản đồ. Thành phố hoặc khu vực mà Quý vị nhập trong hồ sơ không được dùng cho bản đồ. [NEEDS REVIEW]

**Vị trí thiết bị của Quý vị**
- Ở trang chủ, chúng tôi xin trình duyệt của Quý vị quyền dùng vị trí của Quý vị khi trang mở ra, sau khi trang đã tải xong và không phải trong lúc các màn hình hướng dẫn ban đầu đang hiển thị. Chúng tôi không xin ở đó nếu, trên thiết bị này, trước đây Quý vị đã từ chối (câu hỏi đó hoặc một trong các nút bên dưới) hoặc một lần hỏi trước đó không được trả lời. Thiết bị của Quý vị chỉ ghi nhớ điều này trong khi trình duyệt còn giữ dữ liệu của trang này: Safari có thể xóa dữ liệu đó sau khoảng một tuần không truy cập, và cửa sổ riêng tư sẽ quên điều này khi đóng lại. Trình duyệt của Quý vị cũng có thể hỏi lại trong các lần truy cập sau theo quy tắc riêng của nó (Safari làm vậy, trừ khi trang được đặt là “Cho phép” trong phần cài đặt của Safari). Khi Quý vị chạm vào “Gần tôi” hoặc “Dùng vị trí hiện tại của tôi”, chúng tôi hỏi trình duyệt vị trí của Quý vị. “Gần nhất” cũng làm vậy, nhưng chỉ khi vị trí của Quý vị chưa được biết trong thẻ đó; nếu đã biết, nó dùng vị trí đã biết. Nếu một lần hỏi trước đó, chẳng hạn lần hỏi của trang chủ, vẫn đang chờ Quý vị trả lời, lần chạm sẽ chờ câu trả lời đó thay vì hỏi lần thứ hai. Quý vị có thể từ chối và mọi thứ khác vẫn hoạt động, và Quý vị có thể tắt lại quyền này trong phần cài đặt của trình duyệt hoặc thiết bị. [NEEDS REVIEW: trang chủ hỏi khi mở ra, quyết định của chủ trang ngày 2026-11-03; cờ bỏ qua là mục pa:location-ask trong bộ nhớ cục bộ (components/my-position.ts); việc Safari xóa dữ liệu sau 7 ngày không truy cập là cơ chế chống theo dõi của Safari; các nút: 4号 kiểm chứng ngày 2026-11-03, đối chiếu với components/my-position.ts (readPosition), sortable-grid.tsx, area-map.tsx và listing/address-field.tsx: “Gần nhất” dùng vị trí đã biết trong thẻ, “Gần tôi” và “Dùng vị trí hiện tại của tôi” luôn gọi readPosition, và một lần chạm sẽ nhập vào yêu cầu vẫn còn đang mở (tối đa 30 giây).]
- Cả hai bản đồ (bản đồ ở trang chủ và bản đồ trên biểu mẫu đăng tin) có thể hiển thị vị trí hiện tại của Quý vị bằng một dấu chấm. Dấu chấm sẽ tự xuất hiện khi một bản đồ mở ra nếu Quý vị đã đồng ý cho trang này dùng vị trí trong thẻ này (kể cả ở trang chủ), hoặc nếu trình duyệt cho biết Quý vị đã cho phép từ trước; nếu không, dấu chấm chỉ xuất hiện sau khi Quý vị chạm “Dùng vị trí hiện tại của tôi” hoặc “Gần tôi”. Vị trí của Quý vị được giữ trong bộ nhớ của thẻ đó cho đến khi Quý vị đóng hoặc tải lại thẻ, và được dùng cho các bản đồ, hàng “Gần bạn” và cách sắp xếp Gần nhất. Vị trí đó không bao giờ được gửi cho chúng tôi, không bao giờ được lưu và không bao giờ được đưa vào địa chỉ trang. [NEEDS REVIEW: dấu chấm vị trí trên cả hai bản đồ, được thêm ngày 2026-11-02; đã kiểm tra trên bản dựng G ngày 2026-11-03 (4号, R4 mục 8): khi đã cấp quyền, việc mở thẻ Bản đồ khởi động watchPosition, và trong mọi tình huống không có URL hay nội dung (body) yêu cầu nào chứa vị trí (giả); thanh địa chỉ vẫn là ?view=map. Giữ trong bộ nhớ của thẻ và dùng cho Gần bạn: thay đổi vị trí ở trang chủ, 2026-11-03.]
- Nếu Quý vị đã đồng ý cho trang này dùng vị trí, thẻ Bản đồ ở trang chủ sẽ mở ra với tâm ở khu vực của Quý vị, được làm tròn đến khoảng 11 km, và thu nhỏ đủ để hiển thị ít nhất món đồ gần nhất, theo cách bản đồ hiển thị món đồ đó (ghim hoặc khu vực của nó); việc này được tính trong trình duyệt của Quý vị. Khi đó dịch vụ ô bản đồ (OpenFreeMap) có thể biết khu vực đại khái của Quý vị dựa trên các ô bản đồ mà dịch vụ này gửi. Trên máy tính, danh sách bên cạnh bản đồ cũng yêu cầu trang của chúng tôi gửi thẻ của các món đồ đang hiển thị, nên trang của chúng tôi có thể biết bản đồ của Quý vị đang hiển thị những món đồ nào, và từ đó biết khu vực đại khái của Quý vị. Cũng trong trường hợp đó, bản đồ trên biểu mẫu đăng tin sẽ tự mở ở khu vực hiện tại của Quý vị, ở mức thu nhỏ cỡ một khu phố, và Quý vị cần phóng to trước khi “Dùng vị trí này” hoạt động. Khi đó OpenFreeMap có thể biết đại khái Quý vị đang ở đâu (trong phạm vi vài kilômét) dựa trên các ô bản đồ mà dịch vụ này gửi cho khu vực đó. Bản thân vị trí của Quý vị không bao giờ được gửi cho chúng tôi. [NEEDS REVIEW: bản đồ đăng tin mở ở khu vực hiện tại khi quyền đã được cấp, quyết định của người dùng ngày 2026-11-02 sau khi 4号 xem xét; bản đồ mở ở mức thu nhỏ và cần phóng to trước khi “Dùng vị trí này”, quyết định của chủ trang D5 ngày 2026-11-03; bản đồ trang chủ đặt tâm ở vị trí được làm tròn đến 0,1 độ, ở mức thu phóng 10 trở xuống, 2026-11-03 (components/area-map.tsx); kể từ supabase/31, khoảng cách đến món đồ gần nhất được đo tới các điểm của bản đồ, và với thành viên đã đăng nhập thì các điểm đó là vị trí chính xác (meCamera trong components/area-map.tsx); danh sách bên cạnh bản đồ: id của các món đồ đang hiển thị (tối đa 200) được gửi đến loadMapCards trong components/catalogue/map-cards.tsx, từ components/catalogue/map-view.tsx.]
- “Gần tôi” trên bản đồ, hàng “Gần bạn” ở trang chủ và cách sắp xếp Gần nhất: vị trí của Quý vị vẫn ở trong trình duyệt của Quý vị và không bao giờ được gửi cho chúng tôi hay được lưu. Trình duyệt của Quý vị tính khoảng cách từ các khu vực ước chừng công khai của những tin đăng đã có trên trang, kể cả khi Quý vị đã đăng nhập: “Gần bạn” hiển thị tối đa 12 trong số 120 tin đăng mới nhất có khu vực nằm trong phạm vi 50 km quanh Quý vị, gần nhất trước; Gần nhất sắp xếp 60 tin mới nhất phù hợp, hoặc mọi món đồ trong một vùng bản đồ mà Quý vị đã chọn. Khi đã biết vị trí của Quý vị, các danh sách kết quả mở ra theo cách sắp xếp Gần nhất. Khi Quý vị chạm “Gần tôi”, bản đồ di chuyển đến khu vực của Quý vị, nên dịch vụ ô bản đồ thấy khu vực đó, như với bất kỳ khung nhìn bản đồ nào. Ảnh của các tin đăng được hiển thị, và trang của chúng nếu Quý vị di chuột qua hoặc chạm vào một tin, được tải từ trang của chúng tôi như với bất kỳ tin đăng nào trên màn hình, nên việc Quý vị được xem những tin đăng nào có thể gợi ý khu vực đại khái của Quý vị. [NEEDS REVIEW: Gần bạn và Gần nhất là mặc định khi đã biết vị trí, thay đổi vị trí ở trang chủ ngày 2026-11-03 (lib/location.ts, components/catalogue/home-shelves.tsx và sortable-grid.tsx); các thẻ được sắp xếp theo vị trí không tải trước trang của chúng khi xuất hiện trên màn hình. Đã đối chiếu với supabase/31 ngày 2026-12-20: Gần bạn (các địa điểm lấy từ items.approx trong app/[locale]/page.tsx), Gần nhất và nhãn khoảng cách (byDistance trên approx trong lib/location.ts) dùng khu vực công khai cho tất cả mọi người; nút Gần tôi di chuyển bản đồ đến vị trí được làm tròn đến 0,1 độ (nearMeView trong components/area-map.tsx) và không dùng điểm nào của các món đồ.]
- “Dùng vị trí hiện tại của tôi” trên biểu mẫu đăng tin: bản đồ di chuyển đến vị trí của Quý vị; lúc này chưa có gì được gửi đi. Khi Quý vị chạm “Dùng vị trí này”, vị trí dưới ghim (có thể là vị trí hiện tại của Quý vị) được chọn làm điểm gặp mặt của tin đăng (vị trí này chỉ được lưu khi Quý vị đăng hoặc lưu tin), một phiên bản đã làm tròn của vị trí đó (khoảng 110 m hoặc nhỏ hơn) được gửi cho dịch vụ địa chỉ (xem mục “Chia sẻ”) để tìm tên đường (hoặc, nếu dịch vụ đó không hoạt động hoặc bị tắt, thì qua máy chủ của chúng tôi đến dịch vụ dự phòng), và vị trí chính xác được gửi đến máy chủ của chúng tôi để xác định khu vực công khai. [NEEDS REVIEW: dựa trên nút Gần tôi và cách sắp xếp (components/area-map.tsx), bộ chọn vị trí trên bản đồ ở biểu mẫu đăng tin (thay đổi ngày 2026-11-02) và app/api/geocode/route.ts.]

**Bản đồ**
- Khi một bản đồ được hiển thị, trình duyệt của Quý vị tải các ô bản đồ (map tiles) từ OpenFreeMap. Dịch vụ đó có thể thấy địa chỉ IP của Quý vị, loại trình duyệt của Quý vị, địa chỉ trang web của chúng tôi (không phải trang cụ thể), và phần bản đồ Quý vị đang xem. Chúng tôi không gửi cho dịch vụ đó dữ liệu tài khoản hay dữ liệu tin đăng của Quý vị. Xem điều khoản của dịch vụ này tại openfreemap.org.
- Ô bản đồ chỉ được tải khi Quý vị mở thẻ Bản đồ hoặc một liên kết bản đồ; khi Quý vị đã đăng nhập và mở trang của một món đồ mà Quý vị có thể thấy vị trí chính xác (bản đồ của món đồ đó được tải cùng với trang); và trên biểu mẫu đăng tin trong khi một trong các bản đồ của biểu mẫu đang hiển thị trên màn hình: bản đồ nơi gặp mặt (trên máy tính thì ngay khi biểu mẫu mở ra, trên điện thoại thì ở bước nơi gặp mặt) và, trên điện thoại, bản xem trước khu vực công khai ở phần tổng quan, cũng là nơi biểu mẫu mở ra khi Quý vị sửa một tin đăng. Ngoài những trường hợp này, không có yêu cầu bản đồ nào được gửi đi, và thẻ Danh sách hiển thị cùng các món đồ đó dưới dạng văn bản. [NEEDS REVIEW: đã kiểm tra trên bản dựng G ngày 2026-11-03 (4号, kiểm tra mạng); trường hợp phần tổng quan trên điện thoại được thêm sau đợt xem xét G (F14, components/list-form.tsx và components/listing/area-preview.tsx); bản đồ của trang món đồ được thêm cùng với supabase/31 (components/item-spot-map.tsx), chưa được bao gồm trong lần kiểm tra mạng nào.]
- Khi Quý vị đã đăng nhập, bản đồ trên trang của một món đồ mở ra với tâm ở nơi gặp mặt chính xác của món đồ đó, và trên bản đồ trang chủ Quý vị có thể phóng to đến mức đường phố quanh các ghim. Các ô bản đồ mà OpenFreeMap gửi cho những khung nhìn đó cho dịch vụ này biết, cùng với địa chỉ IP của Quý vị, khu vực xung quanh vị trí Quý vị đang xem: một khu vực có chiều rộng khoảng 2 km hoặc nhỏ hơn. Dịch vụ này không nhận được điểm chính xác, địa chỉ hay thông tin đó là tin đăng nào. [NEEDS REVIEW: mô tả ô bản đồ của OpenFreeMap (tiles.openfreemap.org/planet, đọc ngày 2026-12-20) có maxzoom 14, nên các khung nhìn gần hơn dùng lại các ô ở mức thu phóng 14, có chiều rộng khoảng 2,4 km ở xích đạo và nhỏ dần về phía hai cực; bản đồ của trang món đồ mở ở mức thu phóng 16 tại vị trí đó (START_ZOOM, components/spot-map.tsx) và bản đồ trang chủ phóng to được đến mức thu phóng 18 đối với các vị trí chính xác (SPOT_MAX_ZOOM trong components/area-map.tsx). Chưa được bao gồm trong lần kiểm tra mạng nào.]
- Trên bản đồ, một thành viên đã đăng nhập thấy mỗi món đồ dưới dạng một ghim tại nơi gặp mặt chính xác của món đồ đó (dưới dạng một khu vực ước chừng nếu giữa thành viên đó và người cho mượn có một bên đã chặn bên kia), và một khách truy cập chưa đăng nhập thấy mỗi món đồ dưới dạng một khu vực ước chừng. Trong cả hai trường hợp, các món đồ được gộp nhóm khi nhiều món đồ ở gần nhau, và bản đồ không bao giờ hiển thị địa chỉ gặp mặt. Từ khóa tìm kiếm, loại đồ và các bộ lọc Miễn phí và Có thể mượn áp dụng cho bản đồ giống như cho danh sách. Nếu Quý vị chạm “Tìm trong khu vực này”, địa chỉ trang sẽ chứa các cạnh của vùng bản đồ đang hiển thị, được làm tròn đến khoảng một nửa chiều rộng đang hiển thị; địa chỉ trang được gửi cho công cụ phân tích truy cập của chúng tôi mà không có phần đó (xem mục “Phân tích truy cập và cookie”). Một địa chỉ trang có các cạnh đó vẫn đến các nhà cung cấp dịch vụ lưu trữ và cơ sở dữ liệu của chúng tôi như mọi yêu cầu trang khác, và có thể xuất hiện trong nhật ký của họ. Địa chỉ của yêu cầu mà bản đồ gửi đến trang web của chúng tôi để lấy các món đồ cũng vậy; địa chỉ này mang cùng các cạnh, từ khóa tìm kiếm và bộ lọc. Mỗi địa chỉ đó chứa khu vực Quý vị đã chọn, không phải vị trí của Quý vị, và không có gì tự thêm nó vào. [NEEDS REVIEW: chưa kiểm tra xem nhật ký của dịch vụ lưu trữ và cơ sở dữ liệu có giữ địa chỉ trang và các yêu cầu của bản đồ hay không; yêu cầu của bản đồ là /api/map-view với chính phần truy vấn của trang cộng thêm ngôn ngữ của trang (MapLoader trong components/catalogue/map-view.tsx, app/api/map-view/route.ts).] [NEEDS REVIEW: dựa trên map_points trong supabase/23-item-locations.sql (đã áp dụng), item_spots trong supabase/31-exact-spots.sql, components/area-map.tsx, components/catalogue/map-panel.tsx và việc làm tròn bbox trong đợt G.]
- OpenFreeMap cung cấp ô bản đồ qua một mạng phân phối nội dung (Cloudflare), nên yêu cầu của Quý vị đi qua mạng này. [NEEDS REVIEW: tiles.openfreemap.org đã trả lời với “server: cloudflare” trong lần kiểm tra mạng ngày 2026-11-03.] [TO CONFIRM: Cloudflare xử lý các yêu cầu ở đâu, và OpenFreeMap hoặc Cloudflare lưu giữ địa chỉ IP trong bao lâu; chúng tôi không biết. NEEDS REVIEW.]
- Dịch vụ bản đồ do một bên thứ ba vận hành và không kèm bảo đảm về dịch vụ. Nếu dịch vụ không hoạt động, bản đồ sẽ không tải được và Quý vị có thể dùng danh sách thay thế.
- Máy chủ bản đồ không thiết lập cookie nào trong lần kiểm tra của chúng tôi. [NEEDS REVIEW: kiểm tra mạng trên bản dựng G ngày 2026-11-03 (4号); cần kiểm tra lại nếu dịch vụ bản đồ thay đổi.]

**Ghi công.** Dữ liệu bản đồ lấy từ những người đóng góp cho OpenStreetMap và từ OpenMapTiles, do OpenFreeMap cung cấp. Tính năng tìm địa chỉ dùng dịch vụ Nominatim của OpenStreetMap, với LocationIQ.com làm dịch vụ dự phòng. Địa chỉ và tên khu vực lấy từ dữ liệu OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0).

Các câu hỏi về bản đồ hoặc về dữ liệu vị trí của Quý vị: [contact email].

### Phân tích truy cập và cookie (DRAFT, needs review) (BẢN NHÁP, cần xem xét)
Chúng tôi dùng Vercel Web Analytics để đếm số lượt truy cập các trang, nhờ đó chúng tôi biết những phần nào của trang đang được sử dụng. Dựa trên tài liệu của Vercel (trang tài liệu “Privacy and Compliance”, tức “Quyền riêng tư và Tuân thủ”, cập nhật lần cuối ngày 2026-06-26):
- Công cụ này không dùng cookie của bên thứ ba. Khách truy cập được phân biệt với nhau bằng một giá trị băm (hash) được tạo ra từ yêu cầu (request) gửi đến.
- Thông tin về phiên truy cập của khách truy cập không được lưu vĩnh viễn; thông tin này bị loại bỏ sau 24 giờ.
- Công cụ này không thu thập thông tin cho phép bất kỳ ai theo dõi Quý vị qua các trang web hoặc ứng dụng khác nhau, và chỉ được dùng cho số liệu thống kê tổng hợp.
- Mỗi lượt xem trang có thể bao gồm: thời điểm, đường dẫn của trang, trang dẫn đến, vị trí gần đúng (quốc gia, vùng, thành phố), hệ điều hành và phiên bản, trình duyệt và phiên bản, và loại thiết bị (di động, máy tính bảng hoặc máy tính để bàn).

Trước khi một lượt xem trang được gửi đi, chúng tôi loại bỏ mã (ID) của món đồ, cuộc trò chuyện, lượt mượn và thành viên khỏi đường dẫn của trang, đồng thời loại bỏ các tham số truy vấn và mọi phần đứng sau dấu #. Các liên kết trong email của chúng tôi (các trang /auth/... mở ra khi Quý vị nhấn vào một liên kết đăng ký hoặc đặt lại mật khẩu) hoàn toàn không được ghi nhận, còn các trang khác chỉ được ghi nhận bằng đường dẫn của trang, ví dụ /en/login. Khi trang chủ được mở kèm từ khóa tìm kiếm hoặc bộ lọc, lượt xem được ghi nhận là /{language}/results/ theo sau là loại đồ, “free” (miễn phí) hoặc “ready” (có thể mượn), “search” nếu có nhập từ khóa và “area” nếu có chọn một vùng bản đồ, không bao giờ ghi nhận bản thân các từ khóa hay vùng bản đồ đó. Chúng tôi không gửi mã người dùng (user ID) của Quý vị. Chúng tôi không thể thay đổi trang dẫn đến, vì công cụ phân tích tự đưa thông tin này vào. [NEEDS REVIEW: dựa trên việc người lập trình kiểm tra mã nguồn vào ngày 2026-10-20; đường dẫn /results/ lấy từ lần kiểm tra bản dựng G của 4号 ngày 2026-11-03; mã cuộc trò chuyện và mã thành viên (/messages/{id}, /messages/with/{id}) lấy từ lần kiểm tra scrubUrl trong components/analytics.tsx cho đợt tin nhắn của 4号 ngày 2026-11-05.]

Chúng tôi không dùng dữ liệu này để hiển thị quảng cáo, và chúng tôi không bán dữ liệu này.

Cookie: trang chỉ thiết lập những cookie cần thiết để trang hoạt động (hai loại, cộng thêm một loại thứ ba trong giai đoạn beta kín).
- Cookie đăng nhập, do nhà cung cấp dịch vụ đăng nhập của chúng tôi (Supabase) thiết lập, giữ cho Quý vị ở trạng thái đăng nhập. Cookie này có thể được chia thành nhiều phần.
- Cookie ngôn ngữ ghi nhớ ngôn ngữ mà Quý vị đã chọn. Cookie này được lưu trong 1 năm.
- Trong thời gian mật khẩu beta kín được bật, một cookie truy cập có tên pa_access ghi nhớ rằng Quý vị đã nhập mật khẩu. Cookie này được lưu trong 30 ngày và không chứa thông tin cá nhân nào. Chúng tôi ngừng thiết lập cookie này khi mật khẩu được tắt. [NEEDS REVIEW: đã kiểm tra trong mã nguồn ngày 2026-11-03 (4号, R4 mục 14): pa_access được lưu trong 30 ngày (lib/access.ts) và chỉ được /access/check thiết lập khi SITE_ACCESS_PASSWORD được đặt; cookie ngôn ngữ được lưu trong 1 năm (components/locale-switcher.tsx).]

Trang cũng lưu cài đặt rung khi chạm của Quý vị, lựa chọn giao diện của Quý vị (Sáng hoặc Tối; nếu Quý vị để ở Tự động thì không có thông tin nào được lưu), tiến độ của Quý vị trong các màn hình hướng dẫn ban đầu, việc trang chủ có nên bỏ qua việc hỏi vị trí của Quý vị hay không (được đặt khi Quý vị từ chối hoặc một lần hỏi không được trả lời, và bị xóa khi Quý vị đồng ý; mục này không chứa vị trí nào) và, sau một lần tra cứu địa chỉ, thời điểm của lần tra cứu gần nhất (để các lần tra cứu cách nhau ít nhất một giây) vào bộ nhớ cục bộ (local storage) của trình duyệt, ngay trên thiết bị của chính Quý vị. Trong phiên hiện tại, trang cũng có thể ghi nhận rằng việc tra cứu đã chuyển sang dịch vụ dự phòng. Đây không phải là cookie và không được gửi cho chúng tôi. [NEEDS REVIEW: hai mục liên quan đến tra cứu lấy từ lần kiểm tra bản dựng G của 4号 ngày 2026-11-03; mục vị trí (pa:location-ask) từ thay đổi vị trí ở trang chủ, 2026-11-03.]

Trong khi Quý vị ở trạng thái đăng nhập, trang cũng lưu một bản sao của các trang món đồ mà Quý vị đã xem (20 trang gần nhất, và chỉ những tin đăng mà bất kỳ ai cũng có thể xem) và của các trang “Tôi”, “Cho mượn” và “Hàng chờ của tôi” của Quý vị trong bộ nhớ cục bộ (local storage) của trình duyệt, trên thiết bị của Quý vị, để có thể hiển thị bản sao đó ở dạng làm mờ trong lúc một trang đang tải. Bản sao này chứa hồ sơ của chính Quý vị (tên hiển thị, thành phố, ngày Quý vị tham gia, phần giới thiệu và các con số thống kê), những gì mỗi món đồ đã hiển thị (tiêu đề, trạng thái, loại đồ, tình trạng, phí và giá đền bù, mô tả, và dòng chữ về khu vực công khai kèm kích thước vòng tròn của khu vực đó), giai đoạn và tên món đồ của từng lượt mượn của Quý vị, tiêu đề, loại đồ và trạng thái của từng tin đăng của Quý vị, giai đoạn của từng món đồ mà Quý vị đang xếp hàng chờ (đang chờ, tới lượt, hết giờ hoặc đã nhận) cùng tiêu đề và loại đồ của món đó, thời điểm Quý vị xem mỗi trang lần gần nhất, một dạng đã xáo trộn của mã người dùng (user ID) của Quý vị và của mã (ID) của mỗi trang món đồ đã lưu (để biết bản sao là của ai và thuộc về món đồ nào), và địa chỉ web của ảnh đầu tiên của mỗi món đồ. Địa chỉ đó là công khai và chứa mã nội bộ (ID) của người cho mượn và của món đồ. Với một tin đăng mà bất kỳ ai cũng có thể xem, đó chính là địa chỉ mà trang món đồ hiển thị cho mọi khách truy cập. Bản sao này không chứa tên của các thành viên khác, tin nhắn, địa chỉ gặp mặt hay tọa độ, vị trí của Quý vị, đồng hồ đếm ngược, hạn trả, chỗ của Quý vị trong một hàng chờ hay số người đang chờ. Không có gì được lưu khi Quý vị không đăng nhập. Trên thiết bị này, toàn bộ dữ liệu đó bị xóa khi Quý vị đăng xuất, khi Quý vị xóa tài khoản, và khi một thành viên khác đăng nhập tại đây. Nếu Quý vị xóa tài khoản, bản sao trên các thiết bị khác của Quý vị sẽ bị xóa vào lần đầu tiên trang được mở ở đó sau khi phiên đăng nhập của Quý vị đã kết thúc, việc này có thể mất tối đa khoảng 1 giờ. Một bản sao không bao giờ được hiển thị quá 7 ngày sau lần cuối Quý vị xem trang đó, và một bản sao cũ hơn sẽ bị xóa vào lần tiếp theo Quý vị mở trang; nếu Quý vị không mở trang nữa, bản sao đó được giữ lại cho đến khi trình duyệt của Quý vị xóa dữ liệu của trang này. Đây không phải là cookie và không được gửi cho chúng tôi. [NEEDS REVIEW: lấy từ docs/next-batch-plan.md, phần C (“Answers to 5号's cache questions” và các danh sách cho phép (allow-list)), đã được 1号 đối chiếu với lib/last-seen.ts và components/last-seen/, và được 4号 đối chiếu với phần C (S1, S2, M1, M3; S3 iii về thời điểm các bản sao cũ bị xóa), 2026-11-06. Mốc “tối đa khoảng 1 giờ” giả định thời hạn mặc định của token đăng nhập là 3600 giây.]

Chúng tôi không thiết lập cookie quảng cáo hay cookie theo dõi trên nhiều trang web. [NEEDS REVIEW: dựa trên việc người lập trình kiểm tra mã nguồn vào ngày 2026-10-20; cần kiểm tra lại khi có bất kỳ thứ gì được thêm vào.] Nội dung về bản đồ được trình bày trong mục “Vị trí và bản đồ” ở trên.

[TO CONFIRM: kiểm tra với Vercel hoặc trên trang quản trị, vì trang tài liệu ở trên chưa nêu: (1) địa chỉ IP có được lưu lại hay chỉ được dùng trong thời gian ngắn để xác định vị trí gần đúng; (2) dữ liệu phân tích tổng hợp được lưu giữ trong bao lâu; (3) dữ liệu phân tích được lưu trữ và xử lý ở đâu. Không đăng bất kỳ khẳng định nào về những điểm này cho tới khi đã kiểm tra.]

### Chúng tôi dùng dữ liệu như thế nào
Để vận hành trang: hiển thị tin đăng cùng khu vực ước chừng của chúng (với các thành viên đã đăng nhập: nơi gặp mặt chính xác của chúng) và trên bản đồ, hiển thị các tin đăng gần Quý vị trước (được tính trong trình duyệt của Quý vị), quản lý hàng chờ và yêu cầu, cung cấp địa chỉ gặp mặt cho người mượn mà Quý vị duyệt, giúp các thành viên nhắn tin cho nhau, xử lý báo cáo và việc chặn, và giữ cho trang an toàn. [NEEDS REVIEW: nơi gặp mặt được thêm trong đợt G; các tin đăng gần Quý vị được thêm ngày 2026-11-03; tin nhắn giữa bất kỳ thành viên nào và tính năng chặn được thêm trong đợt tin nhắn; nơi gặp mặt chính xác dành cho các thành viên đã đăng nhập được thêm cùng với supabase/31.]

### Những điều chúng tôi không làm
- Chúng tôi không bán dữ liệu của Quý vị.
- Chúng tôi không hiển thị quảng cáo.
- Trang này không nhận thanh toán, nên chúng tôi không thu thập thông tin thẻ hay tài khoản ngân hàng.

### Chia sẻ
Chúng tôi chia sẻ dữ liệu với các nhà cung cấp dịch vụ cần thiết để vận hành trang (như nhà cung cấp cơ sở dữ liệu và dịch vụ lưu trữ web). Chúng tôi có thể tiết lộ thông tin nếu pháp luật yêu cầu. [TO CONFIRM / lawyer: danh sách đầy đủ các bên xử lý dữ liệu.]

**Ô bản đồ (OpenFreeMap) (BẢN NHÁP, cần xem xét).** Khi một bản đồ được hiển thị, trình duyệt của Quý vị yêu cầu ô bản đồ từ OpenFreeMap, một dịch vụ của bên thứ ba, và dịch vụ này có thể thấy địa chỉ IP của Quý vị. Chúng tôi không gửi cho dịch vụ đó dữ liệu tài khoản hay dữ liệu tin đăng của Quý vị. Xem mục “Vị trí và bản đồ” ở trên. [NEEDS REVIEW: OpenFreeMap nhận địa chỉ IP của khách truy cập, không nhận dữ liệu tài khoản, nên không được liệt kê cùng các bên xử lý dữ liệu ở trên.]

**Tra cứu địa chỉ (Nominatim của OpenStreetMap, với LocationIQ làm dịch vụ dự phòng) (BẢN NHÁP, cần xem xét).** Để tìm địa điểm và địa chỉ trên biểu mẫu đăng tin, trình duyệt của Quý vị liên hệ trực tiếp với Nominatim, dịch vụ tìm địa chỉ do OpenStreetMap Foundation (Vương quốc Anh) vận hành. Trình duyệt chỉ làm việc này khi Quý vị nhấn “Tìm kiếm”, khi Quý vị chạm “Dùng vị trí này”, và một lần khi Quý vị đi tiếp từ bước nơi gặp mặt (“Tiếp” hoặc “Xong” ở bước đó, hoặc “Đăng” hoặc “Lưu”) để tra cứu tên của khu vực; không bao giờ khi Quý vị đang gõ, khi bản đồ di chuyển hay khi một trang được tải. Nominatim nhận: nội dung Quý vị gõ vào ô tìm kiếm; khi Quý vị chạm “Dùng vị trí này”, vị trí dưới ghim được làm tròn đến khoảng 110 m hoặc nhỏ hơn (ở mức đường phố, nên Quý vị tự thêm số nhà; không có gì được gửi đi nếu bản đồ vẫn đang ở kết quả tìm kiếm); và tâm của khu vực ước chừng, để tra cứu tên của khu vực đó. Vì trình duyệt của Quý vị gửi các yêu cầu này, OpenStreetMap Foundation và mạng phân phối nội dung của tổ chức này (Fastly) có thể thấy địa chỉ IP của Quý vị, loại trình duyệt và loại thiết bị của Quý vị, cài đặt ngôn ngữ của trình duyệt, và việc yêu cầu đến từ trang của chúng tôi. Chính sách quyền riêng tư của OpenStreetMap Foundation áp dụng cho dữ liệu đó (https://osmfoundation.org/wiki/Privacy_Policy); chính sách này cho biết Foundation có thể phân tích các truy vấn tìm kiếm để cải thiện OpenStreetMap, ví dụ để tìm các địa chỉ còn thiếu. Chúng tôi không nhận và không kiểm soát nhật ký của dịch vụ này. [NEEDS REVIEW: việc dùng Nominatim từ phía trình duyệt do chủ trang quyết định ngày 2026-11-03; các thông tin lấy từ chính sách quyền riêng tư của OSMF (sửa lần cuối ngày 2026-01-25: bản ghi gồm địa chỉ IP, loại trình duyệt và thiết bị, và trang dẫn đến; dữ liệu được lưu tại Vương quốc Anh và Hà Lan; không nêu thời hạn lưu giữ cho Nominatim) và chính sách sử dụng Nominatim (https://operations.osmfoundation.org/policies/nominatim/). Việc làm tròn khoảng 110 m và các thời điểm kích hoạt đã được 4号 kiểm tra trong mã nguồn và trên bản dựng G ngày 2026-11-03.] [TO CONFIRM: vai trò của Fastly và thời hạn lưu giữ nhật ký; liệu OSMF có coi một điểm đã làm tròn là dữ liệu cá nhân theo chính sách sử dụng của mình hay không. NEEDS REVIEW.]

Nếu Nominatim không hoạt động, bị tắt, hoặc không tìm thấy tên cho khu vực của Quý vị, các lần tra cứu sẽ đi qua máy chủ của chúng tôi đến LocationIQ, do Unwired Labs (India) Pvt Ltd vận hành. Khi đó máy chủ của chúng tôi gửi yêu cầu, nên LocationIQ thấy máy chủ của chúng tôi, không thấy địa chỉ IP của Quý vị, và chúng tôi không gửi cho dịch vụ này tên hay thông tin tài khoản của Quý vị. Theo chính sách quyền riêng tư của LocationIQ, dịch vụ này lưu địa chỉ IP và số liệu thống kê về các yêu cầu mà nó nhận được, mà không nêu thời hạn lưu giữ hay nơi lưu dữ liệu. [TO CONFIRM: đối chiếu với chính sách quyền riêng tư của LocationIQ (https://locationiq.com/privacy, “Last updated May 22, 2020”, đã kiểm tra ngày 2026-11-02: “We also collect and store IP addresses to check for abuse”, cùng số liệu sử dụng API như số lượng yêu cầu và thời điểm gửi): dịch vụ này giữ các dữ liệu đó trong bao lâu và xử lý ở đâu. NEEDS REVIEW.] Đây là hai dịch vụ địa chỉ duy nhất mà chúng tôi sử dụng. Chúng tôi có thể lưu các địa chỉ và tên khu vực mà các dịch vụ này trả về, miễn là chúng tôi ghi công OpenStreetMap. [NEEDS REVIEW: Hướng dẫn về Geocoding của OSMF (được thông qua ngày 2017-08-24: kết quả “may be stored (either permanently or temporarily)”, kèm ghi công OpenStreetMap) và https://locationiq.com/tos (“You can store response data forever”); dữ liệu gốc là OpenStreetMap, ODbL 1.0.] Máy chủ của chúng tôi giữ các tên khu vực mà nó tra cứu trong bộ nhớ tối đa 24 giờ, mỗi khu vực công khai một tên, không kèm dữ liệu người dùng nào. Trình duyệt của Quý vị chỉ giữ kết quả tìm kiếm trong bộ nhớ của thẻ đang mở (xem mục “Phân tích truy cập và cookie” về hai mục mà trình duyệt lưu). [NEEDS REVIEW: từ mã nguồn, đã được người điều phối xác nhận ngày 2026-11-03: bộ nhớ đệm trong bộ nhớ theo từng ô công khai, tối đa 5000 mục cho mỗi phiên bản máy chủ.]

**Gửi email (Resend) (BẢN NHÁP, cần xem xét).** Chúng tôi dùng Resend để gửi các email cho tài khoản của Quý vị: xác minh email của Quý vị, đặt lại mật khẩu của Quý vị và các thông báo bảo mật. Các email này được gửi từ no-reply@project-arcade.ricebarrel.com. Để gửi các email này, Resend nhận địa chỉ email của Quý vị và nội dung của thư. Chúng tôi chỉ dùng Resend để gửi các email liên quan đến tài khoản của Quý vị, và Resend chỉ nhận địa chỉ email của Quý vị cho mục đích đó. Chúng tôi không gửi email tiếp thị. Theo chính sách quyền riêng tư của Resend, Resend chuyển dữ liệu sang Hoa Kỳ và xử lý dữ liệu tại đó. [TO CONFIRM: kiểm tra với Resend: (1) liệu Resend có đóng vai trò là bên xử lý dữ liệu cho chúng tôi hay không và đã có thỏa thuận xử lý dữ liệu hay chưa; (2) Resend lưu giữ nội dung email đã gửi và nhật ký trong bao lâu (chính sách quyền riêng tư của Resend không nêu thời hạn); (3) các bên xử lý phụ của Resend (Resend liệt kê các bên này tại resend.com/legal/subprocessors). Luật sư cần kiểm tra câu chữ về việc chuyển dữ liệu ra nước ngoài.]

### Lưu giữ và xóa dữ liệu
*Góp ý:* nếu Quý vị xóa tài khoản, góp ý của Quý vị vẫn được giữ lại nhưng không còn liên kết với Quý vị. [TO CONFIRM: khớp với `user_id ON DELETE SET NULL` trong supabase/08-feedback.sql; thời hạn lưu giữ, và liệu thông tin liên hệ để trả lời có bị xóa theo hay không.]

Quý vị có thể tự xóa tài khoản trong phần cài đặt tài khoản. Khi Quý vị xóa, hồ sơ của Quý vị, các món đồ của Quý vị cùng ảnh của chúng, vị trí của Quý vị trong các hàng chờ, các lượt chặn do Quý vị thực hiện và các lượt chặn của thành viên khác đối với Quý vị, và việc Quý vị đã đọc đến đâu trong mỗi cuộc trò chuyện sẽ bị xóa. Các yêu cầu đang chờ và đã được duyệt của Quý vị sẽ bị đóng, và nội dung các tin nhắn Quý vị đã gửi sẽ được thay bằng “[tin nhắn đã bị xóa]” trong mọi cuộc trò chuyện, trừ bản sao được giữ lại cùng một báo cáo về một trong các tin nhắn của Quý vị. Lịch sử mượn đồ (tên món đồ, ngày tháng, giá đền bù, ghi chú hư hỏng và trạng thái), các thẻ lượt mượn trong các cuộc trò chuyện của Quý vị (các thẻ này hiển thị “Tài khoản đã xóa” thay cho tên của Quý vị), tin nhắn người kia đã gửi trong các cuộc trò chuyện của Quý vị, và các báo cáo sẽ được giữ lại nhưng không còn liên kết với Quý vị. Các cuộc trò chuyện của Quý vị vẫn được giữ lại cho người kia. Quý vị không thể xóa tài khoản khi một trong các món đồ của Quý vị đang ở trạng thái đã giao nhận cho người khác. Nếu Quý vị đã mượn một món đồ và vẫn còn giữ món đồ đó sau hơn 30 ngày kể từ lúc giao nhận, Quý vị vẫn có thể xóa tài khoản: bản ghi mượn đồ đó vẫn mở để người cho mượn có thể đóng lại, nhưng không còn hiển thị tên của Quý vị, ghi chú trong yêu cầu của Quý vị hay các tin nhắn của Quý vị. [NEEDS REVIEW: khẳng định pháp lý. Dựa trên supabase/13-loan-integrity.sql (delete_my_account), tệp này đã được chạy.] [TO CONFIRM: nhật ký và các hồ sơ được giữ lại sẽ được lưu trong bao lâu. Luật sư cần kiểm tra mọi yêu cầu lưu giữ theo luật. Dựa trên supabase/05-messages-and-deletion.sql, tệp này đã được chạy.] [NEEDS REVIEW: các lượt chặn, mốc đã đọc, thẻ lượt mượn và bản sao kèm báo cáo, dựa trên supabase/26-conversations.sql và 27-loan-cards.sql (đã áp dụng) và quyết định của chủ trang O4.]

*Tin nhắn:* không có cơ chế tự động hết hạn. Tin nhắn sẽ trở thành “[tin nhắn đã bị xóa]” khi người gửi xóa tài khoản.

*Địa chỉ gặp mặt:* khi Quý vị đổi nơi gặp mặt (vị trí hoặc địa chỉ của nơi đó), thông tin cũ bị ghi đè; không có phiên bản cũ nào được giữ lại. Địa chỉ được giữ lại trong khi tin đăng bị gỡ xuống, và bị xóa khi Quý vị xóa tin đăng hoặc xóa tài khoản. Bản sao của người mượn bị xóa khi món đồ được trả lại (nguyên vẹn hoặc hư hỏng) hoặc khi yêu cầu bị từ chối hay bị hủy. Các bộ đếm dùng để giới hạn số lần tra cứu địa chỉ giữ mã người dùng (user ID) của Quý vị trong ngày tra cứu và ngày hôm sau, và bị xóa vào lần tiếp theo trang dùng dịch vụ địa chỉ dự phòng sau thời điểm đó. [NEEDS REVIEW: dựa trên các thao tác xóa dây chuyền (cascade) và trigger loan_meeting_places trong supabase/23-item-locations.sql (đã áp dụng), set_item_location (mỗi tin đăng có một dòng item_locations, được cập nhật ngay trên dòng đó), và geocode_usage.] [TO CONFIRM: các bản sao lưu của Supabase giữ dữ liệu đã xóa trong bao lâu.]

### Lựa chọn của Quý vị
Quý vị có thể chỉnh sửa hồ sơ và tin đăng trong ứng dụng, bao gồm nơi gặp mặt của một tin đăng (vị trí và địa chỉ của nơi đó) và việc tin đăng có hiển thị khu vực rộng hơn cho những người thấy khu vực thay vì vị trí hay không, và xóa tài khoản bất cứ lúc nào. Quý vị có thể chặn một thành viên từ hồ sơ của họ hoặc từ cuộc trò chuyện giữa Quý vị và họ, và bỏ chặn họ trong Cài đặt tài khoản. Quý vị có thể từ chối quyền truy cập vị trí, hoặc tắt lại quyền này trong phần cài đặt của trình duyệt hoặc thiết bị. Nếu trang chủ đã ngừng hỏi và Quý vị muốn trang hỏi lại, hãy chạm “Gần tôi” hoặc “Gần nhất” và cho phép vị trí, hoặc xóa dữ liệu của trang này trong trình duyệt. [NEEDS REVIEW: các lựa chọn về địa chỉ gặp mặt và vị trí được thêm trong đợt G; việc hỏi lại được thêm ngày 2026-11-03; tính năng chặn được thêm trong đợt tin nhắn.] Với các câu hỏi khác về dữ liệu của Quý vị, vui lòng liên hệ chúng tôi qua [contact email].

### Độ tuổi
Trang này dành cho người từ 18 tuổi trở lên. Chúng tôi không cố ý thu thập dữ liệu từ bất kỳ ai dưới 18 tuổi.

### Thay đổi
Chúng tôi có thể cập nhật chính sách này và sẽ đổi ngày ở trên khi cập nhật.

### Liên hệ
[contact email]

*(Việc cần làm của luật sư: các luật về quyền riêng tư được áp dụng (ví dụ GDPR/UK GDPR/CCPA tùy theo người dùng), cơ sở pháp lý và câu chữ về các quyền, việc chuyển dữ liệu ra nước ngoài, thông báo về cookie, thời hạn lưu giữ, danh sách các bên xử lý dữ liệu.)*

## 16. Tin nhắn, xóa tài khoản, xác minh email, đăng nhập

Không dùng emoji; dùng biểu tượng Lucide.

### 16a. Tin nhắn trên trang

**Tiêu đề trang:** Tin nhắn
**Trạng thái trống:** Chưa có tin nhắn nào. Khi một yêu cầu được duyệt, bạn có thể trò chuyện với người kia tại đây.
**Đầu cuộc trò chuyện:** {Name} về {item}
**Chữ gợi ý ô nhập:** Viết tin nhắn
**Nút gửi:** Gửi
**Thông báo ở đầu cuộc trò chuyện:** Tin nhắn chỉ nằm trên trang. Người kia không bao giờ thấy địa chỉ email của bạn. Hãy dùng tin nhắn để thống nhất thời gian và địa điểm giao nhận.
**Mẹo an toàn:** Nếu được, hãy gặp nhau ở nơi công cộng, và đừng chia sẻ thông tin cá nhân không cần thiết.
**Cuộc trò chuyện bị khóa (trước khi duyệt):** Tính năng nhắn tin sẽ mở khi người cho mượn duyệt yêu cầu.
**Banner lượt mượn đã kết thúc:** Lượt mượn này đã kết thúc. Hai bạn vẫn có thể nhắn tin cho nhau về yêu cầu đền bù hư hỏng.
**Thông báo tin nhắn mới:** {Name} đã gửi cho bạn một tin nhắn về {item}.
**Lỗi:** Không gửi được tin nhắn. Vui lòng thử lại.
**Liên kết báo cáo trong cuộc trò chuyện:** Báo cáo cuộc trò chuyện này

### 16b. Xóa tài khoản

**Mục vào (cài đặt tài khoản, vùng nguy hiểm):**
- **Tiêu đề:** Xóa tài khoản
- **Nội dung:** Xóa vĩnh viễn tài khoản của bạn. Không thể hoàn tác.
- **Nút:** Xóa tài khoản của tôi

**Hộp thoại xác nhận**
- **Tiêu đề:** Xóa tài khoản của bạn?
- **Nội dung:** Thao tác này sẽ xóa hồ sơ và ảnh của bạn. Các món đồ của bạn sẽ bị gỡ. Lịch sử mượn đồ của bạn vẫn ở trên trang nhưng được ẩn danh, nên không còn liên kết với bạn.
- **Cảnh báo nếu còn lượt mượn đang mở:** Bạn có món đồ đang được mượn hoặc đang trong quá trình xử lý. Vui lòng hoàn tất hoặc hủy chúng trước khi xóa tài khoản.
- **Nhãn ô xác nhận:** Gõ DELETE để xác nhận
- **Nút:** Xóa tài khoản của tôi / Giữ tài khoản của tôi
- **Thành công:** Tài khoản của bạn đã được xóa. Cảm ơn bạn đã là một phần của Lanaut.
- **Lỗi:** Không xóa được tài khoản của bạn. Vui lòng thử lại hoặc liên hệ chúng tôi qua [contact email].

(Chủ trang đã xác nhận: các món đồ bạn đã đăng sẽ bị xóa cùng tài khoản. Xem 17.7 để biết câu chữ hiện tại của hộp thoại.)

### 16c. Xác minh email

**Tiêu đề:** Kiểm tra email của bạn
**Nội dung:** Chúng tôi đã gửi liên kết xác minh tới địa chỉ email bạn dùng để đăng ký. Nhấn vào liên kết để kích hoạt tài khoản. (Đã được thay thế bởi mục 17.3: địa chỉ không bao giờ được hiển thị.)
**Chữ phụ:** Không thấy? Hãy xem trong thư mục thư rác.
**Nút:** Gửi lại email
**Đã gửi lại:** Đã gửi lại email xác minh. Có thể mất khoảng một phút để email tới.
**Giới hạn tần suất:** Vui lòng đợi một chút trước khi yêu cầu email khác.
**Tiêu đề trang thành công:** Đã xác minh email
**Nội dung trang thành công:** Bạn đã vào rồi. Bắt đầu khám phá, hoặc đăng món đồ đầu tiên của bạn.
**Nút trang thành công:** Khám phá kho đồ / Đăng đồ của bạn
**Liên kết hết hạn:** Liên kết này đã hết hạn. Hãy yêu cầu một email xác minh mới.
**Thông báo chặn (khi người dùng chưa xác minh định mượn hoặc đăng đồ):** Vui lòng xác minh email trước. Chỉ mất một chút thôi.

### 16d. Đăng nhập / Đăng ký

**Đăng nhập**
- **Tiêu đề:** Chào mừng bạn trở lại
- **Ô:** Email / Mật khẩu
- **Nút:** Đăng nhập
- **Liên kết:** Quên mật khẩu? / Bạn mới tới? Tạo tài khoản
- **Lỗi:** Email hoặc mật khẩu không đúng.
- **Lỗi chưa xác minh:** Vui lòng xác minh email trước. Gửi lại email xác minh.

**Đăng ký**
- **Tiêu đề:** Gia nhập Lanaut
- **Phụ đề:** Phi lợi nhuận, không quảng cáo, trang không thu phí.
- **Ô:** Tên hiển thị / Email / Mật khẩu / Thành phố hoặc khu vực
- **Gợi ý mật khẩu:** Ít nhất 8 ký tự.
- **Ô 18+:** Tôi từ 18 tuổi trở lên.
- **Dòng điều khoản:** Tôi đồng ý với [Điều khoản sử dụng](/terms) và [Chính sách quyền riêng tư](/privacy).
- **Nút:** Tạo tài khoản
- **Liên kết:** Đã có tài khoản? Đăng nhập
- **Lỗi:** Email này đã được đăng ký. / Vui lòng nhập email hợp lệ. / Mật khẩu quá ngắn. / Bạn cần từ 18 tuổi trở lên để tham gia.

**Quên mật khẩu**
- **Tiêu đề:** Đặt lại mật khẩu
- **Nội dung:** Nhập email của bạn, chúng tôi sẽ gửi một liên kết để bạn đặt mật khẩu mới.
- **Nút:** Gửi liên kết đặt lại
- **Xác nhận:** Nếu có tài khoản dùng email đó, liên kết đặt lại đang trên đường tới. Email được gửi từ no-reply@project-arcade.ricebarrel.com, nên hãy xem cả thư mục spam hoặc thư rác. [NEEDS REVIEW]

## 17. Nội dung giao diện vòng 3 (đăng nhập, đăng ký, xác minh, tin nhắn, cài đặt, xem trước)

Quy tắc: trang không bao giờ hiển thị địa chỉ email của bất kỳ người dùng nào, kể cả của chính người dùng đó. Nội dung dưới đây chỉ nói “email của bạn” hoặc “địa chỉ bạn dùng để đăng ký” và không bao giờ hiện địa chỉ. Quy tắc này thay thế mọi nội dung ở trên có hiển thị {email} (xem 16c).

### 17.1 /login

**Tiêu đề:** Chào mừng bạn trở lại
**Phụ đề:** Đăng nhập để xem hàng chờ và yêu cầu của bạn.
**Nhãn:** Email / Mật khẩu
**Nút:** Đăng nhập
**Liên kết:** Quên mật khẩu? / Bạn mới tới? Tạo tài khoản
**Lỗi**
- Sai thông tin đăng nhập: Email hoặc mật khẩu chưa đúng. Hãy thử lại.
- Chưa xác minh: Vui lòng xác minh email trước khi đăng nhập. Gửi lại email xác minh
- Thử quá nhiều lần: Bạn đã thử quá nhiều lần. Vui lòng đợi vài phút rồi thử lại.
- Lỗi chung: Đã có lỗi xảy ra. Vui lòng thử lại.

### 17.2 /signup

**Tiêu đề:** Gia nhập Lanaut
**Phụ đề:** Phi lợi nhuận, không quảng cáo, trang không thu phí.
**Nhãn:** Tên hiển thị / Thành phố (không bắt buộc) / Email / Mật khẩu
**Gợi ý mật khẩu:** Ít nhất 8 ký tự.
**Ô 18+:** Tôi từ 18 tuổi trở lên. (dùng lại mục 12)
**Dòng điều khoản:** Tôi đồng ý với [Điều khoản sử dụng](/terms) và [Chính sách quyền riêng tư](/privacy).
**Nút:** Tạo tài khoản
**Liên kết:** Đã có tài khoản? Đăng nhập
**Lỗi**
- Mật khẩu quá ngắn: Mật khẩu của bạn cần ít nhất 8 ký tự.
- Email sai định dạng: Vui lòng nhập địa chỉ email hợp lệ.
- Chưa đánh dấu 18+: Bạn cần từ 18 tuổi trở lên để tham gia.
- Lỗi chung: Chúng tôi không tạo được tài khoản của bạn. Vui lòng kiểm tra lại thông tin rồi thử lại.

**Sau khi gửi (luôn cùng một thông báo, dù email đã được đăng ký hay chưa, để không bao giờ lộ ai đã có tài khoản):** Sắp xong rồi. Nếu địa chỉ này có thể dùng để đăng ký, bạn sẽ sớm nhận được email từ chúng tôi. Hãy làm theo liên kết bên trong để hoàn tất.

### 17.3 /check-email

**Tiêu đề:** Kiểm tra email của bạn
**Nội dung:** Chúng tôi đã gửi liên kết xác minh tới địa chỉ bạn dùng để đăng ký. Nhấn vào liên kết để kích hoạt tài khoản.
**Mẹo:** Không thấy? Hãy xem trong thư mục spam hoặc thư rác. Email của chúng tôi được gửi từ no-reply@project-arcade.ricebarrel.com. [NEEDS REVIEW]
**Tiêu đề form gửi lại:** Chưa nhận được?
**Nhãn ô gửi lại:** Email
**Hướng dẫn gửi lại:** Nhập email bạn đã dùng để đăng ký, chúng tôi sẽ gửi lại liên kết.
**Nút gửi lại:** Gửi lại email
**Gửi lại thành công (cùng một thông báo dù địa chỉ có tồn tại hay không):** Nếu địa chỉ đó có tài khoản đang chờ xác minh, một liên kết mới đang trên đường tới. Có thể mất khoảng một phút.
**Giới hạn tần suất:** Vui lòng đợi một chút trước khi yêu cầu email khác.

### 17.4 Xác minh thất bại (liên kết hết hạn hoặc không hợp lệ)

**Tiêu đề:** Liên kết đó không dùng được
**Nội dung:** Liên kết xác minh đã hết hạn hoặc không còn hợp lệ. Hãy yêu cầu liên kết mới rồi thử lại.
**Mục gửi lại:** Nhập email của bạn, chúng tôi sẽ gửi một liên kết mới. (cùng form với 17.3)
**Nút:** Gửi liên kết mới
**Liên kết phụ:** Quay lại đăng nhập

### 17.5 Đăng xuất và thanh đầu trang

**Nút trên thanh đầu trang (khi chưa đăng nhập):** Đăng nhập
**Nút đăng xuất:** Đăng xuất
**Thông báo nhanh khi đăng xuất:** Bạn đã đăng xuất. Hẹn gặp lại lần sau.

### 17.6 Tin nhắn trên trang

(Mỗi lượt mượn có một cuộc trò chuyện, chỉ mở sau khi người cho mượn duyệt.)

**Tiêu đề /messages:** Tin nhắn
**Giới thiệu /messages:** Mỗi lượt mượn một cuộc trò chuyện. Dùng nó để thống nhất thời gian và địa điểm giao nhận.
**Trạng thái trống:** Chưa có cuộc trò chuyện nào. Các yêu cầu bạn gửi hoặc nhận được sẽ hiện ở đây.
(Thay đổi ngày 2026-10-31: giờ đây cuộc trò chuyện có ngay từ lúc yêu cầu được gửi đi; chỉ sau khi người cho mượn duyệt thì mới gõ tin nhắn được. Trạng thái trống trước đây, “Once a lender approves a request, you can chat here.”, đã được thay thế.)
**Trạng thái của dòng, yêu cầu chưa được trả lời (người cho mượn thấy):** Đang chờ bạn trả lời
**Trạng thái của dòng, yêu cầu chưa được trả lời (người mượn thấy):** Đang chờ người cho mượn trả lời
**Dòng của lượt mượn đang diễn ra:** một trong ba dòng hạn trả ở mục 30.4 (Chưa thống nhất hạn trả / Hạn trả được đề xuất: {date} (chưa thống nhất) / Hạn trả đã thống nhất: {date})
**Dòng của lượt mượn khi người kia đã đề xuất một thời gian:** Đang chờ bạn trả lời
**Dòng trong danh sách:** {Name} về {item}
**Tiêu đề cuộc trò chuyện:** {item} với {Name}
**Chữ gợi ý ô nhập:** Viết tin nhắn
**Nút gửi:** Gửi
**Thông báo an toàn (đầu cuộc trò chuyện):** Người kia không thấy được địa chỉ email của bạn. Hãy giữ cuộc trò chuyện trên trang.
**Nhắc về thông tin nhạy cảm:** Đừng chia sẻ mật khẩu, thông tin thanh toán hay số giấy tờ tùy thân trong tin nhắn.
**Mẹo gặp mặt:** Nếu được, hãy gặp nhau ở nơi công cộng.
**Banner lượt mượn đã kết thúc:** Lượt mượn này đã kết thúc. Hai bạn vẫn có thể nhắn tin cho nhau về yêu cầu đền bù hư hỏng.
(Quyết định của chủ trang: cuộc trò chuyện vẫn mở sau khi lượt mượn kết thúc. Lượt mượn đã kết thúc không có chế độ chỉ đọc.)
**Chưa được duyệt (người mượn thấy):** Tính năng nhắn tin sẽ mở khi người cho mượn duyệt yêu cầu.
**Chưa được duyệt (người cho mượn thấy, trên trang có thẻ yêu cầu):** Tính năng nhắn tin sẽ mở khi bạn duyệt yêu cầu.
**Lỗi:** Không gửi được tin nhắn. Vui lòng thử lại.

### 17.7 /settings

**Tiêu đề:** Cài đặt

**Phần hồ sơ**
- **Tiêu đề:** Hồ sơ
- **Nhãn:** Tên hiển thị / Thành phố / Giới thiệu
- **Chữ gợi ý ô giới thiệu:** Một hai dòng về bạn và những món đồ bạn thích. Đừng ghi thông tin liên lạc.
- **Nút:** Lưu thay đổi
- **Thành công:** Đã lưu hồ sơ.
- **Lỗi:** Không lưu được thay đổi của bạn. Vui lòng thử lại.

**Phần xóa tài khoản**
- **Tiêu đề:** Xóa tài khoản
- **Nội dung:** Xóa vĩnh viễn tài khoản của bạn. Không thể hoàn tác. Trước khi xác nhận, bạn sẽ thấy rõ những gì bị xóa và những gì được giữ lại.
- **Nút:** Xóa tài khoản của tôi

**Hộp thoại xác nhận**
- **Tiêu đề:** Xóa tài khoản của bạn?
- **Nội dung:** Không thể hoàn tác.
- **Tiêu đề phần bị xóa:** Những gì sẽ bị xóa
- **Danh sách bị xóa:**
  - Hồ sơ của bạn
  - Tất cả món đồ của bạn và ảnh của chúng
  - Vị trí của bạn trong mọi hàng chờ
  - Các yêu cầu đang chờ và đã được duyệt của bạn (sẽ tự động bị đóng)
  - Nội dung các tin nhắn bạn đã gửi (được thay bằng “[tin nhắn đã bị xóa]”)
  - Những ghi chú bạn đã viết khi gửi yêu cầu mượn đồ
- **Tiêu đề phần được giữ lại:** Những gì sẽ được giữ lại (không còn liên kết với bạn)
- **Danh sách được giữ lại:**
  - Lịch sử mượn đồ: tên món đồ, ngày tháng, giá đền bù, ghi chú hư hỏng và trạng thái. Nếu bạn vẫn đang giữ một món đồ đã mượn, bản ghi sẽ vẫn mở để người cho mượn có thể đóng lại, nhưng không kèm tên của bạn.
  - Tin nhắn người kia đã gửi trong các cuộc trò chuyện của bạn
  - Báo cáo
- **Cảnh báo lượt mượn đang mở (chặn việc xóa), một chuỗi duy nhất, dùng chuỗi này nếu code không phân biệt được người cho mượn với người mượn:** Vẫn còn một lượt mượn đang diễn ra. Người cho mượn có thể xóa tài khoản khi đồ của họ đã được trả về. Người mượn có thể xóa tài khoản sau 30 ngày kể từ lúc giao nhận.
- **Cảnh báo lượt mượn đang mở, hai biến thể, dùng các chuỗi này nếu code phân biệt được hai bên:**
  - Người cho mượn: Bạn có món đồ hiện đang ở trạng thái đã giao nhận. Hãy hoàn tất các lượt mượn đó trước khi xóa tài khoản.  (chuỗi hiện có, không đổi)
  - Người mượn, trong vòng 30 ngày kể từ lúc giao nhận: Bạn đang mượn một món đồ được giao nhận cách đây chưa đầy 30 ngày. Hãy trả lại món đồ, hoặc thử lại khi đã qua 30 ngày kể từ lúc giao nhận.
- **Câu nhắc xác nhận:** Gõ DELETE để xác nhận.
- **Chữ gợi ý ô nhập:** DELETE
- **Nút:** Xóa tài khoản của tôi / Hủy
- **Gợi ý khi gõ không khớp:** Gõ DELETE đúng y như hiển thị để tiếp tục.
- **Thành công:** Tài khoản của bạn đã được xóa. Cảm ơn bạn đã là một phần của Lanaut.
- **Lỗi:** Không xóa được tài khoản của bạn. Vui lòng thử lại.

### 17.8 Chế độ xem trước

**Thông báo sau mỗi lần gửi khi chức năng ghi dữ liệu thật đang tắt:** Chỉ là xem trước: chưa có gì được gửi hay lưu.
**Banner (tùy chọn, đầu trang):** Chế độ xem trước. Bạn có thể xem xung quanh, nhưng chưa có gì được lưu.

### 17.9 Rà soát các chuỗi chữ do người lập trình viết

Giữ nguyên như đã viết, trừ khi có ghi chú. Câu chữ đề xuất được in đậm. (Trong ngoặc kép là nguyên văn tiếng Anh, trong ngoặc đơn là bản dịch tiếng Việt.)

**Tin nhắn**
- "Write a message before sending." (Hãy viết tin nhắn trước khi gửi.): ổn. Phương án khác: **Viết tin nhắn trước đã.**
- "Messages can be up to 2,000 characters." (Tin nhắn tối đa 2.000 ký tự.): ổn. Hiển thị bộ đếm trực tiếp khi gần tới giới hạn, ví dụ **{n} / 2.000**.
- "No messages yet." (Chưa có tin nhắn nào.): ổn. Thêm: **Chào nhau một câu rồi hẹn thời gian và địa điểm nhé.**
- "This request is closed, so messaging is off." (Yêu cầu này đã đóng, nên tính năng nhắn tin đã tắt.): đổi thành **Yêu cầu này đã đóng, nên bạn không thể gửi tin nhắn mới.** (chỉ hiển thị cho yêu cầu bị từ chối hoặc bị hủy)
- "The other person deleted their account, so new messages can't be sent." (Người kia đã xóa tài khoản, nên không thể gửi tin nhắn mới.): ổn. Bản ngắn hơn (tùy chọn): **Tài khoản của người kia đã bị xóa, nên bạn không thể gửi tin nhắn mới.**
- Tin nhắn từ tài khoản đã xóa hiển thị là: **[tin nhắn đã bị xóa]** (từ đợt tin nhắn, 2026-11-05, giao diện hiển thị bản dịch của khóa “[message removed]” trong từ điển; cơ sở dữ liệu vẫn lưu chuỗi tiếng Anh)
- Banner cuộc trò chuyện mẫu: **Cuộc trò chuyện mẫu. Không có gì ở đây là thật hay được lưu lại.**

**Quên mật khẩu**
- "That link has expired. Request a new one below." (Liên kết đó đã hết hạn. Hãy yêu cầu liên kết mới bên dưới.): ổn, giữ nguyên.
- "Your password has been updated." (Mật khẩu của bạn đã được cập nhật.): giữ nguyên. (Đề xuất trước đó "You can sign in now" đã được rút lại: quy trình đặt lại mật khẩu để người dùng ở trạng thái đã đăng nhập trên /profile. Tùy chọn: **Mật khẩu của bạn đã được cập nhật. Bạn đang đăng nhập.**)
- Nhãn người gửi cho tin nhắn từ tài khoản đã xóa: **Tài khoản đã xóa**

**Lỗi cấp trang**
- Tiêu đề: **Đã có lỗi xảy ra**
- Nội dung: **Hiện chúng tôi không tải được trang này. Vui lòng thử lại sau giây lát.** (giữ như đã viết)
- Nút: **Thử lại** ; liên kết: **Về trang chủ**

### 17.10 Các chuỗi còn lại do người lập trình viết (cài đặt và tin nhắn)

Đã rà soát, đối chiếu với components/messages và components/settings. Tất cả đều hợp giọng văn; nay là nội dung chính thức.

**Kiểm tra hồ sơ:** Vui lòng nhập tên hiển thị. / Tên hiển thị tối đa 60 ký tự. / Thành phố tối đa 80 ký tự. / Phần giới thiệu tối đa 500 ký tự.
**Nút khi đang xử lý:** Đang xóa... (dùng ba dấu chấm thường, không dùng ký tự dấu ba chấm đặc biệt nếu codebase tránh nó)
**Nhãn tin nhắn:** Bạn / Tài khoản đã xóa
**Huy hiệu trạng thái lượt mượn khi trả về hư hỏng:** **Hư hỏng hoặc mất** (chủ trang đã duyệt, khớp với mục 13).

**Đã quyết (quyết định của chủ trang):** tin nhắn vẫn mở sau khi lượt mượn đã được trả hoặc bị đánh dấu hư hỏng, dùng banner lượt mượn đã kết thúc ở 17.6. Chính sách SQL đã cho phép điều này; giao diện và nội dung nay đã khớp với nó.

## 18. Di động: hướng dẫn sau khi đăng ký và thanh điều hướng dưới cùng

Không dùng emoji. Hình minh họa theo phong cách ở mục 14.

### 18.1 Hướng dẫn ban đầu (4 màn hình, có thể bỏ qua)

**Liên kết bỏ qua (góc trên bên phải mỗi màn hình):** Bỏ qua
**Tiến độ:** 1/4 (dùng chấm tròn là được, không cần chữ)
**Nút hoàn tất ở màn hình cuối, thay cho Tiếp:** Bắt đầu khám phá

**Màn hình 1: Chào mừng**
- **Tiêu đề:** Chào mừng tới Lanaut
- **Nội dung:** Một thư viện đồ dùng phi lợi nhuận, do hàng xóm cùng vận hành. Bản thân trang không thu phí gì cả. Trang đang ở giai đoạn alpha, nên mọi thứ có thể thay đổi.
- **Nút:** Tiếp
- **Hình minh họa:** Dùng lại nguyên hình phần mở đầu trang chủ (quầy cho mượn). (Cập nhật ngày 2026-12-25 cho khớp với components/mobile/onboarding.tsx.)

**Màn hình 2: Mượn và trả**
- **Tiêu đề:** Xếp hàng, mượn, trả
- **Nội dung:** Thêm món bạn muốn vào hàng chờ. Khi tới lượt, bạn có 48 giờ để phản hồi, sau đó tới lấy đồ và mang trả lại.
- **Nút:** Tiếp
- **Hình minh họa:** Ba hình người nhỏ xếp hàng chờ một món đồ đặt trên bệ, phía trên người đứng đầu có huy hiệu đồng hồ tròn ghi số 48. (Cập nhật ngày 2026-12-25 cho khớp với components/illustrations/onboarding.tsx.)

**Màn hình 3: Giá đền bù**
- **Tiêu đề:** Giá đền bù là gì?
- **Nội dung:** Đó là số tiền bạn sẽ phải trả cho người cho mượn nếu món đồ bị trả về hư hỏng hoặc bị mất. Bạn tự giải quyết trực tiếp với họ; trang này không bao giờ nhận tiền.
- **Nút:** Tiếp
- **Hình minh họa:** Một chiếc hộp dán băng keo, mặt trước có vết nứt và một thẻ giá treo trên sợi dây, không có đồng xu hay thẻ ngân hàng. (Cập nhật ngày 2026-12-25 cho khớp với components/illustrations/onboarding.tsx.)

**Màn hình 4: An toàn và 18+**
- **Tiêu đề:** Giữ an toàn
- **Nội dung:** Bạn phải từ 18 tuổi trở lên. Chỉ trò chuyện qua tin nhắn trên trang; email của bạn không bao giờ hiển thị với bất kỳ ai.
- **Nút:** Bắt đầu khám phá
- **Hình minh họa:** Một bong bóng thoại có hình chiếc khiên kèm dấu tích, bên cạnh là một phong bì có ổ khóa và dấu gạch chéo.

### 18.2 Thanh điều hướng dưới cùng trên di động

Nhãn, theo thứ tự: **Trang chủ** / **Cho mượn** / **Tin nhắn** / **Tôi**
(Thay đổi điều hướng ngày 2026-10-31, theo quyết định của người dùng. Biểu tượng Lucide (components/mobile/bottom-nav.tsx): House, Handshake, MessagesSquare, UserRound. Cả bốn thẻ trông giống nhau: Cho mượn không còn được làm nổi bật bằng màu đỏ. Tin nhắn nằm cạnh Tôi. Cả bốn nhãn đều đã có trong code (“Trang chủ”, “Cho mượn”, “Tin nhắn”, “Tôi”); không có chuỗi mới.)
(Khám phá và Hàng chờ không còn là thẻ. Từ 2026-11-01 không còn trang Khám phá riêng: kết quả từ ô tìm kiếm và các nút lọc (chip) thay thế các hàng món đồ ngay trên trang chủ, và các hàng quay lại khi bỏ bộ lọc. /browse chuyển hướng về trang chủ (mục 31). Hàng chờ được mở từ nút tròn ở góc trên bên phải thanh trên cùng của trang chủ, có nhãn “Hàng chờ của tôi” (mục 31.1). Thanh cũ, nay đã bỏ: Home / Browse / Lending / Queue / Me.)
Khi chưa đăng nhập, chạm vào Cho mượn, Tin nhắn hoặc Tôi sẽ chuyển tới trang đăng nhập và quay lại sau đó (?next=), như trước. Trang món đồ (/item/{id}) thuộc thẻ Trang chủ.

### 18.3 Các mục trong trang “Tôi”

Trang Tôi chỉ có khi đã đăng nhập (khi chưa đăng nhập, thẻ Tôi chuyển tới trang đăng nhập). Từ trên xuống: thẻ hồ sơ, số liệu thống kê, một thông báo khi có yêu cầu đang chờ (mục 30.6), rồi liên kết Cho mượn (tiêu đề: Cho mượn, dòng phụ: Tin đăng của bạn và những món bạn đang cho mượn; mục 30.1). (Khối Giao diện đã rời trang Tôi ngày 2026-11-01; giờ đây nó là một trang riêng, mục 35, mở từ Cài đặt.)

Các dòng trên điện thoại, theo thứ tự này:
- **Hàng chờ của tôi** (dòng phụ: Vị trí của bạn trong mọi hàng chờ)  (cả hai đều đã có; ngoài chỗ này, nút hàng chờ chỉ nằm trên thanh trên cùng của trang chủ)
- **Cài đặt** (dòng phụ: Hồ sơ và tài khoản)  (đã có)
- **Ngôn ngữ** (dòng phụ: tên ngôn ngữ hiện tại viết bằng chính ngôn ngữ đó, ví dụ “English”, “Français”, “Tiếng Việt”; dòng này mở trang Ngôn ngữ, mục 32)  (nhãn đã có; dòng phụ là tên riêng của ngôn ngữ lấy từ code, không phải chuỗi được dịch)
- **Gửi góp ý** (dòng phụ: Bạn gặp lỗi hoặc có ý tưởng?)  (đã có, mục 19)
- **Đăng xuất**  (đã có)
(Đã bỏ ngày 2026-10-31: dòng “Messages” / “Chat with lenders and borrowers”, vì Tin nhắn giờ là một thẻ trên thanh dưới cùng. Khóa “Chat with lenders and borrowers” đã bị xóa khỏi code; nhãn thẻ cũ “Queue” cũng vậy (tiêu đề “Hàng chờ” trên trang món đồ dùng khóa riêng). Khách chưa đăng nhập vào trang Ngôn ngữ từ chân trang, hoặc trực tiếp tại /{locale}/language, là trang công khai.)

### 18.4 Cài đặt: Thiết bị này

**Tiêu đề mục:** Thiết bị này
**Nhãn công tắc:** Rung khi chạm
**Mô tả:** Rung nhẹ một cái khi bạn chạm vào nút. Chỉ lưu trên thiết bị này.
**Thông báo khi trình duyệt không hỗ trợ:** Trình duyệt này không rung được. Một số thiết bị, bao gồm iPhone và iPad, không hỗ trợ tính năng này.
(Ba dòng đầu giữ như người lập trình đã viết. Chỉ thông báo không hỗ trợ được thay đổi, để tránh khẳng định tuyệt đối về iPhone và iPad mà sau này có thể không còn đúng.)

## 19. Gửi góp ý (lỗi và ý tưởng)

Tách riêng với Báo cáo. Báo cáo chỉ dùng cho hành vi lạm dụng liên quan đến món đồ và người dùng (mục 9). Gửi góp ý dùng cho lỗi, ý tưởng và mọi điều khác về chính trang này.

**Nhãn mục vào (chân trang, trang Tôi, menu):** Gửi góp ý
**Dòng phụ (trang Tôi):** Bạn gặp lỗi hoặc có ý tưởng?

**Tiêu đề hộp thoại:** Gửi góp ý
**Giới thiệu:** Lanaut đang ở giai đoạn alpha, nên góp ý của bạn thật sự rất có ích. Hãy cho chúng tôi biết chỗ nào bị lỗi, khó hiểu hoặc còn thiếu.

**Loại (chọn một):** Lỗi / Ý tưởng / Khác
**Nhãn ô nội dung:** Bạn muốn chia sẻ điều gì?
**Chữ gợi ý ô nội dung (Lỗi):** Chuyện gì đã xảy ra, và bạn mong đợi điều gì? Lúc đó bạn đang ở trang nào?
**Chữ gợi ý ô nội dung (Ý tưởng):** Điều gì sẽ giúp trang tốt hơn?
**Chữ gợi ý ô nội dung (Khác):** Muốn nói gì cũng được.
**Nhãn ô liên hệ để trả lời (không bắt buộc):** Chúng tôi có thể trả lời bạn qua đâu? (không bắt buộc)
**Chữ hướng dẫn ô liên hệ:** Chỉ điền nếu bạn muốn nhận câu trả lời. Chúng tôi sẽ không dùng thông tin này vào việc gì khác. Đừng ghi mật khẩu hay thông tin thanh toán.
**Ghi chú:** Email tài khoản của bạn không bao giờ hiển thị ở đây. Nếu muốn nhận trả lời qua email, hãy gõ địa chỉ bạn muốn chúng tôi dùng.

**Nút:** Gửi góp ý / Hủy
**Thành công:** Cảm ơn bạn! Đã gửi góp ý của bạn.
**Lỗi**
- Chưa viết nội dung: Vui lòng viết nội dung trước đã.
- Quá dài: Nội dung của bạn quá dài. Vui lòng rút ngắn lại. [limit TBD by the builder] (ghi chú: giới hạn ký tự do người lập trình quyết định)
- Gửi thất bại: Không gửi được góp ý của bạn. Vui lòng thử lại.
- Gửi quá nhiều lần: Bạn đã gửi quá nhiều lần. Vui lòng đợi vài phút rồi thử lại.

**Vị trí hiển thị:** thêm một dòng vào chữ nhỏ dưới hộp thoại Báo cáo (mục 9): Gặp lỗi hoặc có ý tưởng? Hãy dùng Gửi góp ý thay vì báo cáo.

**Ghi chú quyền riêng tư (thêm vào mục 15 khi cách lưu góp ý đã được xác nhận):** Góp ý bạn gửi được lưu cùng tài khoản của bạn và thông tin liên hệ để trả lời mà bạn nhập (nếu có). [TO CONFIRM by the builder and owner: những gì được lưu và lưu trong bao lâu.]

## 20. Discord (không dịch, chỉ có tiếng Anh theo quyết định của người điều phối)

Mục 20 của copy-en.md chỉ được giữ bằng tiếng Anh.

## 21. Trang pháp lý bản dịch: thông báo bản dịch không chính thức (cần luật sư xem xét)

> **Needs lawyer review.** (Cần luật sư xem xét.) Nguồn: docs/i18n-legal-notice.md (7号). Câu chữ dưới đây dùng “applies” (được áp dụng). Nếu luật sư muốn dùng “prevails” (có giá trị ưu tiên), cần đổi ở cả 10 ngôn ngữ. Câu N1 đã được dùng trong code của trang dưới dạng một chuỗi có liên kết; không thay đổi câu chữ của khóa này mà không báo cho 1号 (project-arcade-46).

Chỉ hiển thị trên các trang /terms và /privacy bản dịch, không bao giờ hiển thị trên các trang tiếng Anh.

**N1 (banner, phía trên ghi chú DRAFT):** Đây là bản dịch không chính thức. Nếu bản dịch này có điểm khác với bản tiếng Anh, bản tiếng Anh sẽ được áp dụng.
**N1 có liên kết (đúng khóa từ điển mà code dùng):** Đây là bản dịch không chính thức. Nếu bản dịch này có điểm khác với <link>bản tiếng Anh</link>, bản tiếng Anh sẽ được áp dụng.
**N2 (chữ của liên kết):** Đọc bản tiếng Anh
**N3 (nhãn ngắn, ví dụ siêu dữ liệu của trang hoặc bộ chuyển ngôn ngữ trên các trang pháp lý):** Bản dịch không chính thức

## 22. Đa ngôn ngữ (i18n) và các chuỗi hệ thống (đã rà soát 2026-10-20)

Rà soát các chuỗi tạm do người lập trình viết. Giữ nguyên, trừ khi có ghi chú. (Trong ngoặc kép là nguyên văn tiếng Anh, chữ in đậm là chuỗi giao diện tiếng Việt.)

**Nhãn bộ chuyển ngôn ngữ** ("Language"): **Ngôn ngữ**. Giữ nguyên.
**Thông báo N1 có liên kết** ("This is an unofficial translation. If it differs from the <link>English version</link>, the English version applies."): **Đây là bản dịch không chính thức. Nếu bản dịch này có điểm khác với <link>bản tiếng Anh</link>, bản tiếng Anh sẽ được áp dụng.** Giữ nguyên, như ở mục 21.
**Trang chưa có bản dịch** ("This page isn't available in your language yet, so it's shown in English."): **Trang này chưa có bản tiếng Việt, nên đang được hiển thị bằng tiếng Anh.** Giữ nguyên. Dễ hiểu và thân thiện.
**Ngày cập nhật** ("Last updated: {date}"): **Cập nhật lần cuối: {date}**. Giữ nguyên. Ngày được định dạng theo ngôn ngữ của người dùng (tiếng Việt: ngày 20 tháng 10 năm 2026).
**Đơn vị đếm ngược:** "{h}h {m}m" là **{h} giờ {m} phút**, và "{m}m" (khi còn dưới một giờ) là **{m} phút**. Giữ dạng khóa đơn vị. Không thêm chữ “left” (còn) vào khóa đơn vị. Thời gian chỉ xuất hiện bên trong hai câu đầy đủ (mục 10): "Respond within {left} to keep your spot." (**Hãy phản hồi trong {left} để giữ chỗ.**) và "Last call: {left} left to respond." (**Cơ hội cuối: chỉ còn {left} để phản hồi.**) Người dịch chỉ cần bản địa hóa chữ viết tắt của đơn vị và giữ thời gian bên trong hai câu này. Trong tiếng Việt, “left” được diễn đạt bằng chữ “còn” đặt trước thời gian (ví dụ “chỉ còn 5 giờ 30 phút”), và chữ này đã nằm sẵn trong câu, không nằm trong khóa đơn vị.
**Trang 404 (chữ hiển thị, thay cho đề xuất trước đó):** giữ số “404” lớn.
- **Tiêu đề** ("Nothing on this shelf"): **Kệ này trống trơn**
- **Nội dung** ("That page or item doesn't exist, or it's been taken down."): **Trang hoặc món đồ đó không tồn tại, hoặc đã bị gỡ.**
- **Nút chính** ("Back to home"): **Về trang chủ**  (chuỗi đã có. Đổi ngày 2026-11-01: “Browse the catalogue” đã bị bỏ ở đây, vì cả hai nút đều dẫn về trang chủ khi Khám phá được gộp vào đó.)
**Tiêu đề tab trình duyệt của trang 404** ("Page not found"): **Không tìm thấy trang**
**Mô tả meta của trang 404** ("The page or item you were looking for doesn't exist, or it's been taken down."): **Trang hoặc món đồ bạn đang tìm không tồn tại, hoặc đã bị gỡ.**
(Đề xuất trước đó dùng “Page not found” làm tiêu đề hiển thị và một nội dung mới đã được rút lại: chữ hiển thị hiện có hợp với phong cách của trang, đúng cho cả trang lẫn món đồ, và đã được làm xong.)
(Trang lỗi chung đã dùng “Đã có lỗi xảy ra” cùng “Thử lại” và “Về trang chủ”, mục 17.9.)

## 23. /lending/new: bộ chọn ảnh tùy chỉnh

Thay nút “Choose files” mặc định của trình duyệt bằng một nút theo ngôn ngữ của trang. Giữ nguyên nhãn hiện có “Ảnh” và chữ hướng dẫn hiện có “Vài tấm ảnh rõ nét giúp người mượn dễ đồng ý hơn. Tối đa 8 ảnh.” (đã có trong code, nên giới hạn số ảnh không nhắc lại ở đây; chữ hướng dẫn không có giới hạn dung lượng, nên không thêm).

**Nút (chưa chọn ảnh):** Chọn ảnh
**Nút (đã chọn ảnh):** Đổi ảnh
(Mỗi lần chọn, bộ chọn tệp của trình duyệt sẽ thay thế các ảnh đã chọn trước đó, nên “Đổi” là đúng; “Thêm ảnh” sẽ không đúng.)
**Trạng thái, chưa chọn ảnh nào:** Chưa chọn ảnh nào
**Trạng thái, đã chọn (số nhiều: tiếng Việt chỉ có dạng other):**
- other: Đã chọn {count} ảnh
(Khi {count} là 0, trang hiển thị dòng “Chưa chọn ảnh nào” ở trên.)
**Nhãn cho trình đọc màn hình của nút:** Chọn ảnh cho tin đăng của bạn
**Nhãn cho trình đọc màn hình của nút (khi đã chọn ảnh):** Đổi ảnh cho tin đăng của bạn

**Thông báo lỗi (code hiện dùng cả hai; mỗi lần chỉ hiển thị một):**
- Quá nhiều ảnh: Bạn có thể thêm tối đa 8 ảnh. Vui lòng chọn ít ảnh hơn.
- Không phải tệp ảnh: Vui lòng chỉ chọn tệp ảnh.
- Chưa chọn ảnh (giờ đây phải có ảnh mới đăng được tin, quyết định của người dùng ngày 2026-10-24; hiển thị dưới ô “Ảnh” khi bạn nhấn nút “Đăng tin” mà chưa có ảnh nào): Vui lòng thêm ít nhất một ảnh.
(Nhãn “Ảnh” và chữ hướng dẫn “Vài tấm ảnh rõ nét giúp người mượn dễ đồng ý hơn. Tối đa 8 ảnh.” giữ nguyên: chữ hướng dẫn vẫn đọc ổn và không cần ghi “bắt buộc”.)

## 24. Giao diện / chế độ tối

Nơi hiển thị (từ ngày 2026-11-01): trên một trang riêng, /{locale}/appearance (mục 35), mở từ dòng “Giao diện” trong Cài đặt; và dưới dạng bảng chọn giao diện ở chân trang (mục 27). Trang Tôi và thanh đầu trang trên máy tính không còn có nó. Nhãn ngắn; chỉ chọn được một trong ba lựa chọn (nhóm nút chọn, radio group). Các chuỗi dưới đây được dùng chung cho trang và bảng chọn ở chân trang.

**Tiêu đề:** Giao diện
**Câu giải thích ngắn dưới tiêu đề:** Chọn cách trang hiển thị trên thiết bị này.
(Lựa chọn chỉ được lưu trên thiết bị này, giống như cài đặt rung, nên câu này nói “trên thiết bị này”.)

**Các lựa chọn (nhãn hiển thị và mô tả một dòng):**
- Tự động: “Tự động: làm theo cài đặt trên thiết bị của bạn.”
- Sáng: “Sáng: luôn dùng giao diện sáng.”
- Tối: “Tối: luôn dùng giao diện tối.”
(Tên dành cho công nghệ hỗ trợ (accessible name) của mỗi nút chọn chính là nhãn hiển thị của nó: chính xác là “Tự động”, “Sáng”, “Tối”. Phần mô tả được gắn bằng aria-describedby. Các nhãn riêng cho trình đọc màn hình dạng “Dùng ...” đã được bỏ: “Dùng giao diện theo thiết bị của bạn” không chứa chữ hiển thị “Tự động”, nên không đạt tiêu chí WCAG 2.5.3 (nhãn nằm trong tên) khi người dùng điều khiển bằng giọng nói. Lựa chọn đang được chọn do chính nhóm nút chọn thông báo. Mỗi mô tả bắt đầu bằng đúng nhãn của lựa chọn, theo sau là dấu hai chấm, vì trong tiếng Việt “Sáng luôn dùng…” không tự nhiên.)

**Nhãn nhóm cho trình đọc màn hình (nhóm nút chọn):** Giao diện

**Dòng trong Cài đặt:** Giao diện (dòng phụ: lựa chọn hiện tại, tức là “Tự động”, “Sáng” hoặc “Tối”)  (cả hai đều đã có; biểu tượng SunMoon của Lucide, chỉ để trang trí)

(Đã bỏ ngày 2026-11-01 cùng với nút trên thanh đầu trang ở máy tính: “Change theme”, khóa này đã bị xóa khỏi code và các từ điển. “Theme: {theme}” bị bỏ cùng lúc và được khôi phục ngay trong ngày làm tên dành cho công nghệ hỗ trợ của bảng chọn giao diện ở chân trang, xem mục 27.)

## 25. Trang truy cập bản beta

Hiển thị cho bất kỳ ai chưa có cookie truy cập trong thời gian mật khẩu beta kín được bật. Ngắn gọn và thân thiện; không dùng emoji.

**Tiêu đề trên thẻ trình duyệt:** Beta kín
**Tiêu đề trang:** Beta kín
**Phần giới thiệu:** Lanaut đang trong giai đoạn beta kín. Hãy nhập mật khẩu truy cập để tiếp tục.

**Biểu mẫu**
- Nhãn của ô: Mật khẩu truy cập
- Chữ gợi ý trong ô (placeholder): Nhập mật khẩu
- Nút gửi: Tiếp tục
- Nút gửi khi đang kiểm tra: Đang kiểm tra...
- Lỗi (sai mật khẩu): Mật khẩu này chưa đúng. Vui lòng thử lại.
- Lỗi (có sự cố): Đã có lỗi xảy ra. Vui lòng thử lại.
(Dòng sai mật khẩu là dòng trong bản mô tả nhiệm vụ, có thêm “Vui lòng thử lại.”. Lỗi “thử quá nhiều lần” đã được bỏ: code không có giới hạn số lần thử, chỉ có một khoảng dừng ngắn cố định sau khi nhập sai mật khẩu, nên trạng thái đó không bao giờ xảy ra.)

**Trình đọc màn hình**
- Ô mật khẩu: nhãn hiển thị “Mật khẩu truy cập” chính là tên dành cho công nghệ hỗ trợ (accessible name) của ô (chữ gợi ý không phải là nhãn).
- Lỗi: được đọc lên ngay khi xuất hiện (role="alert"), và được liên kết với ô bằng aria-describedby.
- Nút gửi: chữ hiển thị chính là tên của nút; không có nhãn riêng.
- Trang: giữ “Beta kín” làm h1.

**Dòng khi không có mật khẩu (CHƯA có trên trang; 1号 giữ lại cho đến khi quyết định được địa chỉ liên hệ):** Bạn chưa có mật khẩu? Hãy liên hệ chúng tôi qua [contact email], chúng tôi sẽ xem có thể giúp gì. [TO CONFIRM: địa chỉ liên hệ, dùng cùng chỗ giữ như trên các trang điều khoản và quyền riêng tư; chưa ghi địa chỉ thật. Đồng thời xác nhận ai có thể cấp quyền truy cập.]
(Phương án ngắn hơn: Bạn chưa có mật khẩu? Hãy liên hệ chúng tôi qua [contact email].)

**Ghi chú (cho trang quyền riêng tư):** cookie truy cập được mô tả ở mục 15, phần Cookie.

## 26. Có gì mới (trang nhật ký thay đổi công khai)

Một trang công khai liệt kê những gì đã thay đổi trên trang, mới nhất ở trên cùng. Mỗi mục một câu, lời lẽ đơn giản, không có chi tiết nội bộ. Mỗi chuỗi đứng độc lập để có thể dịch riêng. Ngày do code hiển thị theo ngôn ngữ của người xem (các ngày ISO bên dưới là ngày gốc). Thông tin lấy từ lịch sử git và các mục ở trên; đã đối chiếu với nội dung các commit, không đối chiếu với trang đang chạy.

**Tiêu đề trang và h1:** Có gì mới
**Tiêu đề trên thẻ trình duyệt:** Có gì mới
**Phần giới thiệu (một dòng):** Lanaut là dự án phi lợi nhuận và vẫn đang ở giai đoạn alpha. Dưới đây là những gì chúng tôi đã thay đổi cho đến nay.
**Khi chưa có mục nào:** Chưa có gì để hiển thị. Hãy quay lại sau nhé.
**Nhãn liên kết ở chân trang:** Có gì mới
**Nhãn cho ngày bên cạnh mỗi nhóm phát hành:** dùng ngày đã được định dạng theo ngôn ngữ của người xem; không thêm chữ nào.
**Nhãn cho nhóm chưa phát hành:** Sắp ra mắt

### Các nhóm phát hành (mới nhất ở trên cùng)

**2026-12-25** (đổi tên thành Lanaut, mục 43 của docs/copy-en.md; owner đã duyệt ngày 2026-12-25; ngày là tạm: nếu phát hành sau ngày này thì sẽ đổi khi phát hành)
- Tiêu đề: Tên mới: Lanaut
- Trang giờ mang tên Lanaut, kèm một logo mới.
- Địa chỉ trang vẫn giữ nguyên, tài khoản, tin đăng, hàng chờ và tin nhắn của bạn cũng vậy.

**2026-12-25** (giai đoạn 2 của bản đồ: phát hành cùng giai đoạn 2; ngày là tạm, sẽ đặt khi phát hành; xem mục 42.5 của docs/copy-en.md)
- Tiêu đề: Nơi gặp mặt chính xác
- Khi đăng nhập, giờ bạn thấy nơi gặp mặt chính xác của từng món đồ trên bản đồ và trên trang của món đó. Khách chưa đăng nhập vẫn chỉ thấy khu vực ước chừng.
- Bạn đang cho mượn đồ? Giờ thành viên đã đăng nhập thấy nơi gặp mặt chính xác của các tin đăng của bạn, kể cả những tin bạn đã đăng trước đây. Thành viên bạn đã chặn, hoặc đã chặn bạn, chỉ thấy khu vực ước chừng.
- Nếu bạn không muốn để lộ cửa nhà mình, hãy chỉnh sửa tin đăng và chuyển nơi gặp mặt đến một nơi công cộng, như thư viện hoặc cổng công viên.

**2026-12-25**
- Tiêu đề: Bản đồ lớn hơn
- Bản đồ giờ phủ kín màn hình. Trên máy tính, danh sách bên cạnh hiện các món đồ trong khung nhìn khi bạn di chuyển bản đồ.
- Màu bản đồ giờ theo màu của trang, và nhiều đường phố, lối đi hơn hiện ra khi bạn phóng to.
- Giờ chuyển giữa "Danh sách" và "Bản đồ" sẽ có hiệu ứng trượt, và bản đồ vẫn ở đúng chỗ cũ khi bạn quay lại.

**2026-11-12**
- Tiêu đề: Đăng nhập từng bước, và nút Tôi mới
- Giờ khi đăng nhập và đăng ký, mỗi màn hình chỉ hỏi một điều. Chạm "Quay lại" hoặc vuốt để quay lại khi muốn sửa câu trả lời.
- Trên điện thoại, mục Tôi giờ là một nút tròn trên thanh trên cùng, và thanh dưới cùng có ba thẻ.
- Trên điện thoại, khi chuyển thẻ, trang giờ sẽ mờ dần sang trang tiếp theo.
- Khi bạn đã đăng nhập, các trang món đồ cùng các trang Tôi, Cho mượn và Hàng chờ của tôi sẽ hiện mờ những gì bạn thấy lần trước trong lúc đang tải. Bản sao đó chỉ ở trên thiết bị của bạn và được xóa khi bạn đăng xuất.

**2026-11-06**
- Tiêu đề: Chat với bất kỳ thành viên nào
- Giờ bạn có thể nhắn tin cho bất kỳ thành viên nào từ hồ sơ của họ. Bạn và họ dùng chung một đoạn chat cho mọi việc.
- Yêu cầu, duyệt, giao nhận và trả đồ giờ hiện trong đoạn chat đó thành các thẻ mà bạn trả lời bằng một lần chạm.
- Bạn có thể chặn một thành viên từ hồ sơ của họ hoặc từ đoạn chat với họ, và báo cáo một tin nhắn.
- Một huy hiệu trên mục Tin nhắn cho biết có bao nhiêu đoạn chat cần bạn chú ý.

**2026-11-06**
- Tiêu đề: Vẻ ngoài gọn gàng hơn, và cài đặt ở chỗ mới
- Trang trông gọn gàng hơn, ít đường viền và khung hơn.
- Trang Cài đặt giờ đổi tên thành Cài đặt tài khoản. Mục Giao diện đã chuyển sang trang Tôi, hoặc menu mở từ tên của bạn trên máy tính.
- Trang Ngôn ngữ hiện tên mỗi ngôn ngữ bằng chính ngôn ngữ đó và bằng ngôn ngữ của bạn, và hỏi bạn trước khi chuyển.
- Trên điện thoại, nút "Quay lại" giờ đưa bạn về đúng chỗ bạn đã dừng trên trang.

**2026-11-04**
- Tiêu đề: Nơi gặp mặt, bản đồ và đồ gần bạn
- Giờ mỗi món đăng đều có nơi gặp mặt. Kéo bản đồ cho ghim nằm đúng chỗ, chạm "Dùng vị trí này", rồi thêm số nhà nếu cần. Người khác chỉ thấy khu vực ước chừng cho đến khi bạn duyệt yêu cầu của họ.
- Bản đồ hiển thị đồ theo khu vực ước chừng. Nếu bạn cho phép vị trí, bản đồ sẽ mở ở khu vực của bạn, và trang chủ có thêm hàng "Gần bạn" với các món đồ ở gần.
- Giờ trang chủ sẽ hỏi vị trí của bạn khi mở ra. Nếu bạn từ chối, mọi thứ khác vẫn dùng được. Vị trí của bạn chỉ ở trên thiết bị của bạn.
- Khi đã biết vị trí của bạn, danh sách kết quả sẽ mở theo thứ tự "Gần nhất", và mỗi thẻ cho biết món đồ cách bạn khoảng bao xa.
- Trên điện thoại, đăng đồ giờ đi từng câu hỏi một, cuối cùng có bước kiểm tra lại tất cả. Chạm "Quay lại" hoặc vuốt để quay lại khi muốn sửa câu trả lời.
- Bạn có thể hủy yêu cầu của mình cho đến khi nhận đồ.

**2026-11-04**
- Tiêu đề: Trang Cho mượn mới và hạn trả
- Có một trang Cho mượn mới. Trang này hiện những món sẵn sàng giao nhận, những món đang cho mượn và các tin đăng của bạn.
- Giờ bạn có thể chỉnh sửa tin đăng sau khi đã đăng, kể cả ảnh.
- Mỗi lượt mượn giờ đều có hạn trả. Người cho mượn đề xuất hạn trả khi duyệt yêu cầu, và người mượn chấp nhận hoặc đề xuất thời gian khác. Về sau, bên nào cũng có thể đề xuất thời gian mới.
- Giờ mỗi yêu cầu sẽ mở ra dưới dạng một cuộc trò chuyện, và bạn trả lời yêu cầu ngay trong đó. Bạn có thể gõ tin nhắn sau khi người cho mượn duyệt.
(Nguồn chuẩn: content/changelog.ts, được chép nguyên văn ngày 2026-10-31; gạch đầu dòng thứ ba được viết lại trong cùng ngày khi thiết kế hạn trả thay đổi. Không có gạch đầu dòng nào hứa rằng ai đó sẽ trả lời hay trả đồ đúng hạn. Nhãn “Sắp ra mắt” vẫn chưa được dùng.)

**2026-11-04**
- Tiêu đề: Đã vào giai đoạn alpha: cho mượn và mượn đồ thật sự
- Trang giờ đã ở giai đoạn alpha: đăng tin, yêu cầu, hàng chờ, tin nhắn, trả đồ và báo cáo đều đã thật sự hoạt động. Có thể vẫn còn vài chỗ chưa trơn tru.
- Đăng đồ dùng của bạn kèm ảnh. Thông tin vị trí được xóa khỏi ảnh trước khi tải lên.
- Người cho mượn giờ có thể duyệt, từ chối và giao nhận đồ, cũng như gỡ, đăng lại hoặc xóa tin đăng của mình.
- Trang Khám phá có bản đồ cho biết mỗi thành phố có bao nhiêu món đồ, và khi đăng đồ dùng, bạn chọn thành phố của mình trong danh sách.
- Bộ chuyển ngôn ngữ giờ mở ra một menu hoạt động giống nhau trên mọi thiết bị.
(Nguồn chuẩn cho năm gạch đầu dòng này và tiêu đề: content/changelog.ts, do 1号 viết ngày 2026-10-24; được chép nguyên văn vào đây. Gạch đầu dòng thứ ba đã được tách thành hai câu vào ngày 2026-10-24, rồi được thay vào ngày 2026-10-31 bằng “Lenders can now approve, decline and hand items over, and take down, relist or delete their listings.” Nhóm này chưa từng được công bố (nó ra mắt trong cùng lần phát hành với nhóm 2026-10-31), nên đã được sửa trước khi phát hành thay vì giữ lại như một phần lịch sử.)

**2026-10-23**
- Tiêu đề: Truy cập bản beta kín
- Trong giai đoạn beta kín, khách truy cập cần nhập mật khẩu truy cập rồi mới xem được trang.
- Trên mỗi thiết bị, bạn chỉ cần nhập một lần là dùng được trong một thời gian.
(Nhóm này là “Sắp ra mắt” cho đến khi trang mật khẩu được triển khai vào ngày 2026-10-23. Chữ “trong một thời gian” là có chủ ý: cookie được lưu trong 30 ngày, nhưng thời hạn chính xác không phải là lời hứa với người dùng. Nhãn “Sắp ra mắt” hiện không còn được nhóm nào dùng; hãy giữ lại chuỗi này, vì trang có thể hiển thị lại nó cho một nhóm chưa phát hành trong tương lai.)

**2026-10-22**
- Tiêu đề: Chế độ tối và tiếng Nhật
- Chọn giao diện Tự động, Sáng hoặc Tối bằng nút giao diện hoặc trong phần cài đặt của bạn.
- Trang giờ đã có thêm tiếng Nhật, nâng tổng số lên 12 ngôn ngữ.
- Trang không xuất hiện trên các công cụ tìm kiếm trong thời gian còn ở giai đoạn alpha.
- Trang “Kiểm tra email của bạn” giờ cho bạn biết email của chúng tôi được gửi từ địa chỉ nào.
- Khi bạn xóa tài khoản, giờ gõ DELETE bằng chữ toàn chiều rộng (full-width) cũng được.

**2026-10-20 (lần phát hành thứ hai)**
- Tiêu đề: Thêm ngôn ngữ và trang pháp lý
- Trang giờ đã có 11 ngôn ngữ, kèm bộ chuyển ngôn ngữ.
- Trang Điều khoản sử dụng và trang Chính sách quyền riêng tư giờ đã có ở mọi ngôn ngữ, dưới dạng bản dịch không chính thức từ bản tiếng Anh.
- Nút chọn ảnh cho tin đăng giờ hiển thị bằng ngôn ngữ của bạn.
- Giờ đây chúng tôi đếm lượt truy cập theo cách cơ bản và ẩn danh, không dùng cookie quảng cáo.

**2026-10-20 (lần phát hành đầu tiên)**
- Tiêu đề: Dành cho điện thoại
- Thanh điều hướng dưới cùng và thanh quay lại giúp bạn dùng trang trên điện thoại dễ hơn.
- Bạn có thể thêm trang vào màn hình chính như một ứng dụng.
- Biểu tượng mới và biểu tượng mới trên thẻ trình duyệt.
- Liên kết “Gửi góp ý” giúp bạn báo lỗi hoặc chia sẻ ý tưởng.
- Vài màn hình chào mừng ngắn giải thích cách trang hoạt động khi bạn đăng nhập lần đầu.
- Bạn có thể bật hoặc tắt rung khi chạm trong phần cài đặt của bạn.

**2026-10-19 (lần phát hành thứ hai)**
- Tiêu đề: Tên mới
- Trang đã có tên mới và nhãn pre-alpha.
- Giờ đây người mượn và người cho mượn đã có thể gửi tin nhắn cho nhau.
- Mật khẩu giờ cần có ít nhất 8 ký tự.
- Hình minh họa ở trang chủ và trang Khám phá được vẽ lại.

**2026-10-19 (lần phát hành đầu tiên)**
- Tiêu đề: Phiên bản đầu tiên
- Khám phá đồ dùng mà mọi người trong cộng đồng của bạn sẵn lòng cho mượn.
- Đăng đồ dùng của bạn để cho mượn miễn phí hoặc với một khoản phí nhỏ, kèm giá đền bù.
- Xếp hàng chờ món đồ bạn muốn mượn.
- Người cho mượn duyệt yêu cầu, và mỗi lượt mượn có cuộc trò chuyện riêng.
- Hồ sơ hiện tên hiển thị và thành phố.
- Bạn có thể báo cáo một món đồ hoặc một người.

(Quy tắc cho các lần phát hành trong cùng một ngày: code chỉ hiển thị ngày. Các nhãn “(lần phát hành đầu tiên)” và “(lần phát hành thứ hai)” ở trên là để người điều phối theo dõi, không thuộc nội dung trang. Hiển thị tiêu đề bên dưới ngày, để các nhóm trong cùng một ngày vẫn đúng thứ tự: mới nhất ở trên cùng.)
(Ghi chú của người dịch: “full-width” được giữ trong ngoặc vì người dùng tiếng Việt ít gặp khái niệm chữ toàn chiều rộng, thường xuất hiện khi gõ bằng bộ gõ tiếng Nhật, tiếng Trung hoặc tiếng Hàn. “Gửi góp ý” và “Kiểm tra email của bạn” được đặt trong ngoặc kép để người đọc nhận ra đó là tên liên kết và tên trang.)

---

## 27. Bảng chọn giao diện ở chân trang (thay cho bảng giao diện trên thanh đầu trang ở máy tính)

Nút giao diện trên thanh đầu trang ở máy tính và bảng chọn của nó đã được bỏ ngày 2026-11-01. Giờ đây giao diện được chọn trên trang Giao diện (mục 35) hoặc từ chân trang. Không có chuỗi mới: mọi chuỗi dưới đây đã có ở mục 24.

**Bảng chọn giao diện ở chân trang (một menu thả xuống, giống bảng chọn ngôn ngữ ở chân trang)**
- Nút hiển thị một biểu tượng (mặt trời / mặt trăng / màn hình máy tính, chỉ để trang trí), lựa chọn hiện tại (“Tự động”, “Sáng” hoặc “Tối”) và một mũi tên xuống (chevron).
- Tên dành cho công nghệ hỗ trợ của nút: Giao diện: {theme}  ({theme} = Tự động / Sáng / Tối, cùng các từ như các lựa chọn ở mục 24; ví dụ “Giao diện: Sáng”). Chữ hiển thị là lựa chọn hiện tại, và tên có chứa chữ đó (WCAG 2.5.3). Chuỗi này đã bị bỏ cùng nút trên thanh đầu trang và được khôi phục ngày 2026-11-01 cho bảng chọn ở chân trang; các bản dịch trước đó được khôi phục nguyên như cũ.
- Tiêu đề của menu: Giao diện
- Các lựa chọn: Tự động / Sáng / Tối, mỗi lựa chọn kèm mô tả một dòng ở mục 24. Lựa chọn đang được chọn được thể hiện bằng một dấu tích (chỉ để trang trí) và được thông báo qua vai trò radio.
(Nút cũ ở chân trang, nhấn để lần lượt chuyển qua ba giao diện, đã bị bỏ.)

**Các mục ở chân trang (chỉ đổi hình thức, không đổi câu chữ):** Điều khoản, Đăng ký, Có gì mới, Gửi góp ý, bảng chọn ngôn ngữ và bảng chọn giao diện đều là nút đơn giản, không gạch chân, với vùng chạm 44px.

## 28. Bản đồ trong trang Khám phá (giai đoạn 1)

Nguồn: docs/map-plan.md, đã được người dùng duyệt cho giai đoạn 1. Mục này bao gồm chín nội dung bắt buộc trong mục 11 của kế hoạch đó, cùng với bộ chọn và các trạng thái xung quanh. Các chuỗi ngắn, đứng độc lập; không dùng emoji. Mọi nội dung nghe có vẻ pháp lý đều được đánh dấu **needs review** (cần xem xét). Bản đồ chỉ hiển thị các thành phố (vòng tròn kèm số món đồ), không bao giờ hiển thị địa chỉ hay một ghim cho từng món đồ.

Cập nhật 2026-11-01: Khám phá đã được gộp vào trang chủ, nên nút chuyển Danh sách / Bản đồ và bản đồ nay nằm trên trang chủ.

Trạng thái: chỉ là nội dung chữ. Chưa có gì ở đây được đưa lên trang. Không gộp 28.2 vào mục 15 (trang quyền riêng tư) cho đến khi bản đồ ra mắt, vì trang quyền riêng tư chỉ được mô tả những gì trang thực sự làm.

### 28.1 Các chuỗi giao diện

**Nút chuyển Danh sách / Bản đồ**
- Tên dành cho công nghệ hỗ trợ (accessible name) của nút chuyển (danh sách thẻ, tab list): Chế độ xem
- Thẻ 1: Danh sách
- Thẻ 2: Bản đồ
(Thẻ Danh sách vẫn là chế độ xem mặc định và là phương án thay thế dạng văn bản cho bản đồ.)
(Từ 2026-11-01, nút chuyển luôn nằm ở đầu trang chủ, cả khi hiện các hàng món đồ lẫn khi hiện kết quả. Mỗi thẻ có một biểu tượng Lucide chỉ để trang trí (List, Map; aria-hidden). Một ngoại lệ: cho đến khi supabase/22 được áp dụng, sẽ không có nút chuyển dưới Miễn phí hay Có thể mượn. Lựa chọn được giữ trong địa chỉ (?view=map), nhưng việc chuyển không thêm một bước vào lịch sử trình duyệt.)

**Bản đồ**
- Tên dành cho công nghệ hỗ trợ của vùng bản đồ (aria-label): Bản đồ các thành phố có món đồ để mượn
- Dòng hướng dẫn dưới bản đồ: Bản đồ hiển thị thành phố, không hiển thị địa chỉ. Mỗi vòng tròn cho biết số món đồ được chia sẻ ở thành phố đó.
- Chỉ dẫn tới phiên bản dạng văn bản: Dùng thẻ Danh sách để xem dạng văn bản.
- Đang tải: Đang tải bản đồ...
- Lỗi (WebGL, script hoặc ô bản đồ không tải được; vẫn hiển thị danh sách bên dưới): Không tải được bản đồ. Hãy dùng danh sách thay thế.
- Trống (chưa thành phố nào có món đồ): Chưa có món đồ nào trên bản đồ.
- Trống cho một khu vực (chế độ xem danh sách, sau khi lọc theo một thành phố): Chưa có món đồ nào ở khu vực này.
(Hai dòng trống khác nhau là có chủ ý: dòng đầu nói về toàn bộ bản đồ, dòng sau nói về một thành phố.)

**Danh sách “Món đồ theo khu vực” (liên kết thật, dưới bản đồ, cũng hiển thị khi bản đồ không tải được)**
- Tiêu đề: Món đồ theo khu vực
- Nội dung liên kết cho mỗi thành phố (số nhiều: tiếng Việt chỉ có dạng other):
  - other: {area}: {count} món đồ
- {area} là tên thành phố như được lưu; không dịch. Mỗi liên kết dẫn tới danh sách món đồ đã được lọc theo thành phố đó.

**Dòng đếm phía trên danh sách khi đã chọn một thành phố (được đọc lên khi thay đổi)**
- Khi hiển thị tất cả món đồ của thành phố: dùng chính dòng “{area}: {count} món đồ” ở trên.
- Khi thành phố có nhiều món đồ hơn số danh sách hiển thị (mới, 2026-11-01; số nhiều theo {count}, tức tổng số; {shown} là số món được liệt kê, mới nhất trước; tiếng Việt chỉ có dạng other):
  - other: {area}: {shown} món mới nhất trong tổng số {count} món đồ
- Tên dành cho công nghệ hỗ trợ của liên kết: chính là chữ hiển thị, không có nhãn riêng.

**Bộ chọn thành phố (biểu mẫu đăng đồ; thay cho ô nhập tự do “Khu vực nhận đồ”)**
- Nhãn: Thành phố
- Chữ gợi ý (placeholder) khi đóng: Chọn thành phố của bạn
- Chữ gợi ý trong ô tìm kiếm khi mở: Tìm thành phố
- Không có kết quả: Không tìm thấy thành phố nào. Hãy thử cách viết khác.
- Mẫu lựa chọn, có vùng (ví dụ “Portland, Oregon, United States”): {city}, {region}, {country}
- Mẫu lựa chọn, không có vùng (ví dụ “Singapore, Singapore”; chỉ dùng khi nơi đó không có tên vùng trong dữ liệu, nên phần trống và dấu phẩy đi kèm không bao giờ hiện ra): {city}, {country}
- Dòng hướng dẫn dưới bộ chọn: Chúng tôi chỉ lưu thành phố bạn chọn, không bao giờ lưu số nhà hay tên đường của bạn.
- Lỗi khi chưa chọn gì: Vui lòng chọn một thành phố.

**Phương án dự phòng khi chưa chọn nơi nào hoặc thị trấn không có trong danh sách**
- Lựa chọn ở cuối danh sách: Thành phố của tôi không có trong danh sách
- Nhãn ô văn bản sau khi chọn lựa chọn đó: Thành phố của bạn
- Chữ hướng dẫn của ô: Thành phố này sẽ hiện trên tin đăng của bạn nhưng không hiện trên bản đồ.
(Các tin đăng hiện có với thành phố nhập tự do chỉ xuất hiện trong danh sách, không xuất hiện trên bản đồ, cho đến khi chủ tin đăng chọn một thành phố. Không cần thêm chuỗi nào cho việc đó.)

**Nhãn các nút điều khiển bản đồ (truyền cho MapLibre qua tùy chọn `locale`, nên chúng theo ngôn ngữ của trang)**
Đã đối chiếu với maplibre-gl 6.13.0 đang được cài: thư viện nhận một đối tượng `locale` với các mã (id) dưới đây, và đặt aria-label của canvas từ `Map.Title`. Chỉ các nút điều khiển chúng tôi hiển thị mới cần chuỗi.
- NavigationControl.ZoomIn: Phóng to
- NavigationControl.ZoomOut: Thu nhỏ
- Map.Title (tên dành cho công nghệ hỗ trợ của canvas): Bản đồ
- AttributionControl.ToggleAttribution: Hiện nguồn bản đồ
- AttributionControl.MapFeedback: không dùng (ẩn liên kết này; liên kết này trỏ tới trang góp ý của chính thư viện, không phải của chúng tôi)
- NavigationControl.ResetBearing: không cần (tính năng xoay bị tắt vì đây là bản đồ thành phố); nếu nút la bàn được hiển thị, dùng: Đặt lại hướng bắc
- Không cần, trừ khi được bật sau này: toàn màn hình (fullscreen), định vị (geolocate; không dùng: nút Gần tôi của chúng tôi đã làm việc này; thay đổi ngày 2026-11-03, lý do cũ "chúng tôi không xin vị trí" không còn đúng nữa), quả địa cầu (globe), địa hình (terrain), thước tỷ lệ (scale), chữ hướng dẫn cử chỉ (cooperative-gestures).
(Hai nhãn phóng to / thu nhỏ dùng lại chính chữ tiếng Anh của thư viện, nên bản dịch là từ thông thường cho “zoom in” / “zoom out”.)
**“Bản đồ các thành phố có món đồ để mượn” có thể làm nhãn của canvas được không?** Được, nhưng khi đó trang sẽ đọc cùng một cái tên dài hai lần (vùng chứa và canvas bên trong nó). Đề xuất: giữ “Bản đồ các thành phố có món đồ để mượn” trên vùng chứa (region) và dùng chữ ngắn “Bản đồ” cho canvas (Map.Title). “Bản đồ” trùng với chữ trên thẻ Bản đồ, nên chỉ là một mục trong từ điển.

**Ghi công và nguồn dữ liệu**
- Nút ghi công trên bản đồ và dòng ghi công dưới bản đồ: OpenFreeMap, © OpenMapTiles, © OpenStreetMap contributors
  - Câu chữ nào được dùng và vì sao: trang chủ của OpenFreeMap nói rằng bắt buộc phải ghi công, còn trang điều khoản của dịch vụ này ghi “none specified” (không quy định). Kế hoạch làm theo trang chặt chẽ hơn. Dòng này nêu tên cả ba (OpenFreeMap, OpenMapTiles, OpenStreetMap), kèm các ký hiệu © mà giấy phép của OpenMapTiles và OpenStreetMap yêu cầu. MapLibre tự thêm nút ghi công của mình từ tệp style; nút đó phải luôn hiển thị và chữ trong đó nên khớp với dòng này. [TO CONFIRM: chuỗi ghi công chính xác trong tệp style JSON mà 1号 dùng; nếu khác, tệp style JSON được ưu tiên. NEEDS REVIEW.]
- Ghi công cho dữ liệu thành phố ở chân trang hoặc trang Giới thiệu: Dữ liệu thành phố từ GeoNames, theo giấy phép CC BY 4.0.
  (Gắn liên kết cho tên GeoNames tới geonames.org và cho “CC BY 4.0” tới trang giấy phép; đích của liên kết thuộc về code, không phải nội dung chữ.)

### 28.2 Nội dung cho trang quyền riêng tư (gộp vào mục 15 khi bản đồ ra mắt)

Tất cả các dòng dưới đây đều **needs review** (cần luật sư xem xét). Các dòng này mô tả kế hoạch, không phải code đã phát hành. Hai dòng đầu là đúng những dòng được đề xuất trong kế hoạch; các dòng còn lại được soạn dựa trên mục 2 và mục 11 của kế hoạch.

**Trong phần “Chúng tôi thu thập gì”, thay “khu vực nhận đồ” trong mục Tin đăng bằng:** thành phố Quý vị chọn làm nơi nhận đồ (chọn từ một danh sách công khai các thành phố).
(Nội dung hiện tại ở mục 15: “Tin đăng: tiêu đề, mô tả, loại đồ, tình trạng, khu vực nhận đồ, các mức giá Quý vị đặt...”. Mục “thành phố hoặc khu vực” trong hồ sơ không thay đổi: đó là một trường hồ sơ nhập tự do và không được dùng cho bản đồ.)

**Mục con mới “Vị trí và bản đồ” (NEEDS REVIEW)**

Những gì chúng tôi lưu về vị trí
- Mỗi tin đăng được liên kết với một thành phố trong một danh sách công khai các thành phố. Chúng tôi không lưu địa chỉ cụ thể (số nhà, tên đường), vị trí GPS hay vị trí thiết bị của Quý vị.
- Chúng tôi không bao giờ yêu cầu trình duyệt của Quý vị cung cấp vị trí của Quý vị.
- Tọa độ duy nhất trong cơ sở dữ liệu của chúng tôi là điểm trung tâm của các thành phố trong danh sách đó. Không có thông tin nào về nơi một khách truy cập đang ở.
- Bản đồ hiển thị một vòng tròn cho mỗi thành phố, kèm số món đồ. Bản đồ không bao giờ hiển thị một ghim cho từng món đồ hay cho một người.

Bản đồ
- Khi Quý vị mở thẻ Bản đồ, trình duyệt của Quý vị tải các ô bản đồ (map tiles) từ OpenFreeMap. Dịch vụ đó có thể thấy địa chỉ IP của Quý vị, loại trình duyệt của Quý vị, trang Quý vị truy cập ngay trước đó, và phần bản đồ Quý vị đang xem. Chúng tôi không gửi cho dịch vụ đó dữ liệu tài khoản hay dữ liệu tin đăng của Quý vị. Xem điều khoản của dịch vụ này tại openfreemap.org.
- Ô bản đồ chỉ được tải khi Quý vị mở thẻ Bản đồ, không phải khi trang được tải. [Checked by 1号 on 2026-11-01: ở chế độ xem Danh sách của trang chủ, không có máy chủ bản đồ nào được liên hệ khi trang tải; ô bản đồ chỉ được yêu cầu sau khi mở Bản đồ.]
- OpenFreeMap dùng một mạng phân phối nội dung (Cloudflare) để cung cấp ô bản đồ, nên yêu cầu của Quý vị có thể đi qua mạng này. [TO CONFIRM: vai trò của Cloudflare và nơi các yêu cầu được xử lý; chúng tôi không biết OpenFreeMap hoặc Cloudflare lưu giữ địa chỉ IP như thế nào. NEEDS REVIEW.]
- Nếu Quý vị không mở thẻ Bản đồ, sẽ không có yêu cầu bản đồ nào được gửi đi. Thẻ Danh sách hiển thị cùng các món đồ đó dưới dạng văn bản.
- Dịch vụ bản đồ: dịch vụ này do một bên thứ ba vận hành, không kèm bảo đảm về dịch vụ. Nếu dịch vụ không hoạt động, bản đồ sẽ không tải được và Quý vị có thể dùng danh sách thay thế.

Cookie và bản đồ
- [TO CONFIRM: máy chủ bản đồ có thiết lập cookie nào hay không. Chúng tôi không biết có cookie nào như vậy. Điều này phải được kiểm tra bằng bảng mạng (network panel) và ghi vào phần “Phân tích truy cập và cookie” trước khi ra mắt. NEEDS REVIEW.]

Ghi công
- Dữ liệu thành phố lấy từ GeoNames và được cấp phép theo CC BY 4.0. Dữ liệu bản đồ lấy từ những người đóng góp cho OpenStreetMap và từ OpenMapTiles, do OpenFreeMap cung cấp.

Các câu hỏi về bản đồ hoặc về dữ liệu vị trí của Quý vị: [contact email]. [NEEDS REVIEW]

**Thay đổi ở các dòng quyền riêng tư hiện có khi bản đồ ra mắt (NEEDS REVIEW)**
- Trong phần “Chia sẻ” (đoạn nêu tên Resend và các nhà cung cấp dịch vụ lưu trữ web), thêm OpenFreeMap là một bên nhận địa chỉ IP của khách truy cập khi thẻ Bản đồ được mở. Không thêm OpenFreeMap vào danh sách các bên xử lý nhận dữ liệu tài khoản: OpenFreeMap không nhận dữ liệu tài khoản nào.
- Câu “Đây không phải là cookie và không được gửi cho chúng tôi.” (bộ nhớ cục bộ) giữ nguyên. Nếu bản đồ hoặc chế độ xem danh sách ghi nhớ thẻ được mở lần cuối trong bộ nhớ cục bộ, hãy thêm điều đó vào câu này; việc này không có trong kế hoạch, nên ở đây không viết chuỗi nào.
- Điều khoản (mục 8) không cần thay đổi gì cho bản đồ; không thêm lời hứa nào về bản đồ vào đó.

### 28.3 Ghi chú cho 7号 (người dịch)

Giữ đúng như bản gốc (không dịch, không phiên âm, không bản địa hóa):
- Tên dịch vụ và tên nguồn dữ liệu: OpenFreeMap, OpenMapTiles, OpenStreetMap, GeoNames, Cloudflare, CC BY 4.0, openfreemap.org, geonames.org.
- Các ký hiệu © và toàn bộ dòng “OpenFreeMap, © OpenMapTiles, © OpenStreetMap contributors”: đây là dòng ghi công theo giấy phép. Chỉ được dịch chữ “contributors” nếu quy ước pháp lý ở địa phương yêu cầu; nếu không chắc, giữ nguyên cả dòng bằng tiếng Anh và không thêm gì. [NEEDS REVIEW]
- Biến giữ chỗ: {area}, {count}, {city}, {region}, {country}, và chuỗi nguyên văn [contact email]. Tên thành phố, vùng và quốc gia bên trong {city}, {region}, {area} đến từ dữ liệu, nên không có trong từ điển.

Dịch bình thường: nhãn các thẻ (List, Map), tất cả các chuỗi khác trong 28.1, và các nội dung quyền riêng tư trong 28.2 (các dòng quyền riêng tư cũng cần luật sư xem xét ở từng ngôn ngữ). Số nhiều: “{area}: {count} item / items” cần các dạng số nhiều của từng ngôn ngữ, như ở mục 23.
Số lượng dấu đánh dấu sẽ thay đổi khi mục này được sao chép sang: các tài liệu nội dung sẽ có thêm các dấu [TO CONFIRM] và [NEEDS REVIEW] được viết ở trên. Sao chép chúng nguyên trạng; báo lại số lượng mới cho tôi.

## 29. Các chuỗi có trong code nhưng chưa có trong file này (chờ rà soát)

Được liệt kê từ danh sách khóa (key) của người lập trình (80 khóa mới; 73 khóa chưa có trong file này, 7 khóa đã có). Các chuỗi được chép đúng như trong code, để từ điển và file này khớp nhau. Các chuỗi này CHƯA được rà soát nội dung: các ghi chú bên dưới là lần đọc đầu tiên của tôi, và mọi điểm tôi nêu ra vẫn giữ nguyên trong code cho đến khi tôi có ý kiến khác. Chỗ nào một chuỗi nhắc lại một quy tắc trong SQL thì có ghi tên tệp. Không có câu chữ pháp lý nào được tự đặt ra ở đây.

(Ghi chú của người dịch: trong bản tiếng Việt, mỗi chuỗi ở 29.1 được chép nguyên văn từ i18n/messages/vi.json, với Lanaut thay cho {site}; chuỗi có số nhiều dùng dạng other.)

### 29.1 Các chuỗi theo nhóm chức năng

**Lượt mượn và yêu cầu (phía người mượn)**
- Bạn đã gửi yêu cầu mượn món này rồi.
- Người này đã gửi yêu cầu mượn món đồ rồi. Hãy trả lời yêu cầu của họ thay vì bỏ qua.
- Đã có người xếp hàng chờ món này. Hãy xếp hàng thay vì gửi yêu cầu.
- Bạn đã ở trong hàng chờ của món này rồi.
- Món đồ này hiện không có sẵn.
- Thao tác này chưa khả dụng. Vui lòng thử lại sau.
- Không gửi được yêu cầu của bạn. Vui lòng thử lại.
- Bạn có 10 yêu cầu đang mở. Hãy chờ một vài phản hồi trước khi gửi thêm.  (supabase/13: 10 yêu cầu đang mở)
- Bạn đã yêu cầu mượn món này quá nhiều lần. Vui lòng thử lại sau vài ngày.  (supabase/13: 3 yêu cầu cho mỗi món đồ trong 7 ngày)
- Đã gửi yêu cầu ngày {date}
- Đã dành
- Đã dành ngày {date}

**Lượt mượn và yêu cầu (phía người cho mượn; từ ngày 2026-10-31, thẻ yêu cầu nằm trong cuộc trò chuyện của lượt mượn, xem mục 30.5)**
- {name} muốn mượn {item}.
- Duyệt
- Từ chối
- Từ chối yêu cầu này?
- {name} sẽ thấy rằng bạn đã từ chối.
- Đã từ chối yêu cầu.
- Đã duyệt. Giờ bạn có thể nhắn tin cho {name} về việc giao nhận.
- Hãy thống nhất hạn trả ở phía trên, và thời gian, địa điểm giao nhận trong tin nhắn bên dưới. Khi họ đã nhận được đồ, hãy đánh dấu là đã giao nhận.  (từ ngày 2026-10-31; dòng trước đó, “Agree a handoff time and place in Messages...”, đã bị bỏ)
- Đánh dấu là đã giao nhận
- Đánh dấu là đã giao nhận?
- Hãy làm bước này khi {name} đã nhận được món đồ. Khi món đồ được trả về, hãy kiểm tra nó trong mục Đang cho mượn.
- Đã đánh dấu là đã giao nhận.
- Hủy lượt mượn
- Hủy lượt mượn này?
- {name} sẽ thấy rằng lượt mượn đã bị hủy, và món đồ của bạn lại có sẵn.
- Đã hủy lượt mượn.
- Món đồ này đã bị gỡ hoặc đang được cho mượn. Hãy đăng lại, hoặc từ chối yêu cầu.
- Bạn có thể báo hư hỏng kể từ một giờ sau khi giao nhận.  (supabase/13: damage_too_soon, 1 giờ)

**Hàng chờ**
- {item} đang được dành cho {name}, người tiếp theo trong hàng.
- Nếu họ không phản hồi, bạn có thể bỏ qua họ và dành món đồ cho người tiếp theo.
- Bỏ qua lượt này?
- {name} sẽ mất lượt này, và món đồ sẽ được dành cho người tiếp theo trong hàng.
- Đã bỏ qua. Món đồ sẽ được dành cho người tiếp theo trong hàng.
- Bạn có thể ở trong tối đa 20 hàng chờ cùng lúc.  (supabase/14: 20 lượt xếp hàng đang hoạt động)
- Không cập nhật được hàng chờ của bạn. Vui lòng thử lại.

**Tin đăng của bạn**
- Đã đăng
- Đã gỡ
- Gỡ tin
- Đã gỡ: {title}.
- Chỉ bạn mới thấy các tin đăng đã gỡ. Bạn có thể đăng lại chúng bất cứ lúc nào.
- Đăng lại
- Đã đăng lại: {title}.
- Xóa tin đăng này
- Xóa tin đăng này?
- Thao tác này sẽ xóa {title} cùng ảnh của nó, và những ai đang xếp hàng chờ món này sẽ mất chỗ. Không thể hoàn tác. Nếu chỉ muốn tạm ngưng, hãy gỡ tin.
- Đã xóa: {title}.
- Không xóa được tin đăng. Vui lòng thử lại.
- Món đồ này đang có yêu cầu hoặc lượt mượn chưa kết thúc. Hãy trả lời hoặc hoàn tất trước, hoặc gỡ tin đăng thay vì xóa.
- Món đồ này đang được cho mượn. Hãy hoàn tất lượt mượn trước.
- Xem tin đăng của bạn
- Không đăng được tin của bạn. Vui lòng thử lại.
- Tin đăng của bạn đã được lưu nhưng chưa công khai.
- Tin đăng của bạn đã được lưu nhưng chưa công khai: {count} ảnh không tải lên được.
- Bạn có thể có tối đa 25 tin đăng đang hiển thị. Hãy gỡ bớt một tin trước.  (supabase/11: 25 tin đang hiển thị)
- Bạn đã đạt mức 60 tin đăng. Hãy xóa bớt một tin trước.  (supabase/11: tổng cộng 60 tin)
- Bạn đã thêm nhiều tin đăng trong một giờ qua. Vui lòng thử lại sau.  (supabase/11: 10 tin mỗi giờ)

**Ảnh**
- Vui lòng thêm ít nhất một ảnh.  (lỗi hiển thị dưới ô Ảnh; giờ đây mỗi tin đăng cần ít nhất 1 ảnh)
- Đang chuẩn bị ảnh…
- Đang tải lên ảnh {n} trên {total}…
- Đang đăng…
- Mỗi ảnh tối đa 25 MB. Vui lòng chọn ảnh nhỏ hơn.  (components/listing/photos.ts: giới hạn kích thước ảnh đầu vào)
- Chúng tôi không đọc được một trong các ảnh của bạn. Vui lòng thử ảnh JPEG, PNG hoặc WebP.
- Bạn đã đạt giới hạn số ảnh. Hãy xóa một tin đăng bạn không cần nữa, rồi thử lại.  (supabase/12: 150 ảnh)

**Tin nhắn và báo cáo**
- Cuộc trò chuyện này đã đạt giới hạn số tin nhắn.  (supabase/13: 300 tin nhắn mỗi cuộc trò chuyện)
- Bạn đã gửi nhiều tin nhắn trong một giờ qua. Vui lòng chờ một chút rồi thử lại.  (supabase/13: 30 tin nhắn mỗi giờ)
- Không gửi được báo cáo của bạn. Vui lòng thử lại.
- Bạn đã báo cáo mục này rồi. Cảm ơn bạn, chúng tôi sẽ xem xét.  (supabase/13: mỗi người chỉ có một báo cáo đang mở cho mỗi đối tượng)
- Hôm nay bạn đã gửi nhiều báo cáo. Vui lòng thử lại vào ngày mai.  (supabase/13: 10 báo cáo mỗi ngày)

**Tài khoản đã xóa (hiển thị khi người kia đã xóa tài khoản của họ)**
- (món đồ đã bị xóa)
- {item} với tài khoản đã xóa
- Tài khoản đã xóa về {item}
- Một tài khoản đã xóa muốn mượn {item}.
- {item} đang được dành cho một tài khoản đã xóa, người tiếp theo trong hàng.
- {item}, do một <b>tài khoản đã xóa</b> mượn. Kiểm tra món đồ rồi cho chúng tôi biết. Bước này sẽ kết thúc lượt mượn.
- Đã duyệt.  (lời xác nhận khi tài khoản của người kia đã bị xóa: phiên bản không có tên của “Đã duyệt. Giờ bạn có thể nhắn tin cho {name} về việc giao nhận.”)
- Yêu cầu sẽ được đánh dấu là đã từ chối.  (phiên bản không có tên của “{name} sẽ thấy rằng bạn đã từ chối.”)
- Hãy làm bước này khi món đồ đã được giao nhận. Khi món đồ được trả về, hãy kiểm tra nó trong mục Đang cho mượn.  (phiên bản không có tên của “Hãy làm bước này khi {name} đã nhận được món đồ...”)
- Lượt mượn sẽ bị hủy, và món đồ của bạn lại có sẵn.  (phiên bản không có tên của “{name} sẽ thấy rằng lượt mượn đã bị hủy...”)
- Lượt này sẽ bị bỏ qua, và món đồ sẽ được dành cho người tiếp theo trong hàng.  (phiên bản không có tên của “{name} sẽ mất lượt này...”)
(Bản thân nhãn “Tài khoản đã xóa” đã có ở mục 16 và 17.6. Mười một chuỗi này (sáu chuỗi gọi tên tài khoản đã xóa, năm chuỗi là phiên bản không có tên của các dòng dành cho người cho mượn trong components/incoming-requests.tsx) dùng cùng cách gọi đó trong câu đầy đủ, nên có thể điều chỉnh trật tự từ theo từng ngôn ngữ. “<b>...</b>” là thẻ định dạng: hãy giữ nó trong bản dịch, bao quanh đúng những từ tương ứng.)

**Toàn trang (câu chữ về alpha)**
- {site} là dự án phi lợi nhuận và vẫn đang ở giai đoạn alpha. Dưới đây là những gì chúng tôi đã thay đổi cho đến nay.
- {site} đang ở giai đoạn alpha, nên góp ý của bạn thật sự rất có ích. Hãy cho chúng tôi biết chỗ nào bị lỗi, khó hiểu hoặc còn thiếu.
(Từ chỉ giai đoạn trong code nay là “alpha”; file này đã dùng alpha ở các mục 1, 18, 19 và 20. Phần giới thiệu của mục 26 và một dòng nhật ký thay đổi đã được cập nhật cho khớp; dòng nhật ký cũ hơn “có nhãn pre-alpha” mô tả lần phát hành ngày 2026-10-19 và được giữ nguyên như một phần lịch sử.)

### 29.2 Lần đọc đầu tiên: các điểm cần thống nhất (chưa thay đổi gì trong code)
- “Take down” / “Taken down” (Gỡ tin / Đã gỡ) là từ dùng cho việc ẩn một tin đăng. Dùng thống nhất ở mọi nơi (không trộn với “hide” hay “unlist”, tức “ẩn” hay “bỏ đăng”); thao tác “Relist” (Đăng lại) là ngược lại của nó.
- “Offered” (Đã dành) không có tân ngữ. Đây là nhãn cho một trạng thái trong hàng chờ. Cần kiểm tra để chắc rằng nhãn này đọc rõ nghĩa khi đứng cạnh “Offered {date}” (Đã dành ngày {date}).
- Các thông báo giới hạn dùng “a lot of” (nhiều) thay vì nêu con số cho các giới hạn tần suất (số tin đăng mỗi giờ, số tin nhắn mỗi giờ, số báo cáo mỗi ngày). Như vậy là ổn: các con số có thể thay đổi trong SQL mà không cần sửa nội dung chữ. Ở những chỗ code có hiển thị con số (10 yêu cầu đang mở, 25 tin đăng đang hiển thị, 60 tin đăng, 20 hàng chờ, 25 MB), các con số đó phải khớp với SQL. Nếu một giới hạn thay đổi trong SQL, hãy sửa cả chuỗi chữ.
- “Couldn't ... Please try again.” (Không ... được. Vui lòng thử lại.) là kiểu thông báo lỗi chung và khớp với phần còn lại của trang.
- Chính tả: ngày 2026-10-24 đã quyết định dùng “handoff” ở mọi nơi (không có gạch nối); “handed off” được giữ cho trạng thái. Ba dòng từng viết “hand-off” (các cảnh báo lượt mượn đang mở ở 17.7, câu về việc xóa tài khoản ở mục 15) đã được sửa. (Ghi chú của người dịch: trong tiếng Việt, cả hai đều là “giao nhận” / “đã giao nhận”, nên không có gì thay đổi về chính tả.)

### 29.3 Giới hạn sử dụng hợp lý (DRAFT, needs review; for the terms or an FAQ, not for content/legal) (BẢN NHÁP, cần xem xét; dùng cho điều khoản hoặc phần hỏi đáp, không dùng cho content/legal)
Để giữ cho trang công bằng và ngăn chặn hành vi lạm dụng, chúng tôi giới hạn số lượng việc mà một người có thể làm trong một khoảng thời gian ngắn, chẳng hạn như số tin đăng, yêu cầu, tin nhắn hoặc báo cáo mà người đó có thể gửi. Các giới hạn này có thể thay đổi, và chúng tôi có thể gỡ nội dung hoặc hạn chế tài khoản lạm dụng trang.
(Phương án thứ hai, ngắn hơn, cho phần hỏi đáp: Để mọi thứ công bằng, mỗi người đều có giới hạn về số tin đăng, yêu cầu, tin nhắn và báo cáo có thể tạo cùng lúc hoặc trong một khoảng thời gian ngắn. Nếu bạn chạm tới một giới hạn, hãy chờ một lúc rồi thử lại.)
[NEEDS REVIEW: câu chữ pháp lý, nhất là câu “chúng tôi có thể gỡ nội dung hoặc hạn chế tài khoản”. Bản thân các giới hạn nằm trong supabase/11, 12, 13 và 14, chưa tệp nào trong số đó được chạy. Không đưa con số chính xác vào điều khoản; các con số này có thể thay đổi.]

## 30. Cho mượn, hạn trả, sửa tin đăng và thẻ yêu cầu (vòng giao diện ngày 2026-10-31)

Được viết từ 64 chuỗi mới và 7 chuỗi bị bỏ mà 1号 đã liệt kê (g-keys.txt; sau đó, ngày 2026-10-31, 1号 đã áp dụng các đề xuất sửa câu chữ của tôi, h-keys.txt, và mục này giờ thể hiện câu chữ cuối cùng trong code) và từ việc đọc code (chỉ đọc: app/[locale]/lending/, app/[locale]/item/[id]/edit/, components/incoming-requests.tsx, components/request-form.tsx, components/list-form.tsx, components/borrowing/shared.ts, components/listing/shared.ts, components/messages/thread-view.tsx). Mọi chuỗi bên dưới đều được chép từ code. Không còn gì ở đây phải chờ thay đổi nữa. Về tiền: không có gì ở đây nhận hay giữ một khoản thanh toán, và không dòng nào hứa rằng ai đó sẽ trả lời, giao đồ hay trả đồ đúng hạn.

(Ghi chú của người dịch: trong bản tiếng Việt, mọi chuỗi giao diện ở mục này được chép nguyên văn từ i18n/messages/vi.json; chuỗi có số nhiều chỉ có dạng other, vì từ điển tiếng Việt chỉ dùng dạng này.)

### 30.1 Trang Cho mượn (/lending, chỉ khi đã đăng nhập)

“List” giờ đổi thành “Lending” (Cho mượn). Đây là thẻ của người cho mượn: những món sẵn sàng giao nhận, những món đang cho mượn, và các tin đăng của chính người đó.

**Tiêu đề trang, tiêu đề trên thẻ trình duyệt, liên kết trên thanh đầu trang, thẻ trên thanh dưới cùng:** Cho mượn
**Tiêu đề phụ:** Những món bạn đang cho mượn và tin đăng của bạn.
**Nút (mở biểu mẫu đăng đồ, 30.2):** Đăng đồ của bạn
**Tiêu đề nhóm, đã duyệt và đang chờ giao nhận:** Sẵn sàng giao nhận
**Tiêu đề nhóm, đã giao nhận:** Đang cho mượn
**Dòng ngắn khi không có món nào đang được mượn (hiện dưới “Đang cho mượn” khi có món sẵn sàng giao nhận):** Hiện không có món đồ nào của bạn đang được mượn.
**Trạng thái trống (không có món nào sẵn sàng và không có món nào đang được mượn):** Hiện không có món đồ nào của bạn đang được cho mượn. Để cho mượn đồ, hãy nhấn nút “Đăng đồ của bạn”.
(Bên dưới các nhóm này, trang hiển thị “tin đăng của bạn” từ khối My listings hiện có; các chuỗi của khối này nằm ở mục 29.1, nhóm “Tin đăng của bạn”.)

**Thẻ cho một lượt mượn sẵn sàng giao nhận**
- Tiêu đề thẻ có tên: {item}, cho {name} mượn
- Tiêu đề thẻ, tài khoản của người mượn đã bị xóa: {item}, cho một tài khoản đã xóa mượn
- Dòng hạn trả: một trong ba dòng ở 30.4 (Chưa thống nhất hạn trả / Hạn trả được đề xuất: {date} (chưa thống nhất) / Hạn trả đã thống nhất: {date})
- Gợi ý: Hãy thống nhất hạn trả và việc giao nhận trong mục Tin nhắn, rồi đánh dấu là đã giao nhận tại đó.
- Nút (đến cuộc trò chuyện của lượt mượn, 30.5): Mở yêu cầu
(“{item}, cho {name} mượn”: {name} là liên kết tới hồ sơ của người mượn. Ngày được hiển thị kèm chữ viết tắt của múi giờ, ví dụ “Nov 7, 2026, 5:00 PM EST” trong bản tiếng Anh.)

**Mục trong trang “Tôi” (điện thoại) và liên kết trong hồ sơ**
- Tiêu đề: Cho mượn
- Dòng phụ: Tin đăng của bạn và những món bạn đang cho mượn

### 30.2 Trang biểu mẫu đăng đồ (/lending/new)

Biểu mẫu và chữ trên trang không thay đổi (mục 4: tiêu đề “Đăng đồ của bạn”, phần giới thiệu, câu trấn an, chữ hướng dẫn cho các ô). Chỉ có địa chỉ đổi từ /list thành /lending/new; /list chuyển hướng về đây. Trên điện thoại, thanh quay lại đưa về trang Cho mượn.

### 30.3 Sửa tin đăng (/item/{id}/edit, chỉ chủ tin đăng)

Chủ của một tin đăng thấy “Sửa tin đăng” trên trang món đồ thay cho nút gửi yêu cầu. Liên kết này mở cùng biểu mẫu như ở 30.2, đã điền sẵn.

**Liên kết trên trang món đồ và tiêu đề trang (h1, thẻ trình duyệt, thanh quay lại):** Sửa tin đăng
**Nút trên mỗi thẻ trong My listings (trang Cho mượn):** Sửa
**Khối ảnh, nhãn danh sách cho trình đọc màn hình:** Ảnh của tin đăng này
**Nút bỏ một ảnh được giữ lại (chỉ có biểu tượng; nhãn cho trình đọc màn hình):** Bỏ ảnh {n}
**Dòng dưới các ảnh được giữ lại (số nhiều: tiếng Việt chỉ có dạng other):**
- other: Giữ lại {count} ảnh. Ảnh mới sẽ được thêm vào sau các ảnh này.
**Khi mọi ảnh được giữ lại đều đã bị bỏ:** Không giữ lại ảnh nào. Hãy thêm ít nhất một ảnh bên dưới.
**Nhãn ô trạng thái hiển thị và tên nhóm nút chọn:** Trạng thái hiển thị
(Các lựa chọn là “Đã đăng” và “Đã gỡ” hiện có, kèm chữ hướng dẫn hiện có “Chỉ bạn mới thấy các tin đăng đã gỡ. Bạn có thể đăng lại chúng bất cứ lúc nào.”)
**Khi món đồ đang được cho mượn (thay cho các lựa chọn):** Món đồ này đang được cho mượn, nên bạn không thể gỡ tin cho đến khi lượt mượn kết thúc. Bạn vẫn có thể thay đổi các thông tin khác.
(Thay đổi ngày 2026-10-31: câu trước đây “...it stays on loan until the loan is finished” nói một ý hai lần và không nói người dùng không thể làm gì.)
**Sau khi lưu:** Đã lưu thay đổi.
**Liên kết sau khi lưu:** Quay lại tin đăng của bạn
**Không thể đăng lại vì tin đăng không có ảnh (hiện trên thẻ của tin đăng trong My listings, và do thao tác Đăng lại trả về):** Tin đăng này không có ảnh nên không thể đăng lại. Hãy sửa tin đăng để thêm ảnh trước.
(Thay cho “This listing has no photos, so it can't be relisted. Delete it and list it again with photos.”, câu này không còn đúng vì giờ đây tin đăng có thể được sửa.)
(Các chuỗi hiện có cho việc lưu được giữ nguyên: Lưu thay đổi / Đang lưu… / Không lưu được thay đổi của bạn. Vui lòng thử lại.)

### 30.4 Hạn trả (lượt mượn nào cũng có; hai người cùng thống nhất)

Cách hoạt động (quyết định của người dùng ngày 2026-10-31, thay cho phiên bản đầu tiên của mục này):
- Người mượn không chọn thời gian khi gửi yêu cầu. Người cho mượn đề xuất hạn trả khi duyệt yêu cầu.
- Người mượn chấp nhận hoặc đề xuất thời gian khác. Sau đó, bên nào cũng có thể đề xuất thời gian mới trong cuộc trò chuyện của lượt mượn, và người kia chấp nhận hoặc đề xuất thời gian khác.
- Sau khi đã thống nhất, hạn trả đã thống nhất vẫn có hiệu lực cho đến khi người kia chấp nhận một đề xuất mới. Đề xuất mới không bao giờ xóa hạn trả đó; đề xuất được hiển thị riêng, và mỗi lúc chỉ có tối đa một đề xuất đang chờ (quyết định F3 của người dùng, supabase/18-return-time-stands.sql; câu chữ ở 30.4f, có trong code từ ngày 2026-11-01).
- “Đánh dấu là đã giao nhận” chỉ dùng được khi cả hai người đã thống nhất hạn trả và thời điểm đó vẫn chưa đến. Một đề xuất đang chờ không chặn thao tác này. Sau khi giao nhận, muốn mượn lâu hơn thì chỉ cần gửi một đề xuất mới.
- Thời gian tối đa là 30 ngày kể từ bây giờ. Thời gian được hiển thị theo múi giờ của chính người xem.
- Trang món đồ cho mọi người thấy, không kèm tên, thời điểm món đồ dự kiến được trả lại (30.4d).
- Đây là thỏa thuận giữa hai người: trang không bắt buộc thực hiện, không gửi lời nhắc và không tính bất kỳ khoản phí nào khi trả muộn (supabase/16-loan-return-date.sql: "Display only: there is NO overdue enforcement, reminder or penalty"). [NEEDS REVIEW: (1) xác nhận với luật sư rằng điều khoản (mục 8) không cần thêm một câu nói rằng hạn trả là thỏa thuận giữa hai người. (2) Trang món đồ hiển thị thời điểm dự kiến trả lại cho bất kỳ ai, kể cả khách truy cập chưa đăng nhập (supabase/16: item_return_time được cấp quyền cho anon). Mục 15, “Người dùng khác thấy được gì”, giờ đã nêu điều này (được thêm ngày 2026-10-31 theo quyết định của người dùng, dưới dạng bản nháp chờ luật sư xem xét); điều khoản (mục 8) không thay đổi.]

**30.4a Hộp thoại duyệt (người cho mượn)**
- Tiêu đề: Duyệt yêu cầu này?
- Nội dung: Hãy đề xuất hạn trả. Người mượn có thể chấp nhận hoặc đề xuất thời gian khác trong tin nhắn.
- Nhãn ô: Hạn trả
- Nút chọn ngày, chưa chọn gì: Chọn ngày  (không có nhãn riêng cho trình đọc màn hình; chữ hiển thị chính là tên của nút)
- Nút chọn ngày, nhãn cho trình đọc màn hình, đã chọn ngày: Ngày trả: {date}  ({date} được viết giống hệt ngày hiển thị trên nút)
- Lịch, nút trước / sau: Tháng trước / Tháng sau
- Danh sách giờ, chữ gợi ý và nhãn cho trình đọc màn hình: Giờ
- Danh sách phút, chữ gợi ý: Phút
- Danh sách phút, nhãn cho trình đọc màn hình: Phút
- Chữ hướng dẫn dưới ô: Tối đa 30 ngày kể từ bây giờ. Thời gian tính theo múi giờ của bạn ({zone}).
- Chữ hướng dẫn trước khi trang tải xong trong trình duyệt: Tối đa 30 ngày kể từ bây giờ.
- Nút: Duyệt / Quay lại
- Sau khi duyệt: Đã duyệt. Giờ bạn có thể nhắn tin cho {name} về việc giao nhận.  (bản không có tên: Đã duyệt.)
(Quy tắc múi giờ: {zone} và múi giờ hiển thị sau mỗi ngày luôn là chữ viết tắt ngắn, ví dụ EST. Nếu ngôn ngữ của trang chỉ có độ lệch giờ cho múi giờ đó (ví dụ GMT-5, GMT+1), thì dùng chữ viết tắt tiếng Anh thông dụng nếu có, nếu không thì dùng độ lệch giờ. Nguồn: timeZoneLabel trong components/request-form.tsx.)

**30.4b Khối hạn trả trên thẻ yêu cầu (cả hai người, trong cuộc trò chuyện của lượt mượn)**
Dòng đầu tiên của khối cho biết hạn trả đang ở tình trạng nào:
- Chưa có đề xuất: Chưa thống nhất hạn trả
- Người xem đã đề xuất: Đề xuất của bạn: {date}
- Người kia đã đề xuất: Đề xuất của {name}: {date}  (ở đây tên không phải là liên kết)
- Người đề xuất đã xóa tài khoản: Đề xuất của một tài khoản đã xóa: {date}
- Cả hai đã thống nhất: Hạn trả đã thống nhất: {date}
Ghi chú bên dưới, tùy theo tình trạng:
- Chưa có đề xuất: Hãy đề xuất hạn trả. Người kia có thể chấp nhận hoặc đề xuất thời gian khác.
- Người xem đã đề xuất, đang chờ: Đang chờ {name} trả lời.  (chỉ hiện khi tài khoản của người kia vẫn còn)
- Người kia đã đề xuất: Đang chờ bạn trả lời
- Thời gian đề xuất đã qua: Thời gian đề xuất này đã qua. Hãy đề xuất thời gian khác.
- Đã thống nhất, thời điểm đã qua, người mượn thấy: Hạn trả đã thống nhất nay đã qua. Hãy thống nhất hạn trả mới trước khi giao nhận.  (người cho mượn thấy cùng câu này dưới dạng lỗi bên cạnh nút “Đánh dấu là đã giao nhận”, 30.4c)
- Đã thống nhất, thời điểm đã qua, đã giao nhận: Hạn trả đã qua.
Nút:
- Chấp nhận thời gian này  (chỉ người không đưa ra đề xuất mới thấy)
- Đề xuất hạn trả  (chưa có đề xuất nào)
- Đổi đề xuất của bạn  (người xem đã đề xuất và đề xuất chưa được thống nhất)
- Đề xuất thời gian khác  (mọi trường hợp còn lại)
Ô đề xuất:
- Nhãn ô: Hạn trả mới
- Ghi chú, khi đã có hạn trả đã thống nhất: Hạn trả đã thống nhất vẫn giữ nguyên cho đến khi người kia chấp nhận thời gian mới.
- Nút: Gửi đề xuất / Quay lại
- Xác nhận: Đã gửi đề xuất. / Đã thống nhất hạn trả.

**30.4c Đánh dấu là đã giao nhận (người cho mượn)**
- Hộp thoại hiển thị: Hạn trả đã thống nhất: {date}
- Nếu chưa thống nhất, lỗi là: Bạn có thể đánh dấu là đã giao nhận khi cả hai đã thống nhất hạn trả.
- Nếu hạn trả đã thống nhất đã qua: Hạn trả đã thống nhất nay đã qua. Hãy thống nhất hạn trả mới trước khi giao nhận.

**30.4d Dạng một dòng trong danh sách và trên trang món đồ**
Ba dòng giống như ở 30.4b, dùng trong danh sách Tin nhắn, thẻ Sẵn sàng giao nhận, nhóm Đang cho mượn và trang món đồ:
- Chưa thống nhất hạn trả
- Hạn trả được đề xuất: {date} (chưa thống nhất)
- Hạn trả đã thống nhất: {date}
Trên trang món đồ, hiển thị cho mọi người và không kèm tên (phần đếm ngược được tính trong trình duyệt của người xem và do code định dạng theo ngôn ngữ của trang, ví dụ “in 3 days”, “in 5 hours” trong bản tiếng Anh; không dịch riêng phần này):
- Đã thống nhất và thời điểm chưa đến: Dự kiến trả lại vào {date} ({countdown})
- Như trên, trước khi biết giờ của trình duyệt: Dự kiến trả lại vào {date}
- Đã thống nhất, thời điểm đã qua: Hạn trả đã qua.
- Mới chỉ có đề xuất: Hạn trả được đề xuất: {date} (chưa thống nhất)
- Chưa có đề xuất: Chưa thống nhất hạn trả

**30.4e Lỗi (dưới ô hoặc trên thẻ)**
- Chưa chọn gì: Vui lòng chọn ngày và giờ trả.
- Thời điểm đã qua: Vui lòng chọn hạn trả muộn hơn thời điểm hiện tại.
- Xa hơn 30 ngày: Hạn trả tối đa là 30 ngày kể từ bây giờ.
- Lượt mượn đã kết thúc: Không thể đổi hạn trả sau khi lượt mượn đã kết thúc.
- Lượt mượn của người khác: Chỉ người cho mượn và người mượn mới có thể đổi hạn trả.
- Bạn tự đề xuất nên không thể tự chấp nhận: Bạn đã đề xuất thời gian này. Người kia cần chấp nhận đề xuất.
- Người kia đã đổi trong lúc bạn đang xem: Hạn trả vừa được đổi. Hãy kiểm tra hạn trả mới.
- Người mượn đặt thời gian khi gửi yêu cầu (không thể xảy ra trên giao diện; đây là thông báo dự phòng): Người cho mượn sẽ đề xuất hạn trả khi duyệt yêu cầu.

**30.4f Hạn trả đã thống nhất vẫn giữ nguyên (F3, có trong code từ ngày 2026-11-01)**

Hợp đồng dữ liệu: supabase/18-return-time-stands.sql (3号). Thẻ hiển thị tối đa hai dòng: hạn trả đã thống nhất (nếu có), và bên dưới là đề xuất đang chờ (nếu có). Trước lần thống nhất đầu tiên thì chỉ có đề xuất. Các dòng không liệt kê ở đây giữ nguyên.

Các trạng thái của thẻ (dòng đầu / dòng thứ hai / ghi chú / nút):
- Đã thống nhất, không có đề xuất đang chờ: Hạn trả đã thống nhất: {date} / (không có) / (không có) / Đề xuất thời gian khác
- Đã thống nhất, đề xuất của người xem đang chờ: Hạn trả đã thống nhất: {date} / Thời gian mới bạn đề xuất: {date} / Đang chờ {name} trả lời. / Đổi đề xuất của bạn
- Đã thống nhất, đề xuất của người kia đang chờ: Hạn trả đã thống nhất: {date} / Thời gian mới do {name} đề xuất: {date} / Đang chờ bạn trả lời / Chấp nhận thời gian mới, Đề xuất thời gian khác
- Đã thống nhất, đề xuất đang chờ từ một tài khoản đã xóa: Hạn trả đã thống nhất: {date} / Thời gian mới do một tài khoản đã xóa đề xuất: {date} / Đang chờ bạn trả lời / Chấp nhận thời gian mới, Đề xuất thời gian khác
- Chưa thống nhất, đề xuất của người xem: Đề xuất của bạn: {date} / (không có) / Đang chờ {name} trả lời. / Đổi đề xuất của bạn
- Chưa thống nhất, đề xuất của người kia: Đề xuất của {name}: {date} / (không có) / Đang chờ bạn trả lời / Chấp nhận thời gian này, Đề xuất thời gian khác
- Chưa thống nhất, đề xuất từ một tài khoản đã xóa: Đề xuất của một tài khoản đã xóa: {date} / (không có) / Đang chờ bạn trả lời / Chấp nhận thời gian này, Đề xuất thời gian khác
- Chưa thống nhất và chưa có đề xuất (chỉ ở các lượt mượn cũ): Chưa thống nhất hạn trả / Hãy đề xuất hạn trả. Người kia có thể chấp nhận hoặc đề xuất thời gian khác. / Đề xuất hạn trả
(“Đang chờ {name} trả lời.” được bỏ đi khi tài khoản của người kia đã bị xóa, như trước. Một thời gian đang chờ mà đã qua sẽ hiện ghi chú hiện có “Thời gian đề xuất này đã qua. Hãy đề xuất thời gian khác.” và không có nút Chấp nhận; hạn trả đã thống nhất ở phía trên vẫn giữ nguyên.)

Chuỗi mới:
- Thời gian mới bạn đề xuất: {date}
- Thời gian mới do {name} đề xuất: {date}  (tên không phải là liên kết, giống như trong “Đề xuất của {name}: {date}”)
- Thời gian mới do một tài khoản đã xóa đề xuất: {date}
- Chấp nhận thời gian mới  (nút khi đã có hạn trả đã thống nhất; “Chấp nhận thời gian này” vẫn dùng cho lần thống nhất đầu tiên)

Chuỗi đã thay đổi (cũ -> mới; các chuỗi cũ đã bị xóa khỏi code và các từ điển):
- Dưới ô đề xuất khi đã có hạn trả đã thống nhất: “This replaces the agreed time until the other person accepts the new one.” -> “Hạn trả đã thống nhất vẫn giữ nguyên cho đến khi người kia chấp nhận thời gian mới.”
- Hạn trả đã thống nhất đã qua trước khi giao nhận (ghi chú của người mượn, và lỗi của người cho mượn bên cạnh nút “Đánh dấu là đã giao nhận”, 30.4c): “The agreed return time has passed. Propose a new one before the handoff.” -> “Hạn trả đã thống nhất nay đã qua. Hãy thống nhất hạn trả mới trước khi giao nhận.”  (chỉ gửi đề xuất thôi thì không còn mở khóa việc giao nhận; đề xuất phải được chấp nhận)

Không đổi và vẫn đúng: dòng “Hạn trả đã thống nhất: {date}” trong hộp thoại giao nhận và lỗi “Bạn có thể đánh dấu là đã giao nhận khi cả hai đã thống nhất hạn trả.”; các dòng trong danh sách ở 30.4d (danh sách hiển thị hạn trả đã thống nhất nếu có, nếu không thì hiển thị đề xuất; danh sách Tin nhắn thêm “Đang chờ bạn trả lời” khi đề xuất của người kia đang chờ); trang món đồ (hạn trả đã thống nhất, hoặc trước khi thống nhất thì hiển thị đề xuất, không bao giờ hiển thị một đề xuất mới hơn đang chờ); “Hạn trả đã qua.” sau khi giao nhận; hộp thoại duyệt; các lỗi ở 30.4e.

### 30.5 Thẻ yêu cầu trong cuộc trò chuyện của lượt mượn

Thẻ yêu cầu của người cho mượn đã chuyển từ trang hồ sơ sang cuộc trò chuyện của lượt mượn, phía trên các tin nhắn (/messages/{loanId}). Các yêu cầu đang chờ cũng hiện trong danh sách Tin nhắn (30.6). Chỉ sau khi người cho mượn duyệt thì mới nhắn tin được.

**Tiêu đề thẻ, người cho mượn thấy**
- Đang chờ hoặc đã duyệt: {name} muốn mượn {item}.  (đã có)
- Đã giao nhận: {name} đang giữ {item}.
- Các trường hợp khác (đã từ chối, đã hủy, đã trả): {name} đã gửi yêu cầu mượn {item}.
**Tiêu đề thẻ, người mượn thấy**
- Đã giao nhận: Bạn đang mượn {item} của {name}.
- Các trường hợp khác: Bạn đã gửi yêu cầu mượn {item} của {name}.
**Các dòng tương tự khi người kia đã xóa tài khoản**
- Một tài khoản đã xóa muốn mượn {item}.  (đã có, mục 29.1)
- Một tài khoản đã xóa đang giữ {item}.
- Một tài khoản đã xóa đã gửi yêu cầu mượn {item}.
- Bạn đang mượn {item} của một tài khoản đã xóa.
- Bạn đã gửi yêu cầu mượn {item} của một tài khoản đã xóa.
(Trong các dòng có {name}, tên là liên kết tới hồ sơ của người đó.)

**Gợi ý trên thẻ**
- Người cho mượn, đã duyệt: Hãy thống nhất hạn trả ở phía trên, và thời gian, địa điểm giao nhận trong tin nhắn bên dưới. Khi họ đã nhận được đồ, hãy đánh dấu là đã giao nhận.
- Người cho mượn, đã giao nhận: Khi món đồ được trả về, hãy kiểm tra nó trong mục <link>Đang cho mượn</link> ở trang Cho mượn.
  (“<link>...</link>” là liên kết tới trang Cho mượn: giữ thẻ đánh dấu bao quanh cụm từ “Đang cho mượn”.)
- Người mượn, đã duyệt: Hãy thống nhất hạn trả ở phía trên, và thời gian, địa điểm giao nhận trong tin nhắn bên dưới.
**Trên trang món đồ, hộp yêu cầu của chính người mượn, sau khi người cho mượn duyệt:** Người cho mượn đã duyệt yêu cầu của bạn và đề xuất một hạn trả. Trong mục Tin nhắn, hãy chấp nhận hoặc đề xuất thời gian khác, và thống nhất thời gian, địa điểm giao nhận.
**Khi hạn trả đã được thống nhất và thời điểm đó vẫn chưa đến (từ lần thử trên trình duyệt của 1号 ngày 2026-10-31, có trong code từ ngày 2026-11-01; các gợi ý ở trên vẫn dùng khi chưa thống nhất hạn trả, hoặc khi hạn trả đã thống nhất đã qua):**
- Người cho mượn, đã duyệt: Hãy thống nhất thời gian, địa điểm giao nhận trong tin nhắn bên dưới. Khi họ đã nhận được đồ, hãy đánh dấu là đã giao nhận.
- Người mượn, đã duyệt: Hãy thống nhất thời gian, địa điểm giao nhận trong tin nhắn bên dưới.
- Trang món đồ, hộp yêu cầu của chính người mượn: Yêu cầu của bạn đã được duyệt và hạn trả đã được thống nhất. Trong mục Tin nhắn, hãy thống nhất thời gian, địa điểm giao nhận.
(Không có chuỗi hiện có nào phù hợp: chuỗi cũ “Agree a handoff time and place in Messages...” đã bị bỏ và không có trong từ điển nào.)
**Ghi chú dưới cuộc trò chuyện khi yêu cầu đang chờ, người cho mượn thấy:** Tính năng nhắn tin sẽ mở khi bạn duyệt yêu cầu.
**Ghi chú dưới cuộc trò chuyện khi yêu cầu đang chờ, người mượn thấy:** Tính năng nhắn tin sẽ mở khi người cho mượn duyệt yêu cầu.
**Tiêu đề nhóm cho các lượt dành từ hàng chờ món đồ của bạn:** Lượt dành từ hàng chờ món đồ của bạn
**Trạng thái trống cho lượt dành từ hàng chờ:** Hiện không có lượt dành nào đang chờ.
(Đã bỏ ngày 2026-10-31: “Requests for your items” và “No requests right now.”, vì các yêu cầu không còn danh sách riêng. Các chuỗi hàng chờ hiện có được giữ nguyên: Đã dành / Đã dành ngày {date} / {item} đang được dành cho {name}, người tiếp theo trong hàng. / Bỏ qua.)

### 30.6 Danh sách Tin nhắn và Hồ sơ

**Danh sách Tin nhắn: trạng thái trống:** Chưa có cuộc trò chuyện nào. Các yêu cầu bạn gửi hoặc nhận được sẽ hiện ở đây.
**Danh sách Tin nhắn: trạng thái dưới một cuộc trò chuyện có yêu cầu chưa được trả lời**
- Bạn là người cho mượn: Đang chờ bạn trả lời
- Bạn là người mượn: Đang chờ người cho mượn trả lời
**Danh sách Tin nhắn: lượt mượn đang diễn ra:** dòng hạn trả ở 30.4d; khi người kia đã đề xuất một thời gian, dòng thứ hai ghi: Đang chờ bạn trả lời
**Hồ sơ: khối liên kết tới Tin nhắn (chỉ hiện khi có gì đó đang chờ; số nhiều: tiếng Việt chỉ có dạng other)**
- other: {count} yêu cầu đang chờ bạn trả lời
- other: {count} lượt dành từ hàng chờ chưa được phản hồi
(Trang hồ sơ không còn liệt kê các yêu cầu; hai dòng này là một liên kết tới Tin nhắn.)

### 30.7 Các đề xuất về câu chữ

Lần rà soát đầu tiên (1号 đã áp dụng ngày 2026-10-31, tất cả đều đã có trong code): lỗi thiếu hạn trả, chữ khóa khi món đồ đang được cho mượn, “Không thể đổi hạn trả sau khi lượt mượn đã kết thúc.”, nhãn của nút chọn ngày (WCAG 2.5.3), nút “Đăng đồ của bạn” trên trang Cho mượn, và múi giờ hiển thị bằng chữ viết tắt.

Lần rà soát thứ hai (thiết kế lại hạn trả, 2026-10-31): 31 chuỗi mới đã được rà soát và tất cả đều ổn như đã viết (đơn giản, không có emoji, không hứa hẹn về việc giao đồ, thanh toán hay trả đồ đúng hạn, “handoff” viết liền thành một từ, không có tên trên trang món đồ công khai). Ngày 2026-10-31, 1号 đã áp dụng ba đề xuất sửa câu chữ (câu chữ cuối cùng nằm ở 30.5):
1. Hộp đã duyệt của người mượn trên trang món đồ -> “Người cho mượn đã duyệt yêu cầu của bạn và đề xuất một hạn trả. Trong mục Tin nhắn, hãy chấp nhận hoặc đề xuất thời gian khác, và thống nhất thời gian, địa điểm giao nhận.”
2. Gợi ý đã duyệt của người cho mượn trên thẻ -> “Hãy thống nhất hạn trả ở phía trên, và thời gian, địa điểm giao nhận trong tin nhắn bên dưới. Khi họ đã nhận được đồ, hãy đánh dấu là đã giao nhận.”
3. Gợi ý đã duyệt của người mượn trên thẻ -> “Hãy thống nhất hạn trả ở phía trên, và thời gian, địa điểm giao nhận trong tin nhắn bên dưới.”

### 30.8 Ghi chú cho 7号 (người dịch)

Dịch bình thường: toàn bộ nội dung ở trên. Mọi thứ đều đã là bản cuối. Các câu chữ trước đây đã bị bỏ và không được dịch: “List an item”, “Choose a return date”, “Please choose the date and time you'll return it by.”, “Return by {date}”, “No return time set yet.”, “Set return time”, “Change return time”, “Save return time”, “Return time changed.”, “Only the lender can change the return time.”, “This return time has passed. Set a new one.” và “Agree the handoff in Messages, then mark it as handed off there.”.
- Số nhiều (dạng one / other): “{count} photo(s) kept ...” (30.3), “{count} request(s) waiting for your answer”, “{count} queue offer(s) not answered yet” (30.6). Dùng các dạng số nhiều của từng ngôn ngữ, như ở mục 23. (Ghi chú của người dịch: tiếng Việt chỉ có dạng other, đúng như trong vi.json.)
- “<link>Out on loan</link>” (30.5): giữ thẻ bao quanh cụm từ gọi tên tiêu đề “Out on loan”. Ở mọi ngôn ngữ, cụm từ bên trong thẻ phải khớp với bản dịch của tiêu đề “Out on loan” và của tên trang “Lending”. (Ghi chú của người dịch: trong tiếng Việt là “<link>Đang cho mượn</link>” và trang “Cho mượn”, khớp với vi.json.)
- “Min” (30.4) là dạng rút gọn của “Minutes” và phải giữ ngắn; “Hour” là nhãn của một danh sách giờ. (Ghi chú của người dịch: vi.json dùng “Phút” cho cả “Min” lẫn “Minutes”, và “Giờ” cho “Hour”; cả hai đều đã ngắn.)
- “{item}, for {name}” và “A deleted account has {item}.” là các mẩu câu ghép từ ba phần; trật tự từ có thể thay đổi theo từng ngôn ngữ.
- “Ready to hand over” là tiêu đề nói về hành động (giao đồ), không phải danh từ “handoff”. Giữ “handoff” cho danh từ ở mọi chỗ khác. (Ghi chú của người dịch: tiếng Việt dùng “giao nhận” cho cả hai, ví dụ “Sẵn sàng giao nhận”, đúng như trong vi.json.)
- Ngày trong các dòng hạn trả (“Agreed return time: {date}” và các dòng khác) do code định dạng; không dịch ngày. “({countdown})” trong “Expected back {date} ({countdown})” là thời gian tương đối (ví dụ “in 3 days”) do code tạo theo ngôn ngữ của trang: giữ dấu ngoặc và biến giữ chỗ. (Ghi chú của người dịch: trong tiếng Việt là “Hạn trả đã thống nhất: {date}” và “Dự kiến trả lại vào {date} ({countdown})”, khớp với vi.json.)
- “Return by” vẫn được dùng, nhưng chỉ làm nhãn ô trong hộp thoại Duyệt. (Ghi chú của người dịch: trong tiếng Việt là “Hạn trả”, khớp với vi.json.)
- “Waiting for your answer” được dùng ở hai chỗ (một yêu cầu đang chờ người cho mượn, và một thời gian đề xuất đang chờ bạn): dùng một bản dịch cho cả hai là được. (Ghi chú của người dịch: vi.json dùng “Đang chờ bạn trả lời” cho cả hai.)

## 31. Trang chủ: tìm kiếm, lọc nhanh và các hàng món đồ (thay đổi điều hướng ngày 2026-10-31)

Quyết định của người dùng ngày 2026-10-31: trang chủ (điện thoại và máy tính) được bố cục giống trang chủ của một ứng dụng mua sắm, theo phong cách riêng của trang. Từ trên xuống dưới: một ô tìm kiếm, một hàng nút lọc (chip), các hàng món đồ, rồi các phần hiện có. Các chuỗi ghi “đã có” đã nằm sẵn trong code và các từ điển; dùng lại nguyên như vậy. Câu chữ cuối cùng do 1号 viết, ngày 2026-11-01. Cập nhật 2026-11-01: Khám phá đã được gộp vào trang chủ; kết quả tìm kiếm và nút lọc thay thế các hàng món đồ ngay tại chỗ, và /browse chuyển hướng về /. Các khóa mới trong mục này và mục 32: “Quick filters”, “Just listed”, “{count} free item(s)”, “{count} item(s) ready to borrow” và phần mô tả của trang Ngôn ngữ.

### 31.1 Thanh trên cùng (điện thoại)

**Nút hàng chờ (tròn, chỉ có biểu tượng, góc trên bên phải thanh trên cùng của trang chủ)**
- Nhãn cho trình đọc màn hình: Hàng chờ của tôi  (đã có: liên kết trên thanh đầu trang và tiêu đề trang hàng chờ)
- Biểu tượng: Lucide ListOrdered, giống liên kết trên thanh đầu trang ở máy tính, chỉ để trang trí (aria-hidden). Không có huy hiệu số đếm.

### 31.2 Ô tìm kiếm

Rộng hết chiều ngang, ở đầu trang. Kết quả hiện ngay trên trang chủ.
- Nhãn (cho trình đọc màn hình): Tìm đồ  (đã có)
- Chữ gợi ý: Tìm lều, máy ảnh, trò chơi…  (đã có)
- Nút gửi (chỉ có biểu tượng; nhãn cho trình đọc màn hình): Tìm kiếm  (đã có)
(Một ô tìm kiếm thật, gửi tới /?q=..., do 1号 làm. Một lần tìm mới giữ loại đồ hiện tại và bỏ thành phố cùng Miễn phí / Có thể mượn. Tìm kiếm luôn mở chế độ Danh sách, vì bản đồ không được lọc theo từ khóa tìm kiếm (tìm trên Bản đồ sẽ trông như không có gì xảy ra). Giống nhau trên điện thoại và máy tính. Dùng cùng các chuỗi với ô tìm kiếm trên thanh đầu trang ở máy tính. Phần mở đầu trang chủ không còn ô tìm kiếm riêng.)

### 31.3 Các nút lọc (chip; một hàng, cuộn ngang)

Theo thứ tự: **Tất cả**, **Miễn phí**, **Có thể mượn**, rồi 8 loại đồ (Dụng cụ cầm tay, Máy ảnh, Cắm trại, Trò chơi, Nhạc cụ, Thể thao, Đồ bếp, Tiệc và sự kiện, đều đã có). Mỗi nút hiện ngay tại chỗ kết quả của bộ lọc tương ứng.
- Tất cả  (đã có; từ 2026-11-01 có cả trên điện thoại, như trên máy tính. Được chọn khi không bật bộ lọc nào. Khi có từ khóa tìm kiếm, nút này giữ từ khóa và bỏ loại đồ.)
Ở chế độ xem thành phố (đã chọn một thành phố trên bản đồ), không nút nào được đánh dấu là đã chọn, vì chạm vào bất kỳ nút nào cũng rời khỏi thành phố đó. Thành phố được tính là một bộ lọc, nên Tất cả cũng không được chọn ở đó.
- Miễn phí  (đã có: nhãn giá “Miễn phí” trên thẻ món đồ và trong biểu mẫu đăng đồ; cùng nghĩa, là những món đồ mượn được mà không mất phí)
- Có thể mượn  (đã có: nhãn trạng thái của món đồ; được chọn ngày 2026-10-31 thay cho một chuỗi mới “Available now”, để khớp với hàng “Có thể mượn ngay” và không cần bản dịch mới)
- Tên nhóm cho trình đọc màn hình (nav): Lọc nhanh  (mới)
Địa chỉ: Miễn phí mở /?free=1, Có thể mượn mở /?ready=1, một loại đồ mở /?category={slug}.
**Dòng số đếm phía trên kết quả (được đọc lên khi thay đổi), chỉ khi có ?free=1 hoặc ?ready=1 và không có từ khóa tìm kiếm hay loại đồ (số nhiều: vi.json lưu dạng =0 và other):**
- =0: Không có món đồ miễn phí nào
- other: {count} món đồ miễn phí
- =0: Không có món đồ nào có thể mượn ngay
- other: {count} món đồ có thể mượn
(mới; khi có loại đồ hoặc từ khóa tìm kiếm thì dùng các dòng số đếm hiện có, ví dụ “{count} món đồ trong mục {category}”)

### 31.4 Các hàng món đồ

Mỗi hàng có tiêu đề, các thẻ cuộn ngang và, trừ hàng Mới đăng, một liên kết “Xem tất cả” (đã có). Hàng không có món đồ nào thì không hiển thị, nên không cần dòng chữ cho hàng trống.
- Có thể mượn ngay  (đã có; Xem tất cả mở /?ready=1)
- Mới đăng  (mới: các tin đăng mới nhất; không có liên kết Xem tất cả, đã bỏ ngày 2026-11-01 theo quyết định của người dùng)
- Mỗi loại đồ có món đồ thì có một hàng, tiêu đề là tên loại đồ  (đã có; Xem tất cả mở /?category={slug})
- Gần bạn  (mới ngày 2026-11-03, là hàng đầu tiên khi được hiển thị: tối đa 12 trong số 120 tin đăng mới nhất có khu vực công khai nằm trong phạm vi 50 km quanh bạn, gần nhất trước, kèm nhãn khoảng cách. Chỉ hiển thị khi vị trí được cho phép và có ít nhất một tin đăng ở gần như vậy, kể cả khi trùng với một hàng bên dưới (ngoại lệ của quy tắc không lặp lại, quyết định của chủ trang D3). Không có liên kết Xem tất cả. Được tính trong trình duyệt; xem mục 15, "Vị trí thiết bị của Quý vị".)
**Kho đồ trống (không có món đồ nào, các hàng được thay bằng một khung):** Chưa có gì ở đây. Hãy là người đầu tiên <link>đăng đồ</link>.  (đã có, mục 7)

### 31.5 Phần còn lại của trang

Bên dưới các hàng, không đổi: phần mở đầu (mục 2), các con số (món đồ đã đăng / thành viên / phí nền tảng), Cách hoạt động (mục 3) và phần phi lợi nhuận (mục 5). Phần mở đầu bỏ ô tìm kiếm riêng (quyết định ngày 2026-10-31): ô tìm kiếm ở đầu trang là ô duy nhất. Không có thay đổi về chuỗi chữ.

## 32. Trang Ngôn ngữ (cấp thứ hai)

Mở từ dòng “Ngôn ngữ” trong trang Tôi (mục 18.3); khi chưa đăng nhập, mở từ chân trang hoặc trực tiếp tại /{locale}/language, là trang công khai. Thanh đầu trang ở máy tính không còn bộ chuyển ngôn ngữ; chân trang vẫn giữ bộ chuyển ngôn ngữ như cũ (mục 22).

**Tiêu đề trang (h1, thẻ trình duyệt, thanh quay lại):** Ngôn ngữ  (đã có)
**Mô tả một dòng dưới tiêu đề:** Chọn ngôn ngữ cho trang web. Lựa chọn của bạn được lưu trên thiết bị này.  (mới; 1号 đã xác nhận: lựa chọn chỉ được giữ trong cookie pa_locale, không lưu trong tài khoản, khớp với mục 15: “A language cookie remembers the language you chose. It lasts 1 year.”)
**Danh sách:** mỗi ngôn ngữ viết bằng tên riêng của nó (“English”, “Français”, “日本語”, “Tiếng Việt”…), lấy từ code, không dịch.
**Ngôn ngữ hiện tại:** thể hiện bằng trạng thái được chọn cùng một biểu tượng dấu tích (chỉ để trang trí), không thêm chữ hay câu nào (quyết định ngày 2026-10-31: không có nhãn “Current”). Trình đọc màn hình nhận biết qua trạng thái được chọn của nút radio, hoặc qua aria-current nếu là danh sách liên kết.
**Tên nhóm cho trình đọc màn hình (nhóm radio):** Ngôn ngữ  (đã có)
(Không thay đổi thông báo trên trang pháp lý: các trang điều khoản và quyền riêng tư bản dịch vẫn giữ thông báo bản dịch không chính thức, mục 21.)

## 33. Cập nhật trực tiếp và theo dõi tin đã đọc

(Ghi chú của người dịch: mục này chưa được dịch vì đang chờ đợt realtime.)

## 34. Các chuỗi của vòng rà soát lỗi (2026-11-01)

Do 1号 viết trong vòng rà soát lỗi và được duyệt ở đây. Đơn giản, không có emoji, không hứa hẹn về thanh toán hay trả đồ đúng hạn.

- **Biểu mẫu yêu cầu, chủ đồ đã đổi giá đền bù trong lúc người mượn đang mở trang (supabase/17):** Giá đền bù của món đồ này vừa thay đổi. Vui lòng xem lại trước khi gửi yêu cầu.  (giữ như đã viết)
- **Bỏ qua một lượt dành từ hàng chờ mà không còn đang chờ (đã được trả lời, đã bỏ qua hoặc đã hết hạn, ví dụ trong một thẻ trình duyệt khác):** Lượt này không còn chờ nữa. Lượt đã được trả lời, bị bỏ qua hoặc đã hết giờ.
- **Biểu mẫu đăng đồ, cơ sở dữ liệu từ chối một đường dẫn ảnh (invalid_photo_path, supabase/11):** Không lưu được ảnh của bạn. Vui lòng chọn lại.  (giữ nguyên; theo kiểu thông báo lỗi chung “Không ... Vui lòng ...”)

**Xóa tài khoản thất bại sau khi bước đầu tiên đã chạy xong (2026-11-01).** Thông báo nào hiện ra tùy theo nhánh xử lý (components/settings/actions.ts). Nếu chưa có gì thay đổi, chỉ hiện câu chung “Không xóa được tài khoản của bạn. Vui lòng thử lại.”

Nhánh chính (khi supabase/20 đã được áp dụng; bước đầu tiên, prepare_account_deletion, đóng mọi yêu cầu và lượt mượn đang mở, kết thúc các lượt dành từ hàng chờ trên đồ của người đó và gỡ các tin đăng; không bước nào trong số đó hoàn tác được):
- Ảnh cũng đã bị xóa: “Tài khoản của bạn không bị xóa. Mọi yêu cầu và lượt mượn đang mở đã được đóng, và các tin đăng của bạn đã được gỡ, không còn ảnh. Bạn có thể yên tâm thử lại. Muốn đăng lại một tin đăng, hãy thêm ảnh cho tin đó trước.”
- Không có ảnh nào bị xóa, người đó có tin đăng: “Tài khoản của bạn không bị xóa. Mọi yêu cầu và lượt mượn đang mở đã được đóng, và các tin đăng của bạn đã được gỡ. Bạn có thể yên tâm thử lại.”
- Không có ảnh nào bị xóa, không có tin đăng: “Tài khoản của bạn không bị xóa. Mọi yêu cầu và lượt mượn đang mở đã được đóng. Bạn có thể yên tâm thử lại.”
(Viết theo góp ý của 4号: người bỏ cuộc ở bước này vẫn phải biết rằng các yêu cầu và lượt mượn của họ đã bị đóng. Cố ý không nhắc đến “lượt dành từ hàng chờ”: chỗ của chính người đó trong hàng chờ của người khác không bị động đến, nên nhắc đến lượt dành có thể khiến họ hiểu sai về hàng chờ của mình. Bỏ chữ “yet” (“chưa”), vì người đó có thể sẽ không thử lại.)

Nhánh cũ (trước khi supabase/20 được áp dụng; nhánh này không đóng yêu cầu hay lượt mượn nào, chỉ gỡ các tin đăng đang có sẵn; hai thông báo này sẽ bị xóa khi 20 lên môi trường chính thức):
- Ảnh cũng đã bị xóa: “Tài khoản của bạn chưa bị xóa. Các tin đăng của bạn đã được gỡ và ảnh của chúng đã bị xóa. Bạn có thể yên tâm thử lại. Muốn đăng lại một tin đăng, hãy thêm ảnh cho tin đó trước.”
- Tin đăng đã được gỡ, không có ảnh nào bị xóa: “Tài khoản của bạn chưa bị xóa. Các tin đăng của bạn tạm thời đã được gỡ, nên bạn có thể yên tâm thử lại.”
(Câu đầu thay cho “Your account wasn't deleted, but photos were already removed from your listings.”, câu cũ đã bị xóa khỏi code và các từ điển.)

## 35. Trang Giao diện (cấp thứ hai)

Một trang công khai tại /{locale}/appearance, vào được cả khi chưa đăng nhập, bố cục giống trang Ngôn ngữ (mục 32). Lựa chọn được áp dụng ngay. Khi đã đăng nhập, mở từ dòng “Giao diện” trong Cài đặt (mục 24); khi chưa đăng nhập, vào trực tiếp tại địa chỉ của trang (bảng chọn giao diện ở chân trang đổi giao diện ngay, không mở trang này). Thanh quay lại dẫn về Cài đặt khi đã đăng nhập, và về Trang chủ trong các trường hợp khác. Không có chuỗi mới.

**Tiêu đề trang (h1, thẻ trình duyệt, thanh quay lại):** Giao diện  (đã có)
**Mô tả một dòng dưới tiêu đề:** Chọn cách trang hiển thị trên thiết bị này.  (đã có)
**Các lựa chọn:** Tự động / Sáng / Tối dưới dạng các dòng nút chọn (radio), mỗi dòng kèm mô tả một dòng (mục 24).
**Tên nhóm cho trình đọc màn hình (nhóm radio):** Giao diện  (đã có)

## 36. Nút ở phần đầu trang gắn vào thanh trên cùng trên điện thoại (BodyHeader, 2026-11-01)

Trên điện thoại, nút ở phần đầu trang (BodyHeader) sẽ gắn vào cuối thanh trên cùng khi bạn cuộn qua nó. Từ độ rộng 360px trở lên, nút đã gắn hiện biểu tượng và một nhãn ngắn (prop `short` của BodyHeaderButton); dưới 360px chỉ hiện biểu tượng. Tên dành cho trình đọc màn hình vẫn là nhãn đầy đủ. Nhãn ngắn phải xuất hiện nguyên văn trong nhãn đầy đủ, để chữ hiển thị nằm trong tên đó (WCAG 2.5.3).

- **Trang Cho mượn, "Đăng đồ của bạn" (biểu tượng Plus), nhãn ngắn:** Đăng
  (Khóa "body header short::List", tách riêng với tab chế độ xem "List" ở trang duyệt (là danh từ).)
- **Trang Tôi, "Xem hồ sơ công khai của bạn" (biểu tượng UserRound), nhãn ngắn:** Hồ sơ công khai
  (Khóa "body header short::Public profile".)
- **Liên kết "Cài đặt" ở trang Tôi và "Báo cáo" trên hồ sơ công khai:** Cũng được gắn, nhưng giữ nguyên chữ đầy đủ, nên không có nhãn ngắn.
- **Tiêu đề đã gắn, chạm để cuộn về đầu trang (tên dành cho trình đọc màn hình của nút tiêu đề; chỉ được đọc, không hiển thị):** {title}, về đầu trang
  (Khóa "docked title::{title}, back to top". {title} là tiêu đề trang, có thể là tên người hoặc tên món đồ; code tách riêng bằng bdi. Ví dụ: "Cho mượn, về đầu trang". Chữ hiển thị chính là tiêu đề, nên nằm trong tên (WCAG 2.5.3).)

## 37. Địa chỉ gặp mặt, khu vực gần đúng và bản đồ (đợt G, 2026-11-02)

Nguồn: thiết kế lại vị trí v2 (tệp thiết kế ngày 2026-11-02, cùng các quyết định của chủ dự án trong ngày: Geoapify là dịch vụ địa chỉ, dùng trên toàn thế giới, ghim xem trước không kéo được, người mượn chỉ thấy địa chỉ chính xác khi lượt mượn đang được duyệt hoặc đã giao đồ). Chưa có gì chạy thật cho đến khi đợt G ra mắt. Giọng văn: kiểu trò chơi, thân thiện, trực tiếp; không emoji. {label} lấy từ dữ liệu và không bao giờ được dịch.

### 37.1 Biểu mẫu đăng tin: địa chỉ gặp mặt

Thay bộ chọn thành phố và phương án dự phòng của nó (mục 28.1) và dòng hướng dẫn "Pickup area" (mục 4).
- **Nhãn trường:** Địa chỉ gặp mặt
- **Hướng dẫn dưới trường:** Nơi bạn giao đồ: thư viện, cổng công viên hoặc trước cửa nhà bạn. Mọi người chỉ thấy khu vực đại khái cho đến khi bạn duyệt một yêu cầu.
- **Chữ gợi ý trong trường:** Bắt đầu gõ địa chỉ
- **Danh sách gợi ý (trình đọc màn hình):** Gợi ý địa chỉ
- **Khi đang tra địa chỉ đã gõ (trạng thái, được đọc lên):** Đang tra địa chỉ…
- **Chữ đã gõ được tìm thấy (trạng thái dưới trường):** Đã ghim tại {label}
  ({label} là địa chỉ dịch vụ tìm được; chữ của người cho mượn vẫn nằm nguyên trong trường.)
- **Dừng việc gửi để người cho mượn kiểm tra ghim tìm được:** Kiểm tra ghim, rồi đăng lại nhé.
- **Lỗi, chưa nhập địa chỉ:** Vui lòng thêm địa chỉ gặp mặt.
- **Lỗi, không có kết quả:** Chúng tôi không tìm thấy địa chỉ đó. Kiểm tra chính tả, hoặc thử một con đường hay địa điểm gần đó.
- **Lỗi, dịch vụ địa chỉ hỏng hoặc không trả lời:** Tìm địa chỉ đang không hoạt động. Bạn thử lại sau ít phút nhé.
- **Lỗi, tra quá nhiều lần:** Bạn tra hơi nhiều lần rồi. Chờ một phút rồi thử lại nhé.

**Khu vực rộng hơn**
- **Hộp kiểm:** Hiện khu vực rộng hơn (khoảng 5 km)
- **Hiện khi khu vực rộng hơn được bật tự động (không tìm thấy tên khu phố hoặc thị trấn):** Chúng tôi không tìm thấy tên khu phố ở đây, nên mọi người sẽ thấy khu vực rộng hơn (khoảng 5 km).
- **Dòng cố định dưới hộp kiểm:** Mọi người có thể xem khu vực của tất cả tin đăng của bạn trên hồ sơ.

**Dùng vị trí hiện tại của tôi** (nút viền với biểu tượng LocateFixed)
- **Nút:** Dùng vị trí hiện tại của tôi
- **Khi đang định vị (trạng thái, được đọc lên):** Đang tìm vị trí của bạn…
- **Sau khi địa chỉ được điền:** Bạn kiểm tra xem đây có đúng địa chỉ không nhé.
- **Vị trí quá thiếu chính xác (trên 300 m):** Vị trí của bạn ở đây quá thiếu chính xác. Hãy gõ địa chỉ.
- **Bị từ chối quyền:** Vị trí đang tắt với trang này. Hãy gõ địa chỉ, hoặc bật vị trí (xem bên dưới).
- **Không có vị trí:** Thiết bị của bạn không tìm được vị trí. Hãy gõ địa chỉ.
- **Hết thời gian:** Tìm vị trí của bạn mất quá nhiều thời gian. Hãy thử lại, hoặc gõ địa chỉ.
- **Nút thử lại (đã có):** Thử lại

**Cách bật lại vị trí** (hiện cùng các dòng "Bị từ chối quyền", ở đây và trên bản đồ; mỗi nền tảng một dòng)
- **iPhone và iPad (Safari; thay đổi ngày 2026-11-03, thêm cài đặt theo từng trang, vì Safari hỏi lại ở hầu hết các lần truy cập trừ khi trang được đặt là Cho phép):** Trên iPhone hoặc iPad: mở Cài đặt, rồi Ứng dụng, rồi Safari, rồi Vị trí, và chọn Hỏi hoặc Cho phép. Đồng thời đảm bảo Dịch vụ định vị (trong Quyền riêng tư & Bảo mật) đã bật cho Trang web Safari. Sau đó tải lại trang này và thử lại.
  (Thay cho "On iPhone or iPad: open Settings, then Privacy & Security, then Location Services, and make sure it's on for Safari Websites. Then reload this page and try again." 6号 cập nhật ba nơi gọi: area-map.tsx, sortable-grid.tsx và listing/address-field.tsx.)
- **Chrome (Android và máy tính):** Trong Chrome: chạm vào biểu tượng cạnh địa chỉ web, mở Quyền (hoặc Cài đặt trang web), rồi cho phép Vị trí. Sau đó thử lại.
(TO CONFIRM on real devices before launch: the menu names on current iOS and Chrome; 6号 checks them in the browser test.)
(TO CONFIRM: the Vietnamese menu names "Cài đặt", "Ứng dụng", "Vị trí", "Hỏi", "Cho phép", "Quyền riêng tư & Bảo mật", "Dịch vụ định vị", "Trang web Safari" on iOS (least sure: "Ứng dụng" and "Trang web Safari") and "Quyền", "Cài đặt trang web", "Vị trí" in Chrome are best guesses, not checked on a Vietnamese device.)

**Ghi công dịch vụ địa chỉ** (chữ thường dưới trường địa chỉ, "Geoapify" là liên kết tới geoapify.com; không logo)
- Cung cấp bởi <link>Geoapify</link>

**Lời giới thiệu trang /lending/new** (thay đổi; thay cho câu cũ kết thúc bằng "... và khu vực của bạn"):
Có đồ muốn cho mượn? Đăng ở đây nhé. Chỉ mất vài phút: một tiêu đề, vài tấm ảnh, tình trạng món đồ và nơi gặp mặt.

### 37.7 Có gì mới (G)

- **2026-11-04 (formerly 2026-10-24), bullet 4 (replaces the city-list bullet):** Đã có bản đồ các món đồ, và khi đăng đồ dùng, bạn thêm nơi gặp mặt. Người khác chỉ thấy khu vực ước chừng.
- **Release entry (2026-11-04; covers batch G and everything since), heading:** Nơi gặp mặt, bản đồ và đồ gần bạn
  - Giờ mỗi món đăng đều có nơi gặp mặt. Kéo bản đồ cho ghim nằm đúng chỗ, chạm "Dùng vị trí này", rồi thêm số nhà nếu cần. Người khác chỉ thấy khu vực ước chừng cho đến khi bạn duyệt yêu cầu của họ.
  - Bản đồ hiển thị đồ theo khu vực ước chừng. Nếu bạn cho phép vị trí, bản đồ sẽ mở ở khu vực của bạn, và trang chủ có thêm hàng "Gần bạn" với các món đồ ở gần.
  - Giờ trang chủ sẽ hỏi vị trí của bạn khi mở ra. Nếu bạn từ chối, mọi thứ khác vẫn dùng được. Vị trí của bạn chỉ ở trên thiết bị của bạn.
  - Khi đã biết vị trí của bạn, danh sách kết quả sẽ mở theo thứ tự "Gần nhất", và mỗi thẻ cho biết món đồ cách bạn khoảng bao xa.
  - Trên điện thoại, đăng đồ giờ đi từng câu hỏi một, cuối cùng có bước kiểm tra lại tất cả. Chạm "Quay lại" hoặc vuốt để quay lại khi muốn sửa câu trả lời.
  - Bạn có thể hủy yêu cầu của mình cho đến khi nhận đồ.

37.2 đến 37.9: bản dịch sẽ có khi các chuỗi được đưa vào (P2).

## Thuật ngữ chờ xác nhận (ghi chú của người dịch, không phải nội dung trang)

Các từ dưới đây là cách dùng tạm thời trong bản dịch này và cần người dùng xác nhận. Sau khi xác nhận, hãy thay thống nhất trong toàn bộ file.

| Tiếng Anh | Tạm chọn | Phương án khác | Lý do |
|---|---|---|---|
| damage price | giá đền bù | mức đền bù, giá bồi thường, mức bồi thường hư hỏng, phí hư hỏng | “Giá” cho thấy đây là con số đặt trước; “đền bù” bao cả hư hỏng lẫn mất, thân thiện hơn “bồi thường” (nghe pháp lý hơn). Không dùng “tiền cọc” hay “tiền đặt cọc” vì trang không giữ tiền. Hiểu được ở cả hai miền. |
| lender | người cho mượn | chủ đồ, người cho, bên cho mượn | Rõ ràng và không mang màu ngân hàng. Không dùng “người cho vay” / “chủ nợ” vì “vay” gắn với tiền. |
| borrower | người mượn | bên mượn, người đi mượn | Ngắn, tự nhiên, cặp đôi với “người cho mượn”. Không dùng “người vay” / “con nợ”. |
| lend | cho mượn | cho mượn đồ | “Mượn” dùng cho đồ vật, “vay” dùng cho tiền; vì vậy chọn “cho mượn”. |
| borrow | mượn | mượn đồ, đi mượn | Động từ chuẩn ở cả hai miền. |
| queue (danh từ) | hàng chờ | danh sách chờ, hàng đợi | “Hàng chờ” ngắn, vừa thanh điều hướng. “Danh sách chờ” rõ hơn nhưng dài hơn. “Hàng đợi” nghe như thuật ngữ tin học. |
| queue (động từ) / Queue it / Join the queue | xếp hàng | vào hàng chờ, đăng ký chờ | “Xếp hàng” quen thuộc ở cả hai miền. |
| pre-alpha | pre-alpha (không dịch) | bản thử nghiệm sớm, phiên bản sơ khai, bản tiền alpha | Huy hiệu giữ tiếng Anh; trong câu văn giải thích là “phiên bản thử nghiệm sớm”. |
| gear | đồ dùng / đồ (một món: món đồ) | đồ nghề, thiết bị, trang bị, vật dụng | “Đồ dùng” trung tính, ai cũng hiểu. “Trang bị” có chất game (như trang bị nhân vật) nhưng lạ khi nói về máy ảnh hay lều. “Đồ nghề” thiên về dụng cụ làm nghề, hơi miền Bắc. “Thiết bị” quá trang trọng. |
| listing | tin đăng | bài đăng, món đồ đã đăng | “Tin đăng” quen thuộc từ các trang rao vặt; có chút màu mua bán, nếu không muốn có thể đổi sang “bài đăng”. |
| list (động từ) / List your gear | đăng / Đăng đồ của bạn | đưa lên, cho mượn đồ | Ngắn, khớp với “tin đăng”, nút “Đăng tin” và nhãn “Đăng” trên thanh dưới cùng. |
| catalogue | kho đồ | danh mục, kho đồ dùng, thư viện đồ | “Kho đồ” có chất game (giống túi đồ / kho đồ trong game) và ngắn. “Danh mục” trùng với nghĩa category nên tránh. |
| handoff | giao nhận | trao đồ, bàn giao, gặp trao đồ | “Giao nhận” bao cả lúc đưa và lúc nhận. “Bàn giao” trang trọng hơn. |
| Returned OK | Trả lại nguyên vẹn | Đã trả, còn tốt; Trả đồ ổn | Rõ nghĩa, không mơ hồ. Dài hơn tiếng Anh. |
| Damaged or lost | Hư hỏng hoặc mất | Hư hoặc mất, Hỏng hoặc thất lạc, Bị hư hỏng hoặc bị mất | “Hư” là từ miền Nam, “hỏng” là từ miền Bắc; ghép “hư hỏng” thì cả hai miền đều dùng được. “Mất” phổ thông; “thất lạc” trang trọng hơn. |
| the arcade (bỏ ngày 2026-12-25) | — | — | Sau khi đổi tên thành Lanaut, không dùng “the arcade” nữa: “Join the arcade” nay là “Join Lanaut” (Gia nhập Lanaut), và Lanaut không dịch. |
| Report | Báo cáo | Báo vi phạm, Tố cáo | “Báo cáo” là từ các ứng dụng phổ biến ở Việt Nam hay dùng cho việc báo nội dung hoặc tài khoản vi phạm, nên vẫn hợp khi nút Báo cáo nay chỉ dùng cho lạm dụng, nội dung không an toàn hoặc giả mạo. “Báo vi phạm” rõ hơn nhưng dài hơn. “Tố cáo” quá nặng. Không còn dùng “Phản hồi” làm phương án vì dễ lẫn với Gửi góp ý. |
| Send feedback / feedback | Gửi góp ý / góp ý | Gửi phản hồi, Phản hồi, Ý kiến đóng góp, Báo lỗi | “Góp ý” bao cả báo lỗi lẫn ý tưởng, nhẹ nhàng và khác hẳn “Báo cáo”, nên người dùng không lẫn hai nút. “Phản hồi” cũng phổ biến nhưng còn có nghĩa là trả lời (dễ lẫn với “phản hồi trong 48 giờ” ở mục 10). “Báo lỗi” chỉ bao được loại Lỗi. Dùng thống nhất ở mục 1, 8, 9, 15 và 19. Ba loại góp ý: Lỗi / Ý tưởng / Khác. |
| Me (thanh dưới cùng) | Tôi | Cá nhân, Tài khoản, Của tôi | “Tôi” là nhãn quen thuộc ở các ứng dụng mua sắm tại Việt Nam và ngắn nhất. Lưu ý: ô đánh dấu ở 6b, 11, 12 cũng dùng “Tôi” ở ngôi thứ nhất, không gây nhầm lẫn. |
| Repeat (trong khẩu hiệu) | Chơi lại. | Chơi tiếp., Thêm ván nữa., Lặp lại. | “Chơi lại” có chất game (như nút chơi lại ở máy arcade) và ngắn. “Lặp lại” đúng nghĩa đen nhưng khô. |
| cách xưng hô (you) | giao diện: bạn (thân mật); mục 8 và 15 (trang pháp lý): Quý vị (trang trọng); trang luôn tự xưng: chúng tôi | quý khách, người dùng (ngôi thứ ba), cậu, mình; tự xưng: tụi mình (miền Nam) / bọn mình (miền Bắc) | Giao diện dùng “bạn”: thân thiện, trung tính, phổ biến trong ứng dụng ở cả hai miền. Theo quyết định của chủ trang, hai trang pháp lý (mục 8 /terms và mục 15 chính sách quyền riêng tư) dùng “Quý vị”, viết hoa chữ Q, dùng thống nhất cả khi làm chủ ngữ lẫn sở hữu (“của Quý vị”); câu mệnh lệnh dùng “vui lòng” thay cho “hãy” / “đừng”. “Quý vị” là cách xưng hô trang trọng, lịch sự quen thuộc trong điều khoản và thông báo chính thức ở Việt Nam, áp dụng được cho một hay nhiều người và không gắn với vùng miền. “Quý khách” mang màu dịch vụ trả tiền, không hợp với trang phi lợi nhuận. “Người dùng” ở ngôi thứ ba được giữ khi bản gốc nói về người dùng nói chung, nhưng không dùng để thay “you” vì làm câu mệnh lệnh và câu sở hữu thiếu tự nhiên. “Tụi mình” / “bọn mình” thân hơn nhưng mang màu vùng miền. Ô đánh dấu dùng “Tôi”; “you two” trong giao diện dịch là “hai bạn”. |
| Browse | Khám phá | Xem, Duyệt, Tìm | Dùng thống nhất cho bước 1, nút “Khám phá kho đồ”, “Bắt đầu khám phá” và thanh dưới cùng. |
| click / tap | nhấn / chạm | bấm (miền Nam hay dùng), ấn (miền Bắc hay dùng) | “Nhấn” và “chạm” trung tính, hai miền đều dùng trong ứng dụng. |
| thank you | cảm ơn | cám ơn | “Cảm ơn” là chính tả chuẩn; “cám ơn” phổ biến ở miền Nam, cả hai đều đúng. |
| analytics / Web Analytics | phân tích truy cập (dịch vụ phân tích truy cập, dữ liệu phân tích); tên sản phẩm Vercel Web Analytics giữ nguyên | phân tích web, thống kê truy cập, phân tích lưu lượng | “Phân tích truy cập” cho người đọc thấy rõ thứ được phân tích là các lượt truy cập trang, không phải dữ liệu tài khoản. “Phân tích web” cũng phổ biến nhưng mơ hồ hơn với người không rành công nghệ. Khi đã rõ ngữ cảnh thì rút gọn thành “dữ liệu phân tích”. Dùng ở mục 15. |
| cookie / cookies | cookie (không dịch, không thêm “s”) | tệp cookie, tệp lưu trữ tạm, bánh quy | Trang web và văn bản quyền riêng tư ở Việt Nam thường giữ nguyên từ “cookie”; tiếng Việt không chia số nhiều nên dùng “các cookie”. File đã dùng “cookie” ở mục 15 trước đây. “Bánh quy” là dịch nghĩa đen, không dùng. |
| Appearance / theme | Giao diện (cả tiêu đề mục, nhãn nhóm và “Theme: {theme}”; khóa “Theme: {theme}” bị bỏ ngày 2026-11-01 cùng nút trên thanh đầu trang ở máy tính và được khôi phục cùng ngày cho bảng chọn giao diện ở chân trang) | Chủ đề, Hình thức, Chế độ hiển thị | “Giao diện” là chữ iPhone, máy Mac và YouTube tiếng Việt dùng cho việc chọn sáng / tối. “Chủ đề” cũng có trong một số ứng dụng Google nhưng dễ hiểu nhầm là đề tài. Tiếng Anh tách Appearance và Theme; tiếng Việt dùng một từ cho cả hai là bình thường. |
| System / Light / Dark | Tự động / Sáng / Tối | Hệ thống, Theo hệ thống, Theo thiết bị / Chế độ sáng / Chế độ tối | “Tự động” theo cách gọi của Apple, đọc tự nhiên trong câu mô tả. “Hệ thống” sát nghĩa tiếng Anh (Google dùng “Mặc định hệ thống”) nhưng khi đứng một mình hơi khó hiểu với người không rành công nghệ. |
| dark mode | chế độ tối | giao diện tối, chế độ ban đêm | Cách gọi phổ biến trên điện thoại và ứng dụng ở Việt Nam. |
| hash | giá trị băm (hash) | mã băm, hàm băm, hash (không dịch) | “Băm” là thuật ngữ tin học tiếng Việt chuẩn; “giá trị băm” chỉ đúng kết quả được tạo ra (không phải hàm). Giữ “(hash)” trong ngoặc ở lần đầu cho người quen thuật ngữ tiếng Anh. |

## Câu hỏi cần phối hợp hoặc cần code hỗ trợ (ghi chú của người dịch)

1. **“[message removed]”** (đã giải quyết ngày 2026-11-05): cơ sở dữ liệu (`supabase/05-messages-and-deletion.sql`) vẫn ghi nội dung tin nhắn của người dùng đã xóa tài khoản bằng chuỗi tiếng Anh `[message removed]`, nhưng từ đợt tin nhắn, code không hiển thị nội dung đã lưu nữa mà hiển thị khóa “[message removed]” trong từ điển, dịch là “[tin nhắn đã bị xóa]”. Mục 15, mục 17.7 và trang quyền riêng tư dùng bản dịch này.
2. **Từ xác nhận DELETE:** giữ tiếng Anh `DELETE` vì code so khớp chính xác chuỗi này. Muốn người dùng gõ “XÓA” thì cần code hỗ trợ, và nên chấp nhận cả “XOA” không dấu. Lưu ý thêm: nhiều người dùng Việt Nam luôn bật bộ gõ tiếng Việt (Telex/VNI, ví dụ Unikey hay bộ gõ của điện thoại). Ở một số chế độ gõ, chuỗi “DELETE” có thể bị biến thành chữ có dấu (ví dụ chữ E thứ hai bị hiểu là dấu mũ cho chữ E trước đó). Cần thử thực tế; nếu xảy ra, có thể thêm một dòng nhắc tắt bộ gõ tiếng Việt, hoặc để code chấp nhận cả biến thể.
3. **Định dạng {left} và {amount}:** tiếng Việt cần thời lượng dạng “5 giờ”, “2 ngày”, “30 phút” (không có số nhiều). Số tiền cần định dạng theo ngôn ngữ: tiếng Việt dùng dấu chấm phân cách hàng nghìn và dấu phẩy cho phần thập phân (ví dụ “150.000 ₫”). Vì thế ở 17.9 con số 2,000 được viết thành 2.000; code đếm ký tự nên định dạng theo locale. Đơn vị tiền tệ (CAD hay VND) do code quyết định.
4. **{listing / user}:** tiếng Việt cần hai câu đầy đủ, không ghép chuỗi: “Báo cáo tin đăng này” / “Báo cáo người dùng này”. Từ chỉ định “này” đứng sau danh từ.
5. **Ngày của điều khoản và chính sách quyền riêng tư:** copy-en.md hiện ghi “Oct 19, 2026” ở mục 8 và 15; bản dịch viết là “Ngày 19 tháng 10 năm 2026”. Một phiên bản cũ có năm 2025, có vẻ là lỗi đánh máy; nếu ngày tiếng Anh thay đổi lần nữa thì bản dịch cần cập nhật theo. Đề nghị chủ trang xác nhận. Cập nhật (2026-10-20): hai ngày trong bản tiếng Anh nay là "Oct 20, 2026" và bản dịch đã được đồng bộ; đây vẫn là ngày tạm, cần đổi thành ngày công bố thật trước khi ra mắt (xem TODO ở mục 8 và 15).
6. **Hiệu lực pháp lý theo ngôn ngữ:** khi các bản điều khoản tiếng Anh và tiếng Việt cùng tồn tại, bản nào được ưu tiên là quyết định của luật sư. Bản dịch không tự thêm điều khoản nào về việc này. Nếu trang có người dùng ở Việt Nam, luật sư có thể cần xem thêm quy định về bảo vệ dữ liệu cá nhân của Việt Nam; đây chỉ là ghi chú cho luật sư, không phải nội dung trang. Cập nhật (2026-10-20): người dùng đã quyết định các trang điều khoản và quyền riêng tư bản dịch sẽ hiển thị thông báo rằng đây là bản dịch không chính thức và bản tiếng Anh sẽ được áp dụng (câu chữ trong docs/i18n-legal-notice.md). Thông báo này có hiệu lực pháp lý như mong muốn ở từng nước hay không vẫn do luật sư quyết định.
7. **Phông chữ và dấu tiếng Việt:** `app/[locale]/layout.tsx` đang tải DM Sans và Space Mono chỉ với `subsets: ["latin"]`. Tiếng Việt cần các ký tự ngoài bộ latin cơ bản (ơ, ư, đ, ạ, ấ, ể, ỗ, ặ, ...). Tôi chưa kiểm chứng được DM Sans trên Google Fonts có bộ “vietnamese” hay không; nếu không có, trình duyệt sẽ lấy ký tự từ phông dự phòng, khiến một chữ bị trộn hai phông (rất dễ thấy ở tiêu đề đậm). Cần kiểm tra và nếu cần thì thêm subset “vietnamese” hoặc chọn phông có hỗ trợ tiếng Việt cho tiếng Việt. Dấu chồng hai tầng (ví dụ “Ấ”, “Ể”, “Ỗ” ở chữ hoa) cần chiều cao dòng đủ lớn: kiểm tra tiêu đề có line-height chặt, chữ in hoa (text-transform: uppercase) và nút/huy hiệu có overflow hidden để dấu không bị cắt.
8. **Độ dài chuỗi:** tiếng Việt thường dài hơn tiếng Anh khoảng 20 đến 40 phần trăm về số ký tự, vì mỗi từ gồm nhiều âm tiết viết rời. Cần kiểm tra trên màn hình điện thoại hẹp: “Trả lại nguyên vẹn”, “Hư hỏng hoặc mất”, “Xóa tài khoản của tôi”, “Gửi liên kết đặt lại”, “Bắt đầu khám phá”, và các nhãn thanh dưới cùng (từ ngày 2026-10-31 có bốn nhãn: “Trang chủ”, “Cho mượn”, “Tin nhắn”, “Tôi”). Trình duyệt có thể ngắt dòng giữa hai âm tiết của một từ ghép (ví dụ “Tin / nhắn”); với nhãn ngắn nên dùng `white-space: nowrap`.
9. **Không có giống và số ngữ pháp:** tiếng Việt không chia giống hay số nhiều, nên {n}, {amount}, {Lender}, {Name} không cần quy tắc số nhiều hay giống. Ngôi thứ ba trung tính dùng “họ” hoặc nhắc lại vai trò (“người cho mượn”). Thứ tự từ quanh biến giữ chỗ có thể khác tiếng Anh (ví dụ “{item} với {Name}”), nên code phải dùng chuỗi mẫu đầy đủ, không ghép từng mảnh.
10. **Chuẩn hóa Unicode và chính tả dấu:** văn bản tiếng Việt nên lưu ở dạng NFC. Bản dịch này đặt dấu theo kiểu mới (“xóa”, “hòa”, “thỏa”); kiểu cũ (“xoá”, “hoà”, “thoả”) cũng đúng nhưng cần chọn một kiểu và dùng thống nhất. Nếu code tìm kiếm hoặc so khớp chuỗi tiếng Việt, nên chuẩn hóa NFC trước.
