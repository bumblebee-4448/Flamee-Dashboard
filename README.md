# Flamee Admin

Dashboard quản trị React/TypeScript/Vite dùng font Be Vietnam Pro và bảng màu Flamee. Entry hiện tại là `src/app/BillingDashboard.tsx`, được tải từ `src/main.tsx` cùng `src/style/admin.css`.

## Nguồn dữ liệu chung

Cả Tổng quan, Người dùng và Gói thành viên dùng chung `src/app/paymentData.ts`. `billingAnalytics.ts` tổng hợp trực tiếp các bill theo tháng, gói và ngày thanh toán. Không dùng dữ liệu người dùng, doanh thu hoặc hành vi sử dụng mô phỏng của các màn trước.

| Tháng | Người thanh toán | Bill | Gắn kết | Trọn vẹn | Đã thanh toán |
| --- | ---: | ---: | ---: | ---: | ---: |
| 10/2026 | 8 | 8 | 8 | 0 | 632.000đ |
| 11/2026 | 16 | 16 | 8 | 8 | 1.664.000đ |
| Cả hai tháng | 24 | 24 | 16 | 8 | 2.296.000đ |

Nguồn gốc: 24 ảnh trong `D:/Flamee-bill/Bill_Thanh_Toan_Thang_10_11`. Mỗi bản ghi lưu tên người dùng, gói, số tiền, thời điểm có offset +07:00 và đường dẫn nguồn để đối chiếu. Họ tên lấy từ người chuyển trên ảnh khi có; nếu không có, lấy phần đầu tên file do người dùng cung cấp. Hậu tố Trường/Minh/Hồng/Nghi/Nhân/Huy là thành viên nhóm và không trở thành trường người dùng hoặc nội dung tìm kiếm.

BILL-001…BILL-024 là mã đối chiếu nội bộ, không phải mã tài khoản hoặc mã giao dịch ngân hàng. Không gộp hai họ tên khác nhau như Nguyễn Tiến Đạt và Nguyễn Hoàng Tiến Đạt. Bộ bill hiện tại có 24 họ tên đầy đủ khác nhau và 24 ảnh có hash khác nhau.

## Tổng quan

- Chọn Tháng 10, Tháng 11 hoặc Tổng để đổi cả giá trị KPI lẫn caption thời gian. Tổng chỉ gồm hai tháng trong bộ nguồn: 24 người, 24 bill, 2.296.000đ, gồm 16 Gắn kết và 8 Trọn vẹn. `billingPeriodReport` tính tổng trực tiếp từ chứng từ và đếm người duy nhất, không cộng lại các số hiển thị hoặc nhân giá niêm yết.
- KPI: doanh thu đã thanh toán, số người thanh toán, số bill Gắn kết và số bill Trọn vẹn. Đây là chỉ số có chứng từ; bill không cung cấp số phiên app, trạng thái hoạt động hoặc ngày tạo tài khoản.
- Biểu đồ miền so sánh tiền thanh toán lũy kế hoặc số bill theo từng ngày. Tháng 10 màu cam/đường nét đứt, tháng 11 màu san hô/đường liền; hai miền chồng lên nhau, không cộng dồn. Tổng tiền và số bill từng tháng hiển thị ngay trên chart, trục tiền ghi đơn vị triệu đồng. Tháng 10 có 31 ngày; tháng 11 có 30 ngày. Không tạo số liệu cho ngày không tồn tại.
- Tooltip theo con trỏ được gộp bằng requestAnimationFrame, giữ một DOM node và tự đổi phía/giới hạn theo khung biểu đồ. Thẻ hiển thị số lũy kế, tiền và bill trong ngày của cả hai tháng cùng chênh lệch. Rời chart/Escape đóng thẻ; hỗ trợ chạm và phím trái/phải/Home/End. Các đường/miền được memo hóa để không dựng lại khi chỉ di chuyển con trỏ.
- Biểu đồ tròn có hai phần đúng tỷ trọng số bill từng gói. Tâm vòng là tổng số bill, không dùng tỷ lệ Trọn vẹn làm số tổng. Tháng 10: 8 bill Gắn kết/100%, không vẽ phần Trọn vẹn bằng 0; tháng 11: 8 Gắn kết/50% và 8 Trọn vẹn/50%. Rê chuột hoặc focus vào phần vòng/chú giải hiển thị số bill, phần trăm và tiền của gói đó.
- Cơ cấu gói, thanh toán gần đây và bảng đối chiếu hai tháng đều dùng cùng kết quả tổng hợp.
- Number Ticker chỉ chạy ở lần mount Tổng quan đầu tiên sau khi tải app. Đổi tháng cập nhật số ngay; quay lại Tổng quan không chạy lại. Reload trang bắt đầu một lượt tải app mới. Reduced motion bỏ animation.

## Chuyển động và tải nội dung

- MotionConfig dùng reducedMotion="user". Nền chọn của sidebar và bộ lọc kỳ dùng shared layout indicator; nút có phản hồi nhấn/thả, còn các card chỉ đổi viền/bóng khi hover để giữ hitbox biểu đồ ổn định.
- Chuyển trang dùng opacity/translate ngắn 260ms, không đợi hiệu ứng thoát mới đổi dữ liệu. Nội dung xuất hiện theo nhịp với delay tối đa 180ms; animation kết thúc, không chạy vòng lặp khi idle.
- Đổi kỳ cập nhật số ngay và dùng Web Animations API cho cue opacity/translate 170ms; giữ nguyên Number Ticker/input/chart DOM. Thao tác liên tiếp hủy animation cũ thay vì xếp hàng. Thay bộ lọc hoặc trang bảng có cùng cue; gõ tìm kiếm không kích hoạt lại animation bảng mỗi phím.
- Bill preview có vùng ảnh cố định để giảm đổi bố cục. Skeleton chỉ tồn tại khi ảnh thực sự chưa tải xong, kết thúc từ onLoad/onError; không chèn thời gian chờ giả. Ảnh fade-in khi sẵn sàng, có nhánh lỗi và thử lại.
- CSS reduced motion bỏ stagger, chuyển động hover/press và pulse skeleton. Logic chuyển trang/bộ lọc vẫn chạy ngay.
- Tham khảo API: https://motion.dev/docs/react-layout-animations và https://motion.dev/docs/react-accessibility.

## Người dùng và bill

- Tìm họ tên có/không dấu hoặc mã chứng từ; lọc tháng và gói bằng Select của shadcn/ui.
- Nút Xem chi tiết dùng shadcn Button, mở shadcn Dialog với thông tin và ảnh bill đúng mã người dùng.
- Theo yêu cầu hiển thị bill, 24 bản sao nguyên ảnh nằm trong `src/assets/receipts/BILL-xxx.jpg`; `receiptImages.ts` ánh xạ mã sang URL asset của Vite. Các ảnh được đưa vào bản build và chỉ được tải bởi trình duyệt khi mở tương ứng. Ảnh nguồn ngoài repo không bị sửa.
- Không tạo email, ngày đăng ký, trạng thái ghép đôi hoặc thao tác khóa tài khoản từ bill.
- Mobile hiển thị bản ghi dạng danh sách; tablet giữ bảng có vùng cuộn riêng. Popup có cuộn trong viewport và liên kết mở ảnh gốc.

## Gói thành viên

`membershipPlans.ts` chứa danh mục Cơ bản (0đ), Gắn kết (79.000đ/tháng), Trọn vẹn (129.000đ/tháng). Số bill và doanh thu từng gói lọc theo tháng được lấy từ chứng từ; số tiền thanh toán giữ nguyên độc lập với giá niêm yết có thể chỉnh trong phiên.

Gói Cơ bản không có bill trong bộ nguồn; điều này không xác nhận số người dùng miễn phí của app. Giá niêm yết sửa trong phiên có toast phản hồi, không ghi API/database hoặc sửa lịch sử thanh toán.

Bộ lọc kỳ dùng chung lựa chọn giữa Tổng quan và Gói thành viên. Ở chế độ Tổng: doanh thu Gắn kết 1.264.000đ, Trọn vẹn 1.032.000đ, tổng 2.296.000đ; tỷ trọng bill gốc là 16/24 và 8/24 (phần trăm hiển thị làm tròn).

## Component và nhận diện

- shadcn/ui Button, Select và Dialog tải từ registry chính thức `https://ui.shadcn.com/r/styles/new-york-v4/{name}.json`, lưu ở `src/components/ui/`, kèm giấy phép MIT. Imports được điều chỉnh sang các Radix package hiện có và utility `cn` cục bộ. Token Tailwind v4 ánh xạ vào bảng màu Flamee.
- Magic UI Number Ticker và Blur Fade lưu ở `src/components/magicui/`, tải từ registry chính thức `https://magicui.design/r/{name}.json`, kèm giấy phép MIT; Number Ticker được chỉnh locale vi-VN, reduced motion, một lượt animation và cập nhật số tức thì sau đó.
- Font được phục vụ cục bộ từ @fontsource/be-vietnam-pro, không yêu cầu tải Google Fonts khi mở trang.
- Logo dùng nguyên ảnh `flamee-mobile/src/public/Flamee.png`, giữ tỷ lệ gốc, bản sao ở `src/assets/`. Sidebar không có workspace phụ, slogan hoặc nút sáng/tối.

## Chạy tại máy

```bash
npm install
npm run dev
```

Vite thường mở tại `http://localhost:3000`; nếu cổng được dùng, chọn cổng kế tiếp.

```bash
npm run build
```

Lệnh build bao gồm TypeScript. Dashboard hiện sử dụng dữ liệu tĩnh được đối chiếu từ bill, chưa kết nối API tài khoản hoặc thanh toán trực tiếp.

## Kiểm tra cập nhật đồng bộ

- Production build/TypeScript đạt. Đối chiếu doanh thu tháng, cơ cấu gói, tổng lũy kế cuối tháng và tổng lượt thanh toán từ dữ liệu ngày đã đạt.
- 24 ảnh trong app có SHA-256 khớp ảnh nguồn theo đúng BILL-ID.
- 19 kiểm tra trong trình duyệt đạt: cập nhật KPI tức thì sau đổi tháng, không chạy lại ticker khi quay lại Tổng quan, caption đúng tháng, shadcn Select/Button/Dialog, ảnh bill đúng người, xóa dòng giải thích cũ, đồng bộ Gói thành viên và bảo toàn doanh thu lịch sử khi sửa giá niêm yết. Giá thử được trả về giá ban đầu sau kiểm tra.
- Đã đo cả ba trang ở 390/768/1440/1920px: không tràn ngang. Đã xem render popup bill trên desktop và mobile, kiểm tra ảnh tải được và thao tác đóng popup.
- Lượt tinh chỉnh chart: kiểm tra hàm chọn ngày/giới hạn tooltip và tỷ trọng gói đạt. 25 kiểm tra chart trong trình duyệt đạt trên desktop 1440px và mobile 390px/320px, gồm hover đúng ngày/đúng tiền, cập nhật thẻ tại chỗ, mép chart, ngày 31, chạm, bàn phím, vòng tròn tháng 10/11 và chuyển loại chart. Nhãn báo cáo góc trên đã bỏ.
- Lượt motion/Tổng: đối chiếu report tổng với hai tháng và tổng gói đạt; build/TypeScript đạt. 23 kiểm tra trình duyệt đạt, gồm lựa chọn Tổng, đổi lọc nhanh, giữ ticker DOM, số cập nhật tức thì, giữ kỳ giữa hai trang, ảnh bill/skeleton và chuyển trang. Kiểm tra sau khi hoàn tất hiệu ứng: không còn animation chạy và opacity nội dung/card bằng 1. Cả ba trang không tràn ngang ở 320/390/768/1440/1920px.
