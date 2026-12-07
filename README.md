# Ôn từ tiếng Trung

Trang ôn từ vựng tĩnh, không cần cài đặt thư viện hay máy chủ. Nhập mỗi từ trên
một dòng, bắt đầu ôn để xáo trộn danh sách, rồi chuyển từ bằng nút hoặc phím
Space.

Trang học: <https://ktthanh167.github.io/on-luyen-tieng-Trung/>

Các bộ từ đã ôn được lưu trong bộ nhớ của trình duyệt để bạn có thể mở lại từ
lịch sử vào lần sau. Dữ liệu chỉ có trên trình duyệt và thiết bị đó, không được
đồng bộ hay chia sẻ giữa các bạn. Xóa dữ liệu trang web trong trình duyệt cũng
sẽ xóa lịch sử này.
Mặc định lịch sử hiển thị ba bộ gần nhất; chọn **Xem thêm** để mở toàn bộ.
Dùng nút `…` để đổi tên hoặc nút `×` để xóa một bộ sau khi xác nhận.
Trong cùng phiên, nếu quay lại danh sách và bắt đầu lại mà không chỉnh sửa từ,
hệ thống sẽ không tạo thêm bộ trùng; danh sách đã thay đổi sẽ được lưu thành bộ mới.

## Đưa trang lên GitHub Pages

1. Tạo một repository **Public** mới trên GitHub. Không chọn tạo README hoặc
   thêm tệp nào khác khi tạo repository.
2. Mở PowerShell tại thư mục dự án, rồi chạy các lệnh sau. Thay
   `<USERNAME>` và `<REPO>` bằng tên tài khoản và tên repository của bạn:

   ```powershell
   git init -b main
   git add index.html styles.css app.js README.md .github/workflows/deploy.yml
   git commit -m "Add Chinese vocabulary review site"
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```

3. Trong repository trên GitHub, vào **Settings → Pages**, chọn
   **GitHub Actions** làm nguồn triển khai.
4. Chờ workflow **Deploy static site to GitHub Pages** chạy thành công trong
   thẻ **Actions**. Địa chỉ trang sẽ là
   `https://<USERNAME>.github.io/<REPO>/`.

Các lần push tiếp theo lên nhánh `main` sẽ tự động cập nhật trang.
