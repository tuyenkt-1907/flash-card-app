# Flash card Mimikara N3

App học 880 từ vựng Mimikara N3 bằng flash card. Chạy ngay trong trình duyệt, không cần cài đặt hay internet.

## Cách học

Bấm đúp vào file **`index.html`** để mở bằng Chrome hoặc Edge.

| Thao tác | Chuột | Bàn phím |
|---|---|---|
| Lật thẻ | Bấm vào thẻ | `Space` |
| Đã nhớ (bỏ thẻ khỏi lượt này) | ✓ Đã nhớ | `→` |
| Chưa nhớ (thẻ quay lại sau 3 thẻ) | ✗ Chưa nhớ | `←` |
| Nghe phát âm | 🔊 | `S` |

- **Chế độ**: *Flash card* (lật thẻ, tự đánh giá) hoặc *Trắc nghiệm* (chọn 1 trong 4 đáp án, phím `1`–`4`, `Enter` để sang câu tiếp). Trong chế độ trắc nghiệm, chọn đúng được tính là "đã nhớ", chọn sai thì từ quay lại sau. Hai chế độ dùng chung tiến độ.
- **Bài**: học một bài hoặc tất cả.
- **Mặt trước**: hiện chữ Nhật (đoán nghĩa) hoặc nghĩa tiếng Việt (đoán chữ Nhật).
- **Ôn cả từ đã nhớ**: mặc định chỉ hiện từ chưa nhớ; tick vào để ôn hết.
- Tiến độ lưu trong trình duyệt. Dùng trình duyệt khác hoặc cửa sổ ẩn danh sẽ không thấy tiến độ cũ.

## Khi sửa file Excel

Sửa xong file Excel, mở Terminal trong thư mục này và chạy:

```
python convert-excel-to-vocab.py
```

Lệnh này tạo lại file `vocab.js`. Sau đó tải lại trang (F5).

## Các file

| File | Vai trò |
|---|---|
| `index.html` | Trang app, mở file này để học |
| `flash-card-app.js` | Điều khiển giao diện: lật thẻ, nút bấm, lưu tiến độ |
| `flash-card-styles.css` | Màu sắc, bố cục |
| `study-queue.js` | Logic chọn thẻ tiếp theo |
| `study-queue.test.js` | Kiểm tra logic chọn thẻ (`node --test`) |
| `quiz-mode-view.js` | Màn hình trắc nghiệm |
| `quiz-choices.js` | Tạo 4 đáp án, ưu tiên đáp án sai lấy từ cùng bài |
| `quiz-choices.test.js` | Kiểm tra logic tạo đáp án |
| `convert-excel-to-vocab.py` | Chuyển Excel sang `vocab.js` |
| `vocab.js` | Dữ liệu từ vựng, được tạo tự động, đừng sửa tay |
