# Game Thả bom thúi

Game web 3D, màn hình dọc, chơi bằng một ngón tay. Chủ dự án không biết code.

## Cách làm việc
- Đọc `docs/NOI-DUNG-GAME.md` trước khi làm. Đó là bản nội dung chuẩn.
- Báo cáo bằng tiếng Việt, lời thường, ngắn: đã làm gì, link chơi thử, 3 điều cần thử, điều còn thiếu.
- Mỗi phiên chỉ làm đúng việc được giao, không làm lấn sang việc sau.
- Dừng lại và hỏi khi: nội dung mâu thuẫn, cần trả tiền, cần tài khoản mới, hoặc muốn đổi cách chơi.

## Kỹ thuật
- Three.js r147 (`lib/three.min.js`) và JavaScript thuần, không có bước build. Mở qua máy chủ web, không mở file trực tiếp.
- `js/rules.js` chỉ chứa luật, không vẽ gì. `js/main.js` nối luật với hình, tiếng và giao diện.
- Số liệu nằm trong `data/`: `mon-an.json` (món ăn), `luat.json` (thời gian, tim, người nhìn, tiếng ồn). Chỉnh độ khó ở đây, không sửa code.
- Hình dựng bằng khối 3D trong `js/scene.js`, `js/people.js`, `js/girl.js`, `js/food.js`. Bảng màu: xanh dương, hồng, trắng, tím, be, nâu, dịu mắt. Nhân vật nữ mặc đồ hồng.
- Phải nhẹ cho điện thoại yếu: vật đứng yên thì gộp bằng `mergeStatic`, không thêm hiệu ứng rơi hoặc bay hàng loạt.

## Trước khi báo xong
- `node --test tests/*.mjs` phải đạt hết. Đổi độ khó thì xem bảng tỉ lệ thắng bằng `BANG=1 node tests/rules.test.mjs`.
- Chạy thử ở khung 390×760, chụp màn hình, không có lỗi trong console.

## Không được
- Không quảng cáo, không đăng nhập, không thu thập dữ liệu người chơi.
- Chỉ dùng hình và âm thanh tự tạo hoặc có giấy phép rõ ràng, ghi vào `docs/GIAY-PHEP.md`.
