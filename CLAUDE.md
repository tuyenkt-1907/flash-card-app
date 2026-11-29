# CLAUDE.md

App flash card học 880 từ vựng tiếng Nhật *Mimikara Oboeru N3*. Web tĩnh, chạy trong trình duyệt.
Live: https://tuyenkt-1907.github.io/flash-card-app/ (GitHub Pages, deploy từ nhánh `main`, thư mục gốc).

## Người dùng

- Người dùng không chuyên code. Trả lời bằng tiếng Việt tự nhiên, dễ hiểu: nói app thay đổi gì và dùng thế nào, không đi sâu vào code.
- Khi người dùng nói "publish" / "đưa lên mạng": chạy test → commit → push → kiểm tra trang live đã cập nhật.

## Stack và quy tắc

- HTML/CSS/JavaScript thuần. Không framework, không build, không npm dependency. Script nạp bằng `<script>` trong `index.html`, theo thứ tự:
  `vocab.js` → `study-queue.js` → `spaced-repetition-schedule.js` → `quiz-choices.js` → `quiz-mode-view.js` → `flash-card-app.js`.
- Logic để trong module thuần (UMD: `module.exports` khi chạy Node, `window.X` khi chạy trình duyệt), có test `*.test.js`. Viết test đỏ trước, sửa code sau.
- Mỗi file code dưới 200 dòng. `flash-card-app.js` đã gần chạm mức, nên giao diện mới tách ra file riêng (như `quiz-mode-view.js`).
- Tên file kebab-case, đọc tên là biết file làm gì. Commit theo Conventional Commits.

## Lệnh

- Test: `node --test` (Node 24, chỉ dùng `node:test` có sẵn).
- Tạo lại dữ liệu sau khi sửa Excel: `python convert-excel-to-vocab.py` (chỉ dùng thư viện chuẩn của Python). Lệnh in ra số từ của từng bài để đối chiếu.
- Deploy: `git push` lên `main`, GitHub Pages cập nhật sau khoảng 1–2 phút.

## Dữ liệu — đừng phá

- `vocab.js` được sinh tự động (`window.VOCAB`, mỗi phần tử có `{id, lesson, lessonTitle, word, reading, meaning}`). Không sửa tay. Dùng `.js` chứ không dùng JSON vì mở bằng file:// thì `fetch()` bị chặn.
- File Excel nguồn có bản quyền và chỉ có trên máy người dùng. `.gitignore` đã loại `*.xlsx`, không bao giờ commit file này.
- Tiến độ học lưu trong localStorage, key `mimikara-n3-flashcard`, dạng
  `{progress: {[id]: {box, due}}, lesson, mode: "jp"|"vn", studyMode: "card"|"quiz"}`.
  Dạng cũ `{known: [ids]}` được chuyển sang tự động (`loadProgress`). Đổi dạng lưu thì phải giữ phần chuyển dữ liệu cũ và có test, vì đây là tiến độ thật của người dùng.
- Lịch ôn (Leitner): box 0 = đang học; nhớ đúng thì lên box (tối đa 6), hẹn ôn sau 1/3/7/14/30/60 ngày, tính đến 0 giờ theo giờ địa phương; quên thì về box 0. Ôn sớm hơn hạn không được lên box.

## Ngữ cảnh thêm

- `README.md`: hướng dẫn sử dụng cho người dùng.
- Ghi chú bàn giao chi tiết (quyết định, cách đã kiểm tra, rủi ro), chỉ có trên máy người dùng:
  `.takumi/outputs/handoffs/flash-card-app-mimikara-n3-20261129-1543.md`.
