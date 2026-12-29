# Phố người Hoa · bản mô phỏng 3D (28/12/2026)

Bản dựng lại trò chơi trong video cô gửi: phố người Hoa 3D có nhân vật đi lại, tiệm có phòng trong, bảng nhiệm vụ, hội thoại 3 lượt với NPC, câu hỏi cuối xếp từ, thưởng Xu, menu Khám phá với 8 bài "Làm quen tiếng Trung", ngữ pháp, từ & chữ, bản đồ. Toàn bộ là HTML/CSS/JS thuần + Three.js chép sẵn trong `lib/`, không cần mạng, không cần cài gì.

## Mở chơi

- Bản trên mạng (GitHub Pages, repo GAME-HOI-THOAI, tải 29/12/2026): https://zqing2455-droid.github.io/GAME-HOI-THOAI/pho-nguoi-hoa-3d/ . Có thể gửi link này cho học sinh.
- Mở `index.html` bằng Chrome/Safari/Edge là chạy. Nên mở toàn màn hình (F11 hoặc nút xanh của cửa sổ).
- Muốn chiếu cho lớp: cũng chỉ cần mở `index.html`. Có thể chép cả thư mục `mo-phong-3d/` sang máy khác hoặc USB.
- Trên điện thoại/máy tính bảng cũng chơi được (chạm xuống đường để đi, chạm nhân vật để nói chuyện), bảng hội thoại tự xếp xuống dưới.

## Chơi thế nào (giống video)

| Trong game | Làm gì |
|---|---|
| Nút đỏ **Bắt đầu** ở bảng nhiệm vụ | Nhân vật tự chạy tới chỗ NPC (vào tiệm nếu cần). Đang chạy nút thành "Đang đi · Bấm để dừng". |
| Đi tay | W A S D hoặc phím mũi tên; hoặc bấm chuột xuống đường. |
| Nhãn **E · Nói chuyện với 小陈** | Bấm phím E hoặc chạm vào nhân vật. NPC có nhiệm vụ: vào hội thoại; NPC khác (hoặc đã xong nhiệm vụ): chỉ chào **E · Chào 老张**. |
| Hội thoại | NPC nói (bong bóng phải, pinyin xanh trên từng chữ, bấm từng từ xem nghĩa), bảng **Bạn nói** bên trái có 3 câu, bấm hoặc phím 1 2 3. Đúng: xanh lá "Đúng rồi!"; sai: hồng + lý do sai, chọn lại được. Ba nút tròn: 🔊 đọc câu, 文A hiện/ẩn dịch, 拼 ẩn/hiện pinyin. |
| Hết 3 lượt | Nút đỏ **Câu hỏi cuối ›** → xếp các từ thành câu NPC vừa nói → hộp +3 Xu, Hôm nay x/3. |
| Trong tiệm | Nhãn **Ra phố** ở cửa, hoặc nút Thoát góc trái. |
| ☰ **Khám phá** (góc phải) | Làm quen tiếng Trung (8 bài, có thẻ chữ + đường thanh điệu + loa), Ngữ pháp, Từ & chữ, Bản đồ, Đổi thế giới. |
| 👑 Nâng cấp · ☷ · 📅 · 🎯 Hôm nay · 🪙 Xu · ⚙ | Như video: ☷ ẩn/hiện bảng nhiệm vụ; 📅 lịch ngày đã chơi; ⚙ cài đặt (giọng máy, pinyin, xáo lựa chọn, chọn lại, câu hỏi cuối, xoá tiến độ). |
| ⌨ góc dưới trái | Bảng phím điều khiển. |

Xu, nhiệm vụ đã xong, ngày chơi, bài Làm quen đã học lưu trong trình duyệt (localStorage) nên tắt mở lại vẫn còn. Xoá ở ⚙ → "Xoá Xu và tiến độ đã lưu".

## Nội dung

5 nhiệm vụ, tên và thứ tự đúng như bảng trong video, mỗi nhiệm vụ 3 lượt, mỗi lượt 1 câu đúng + 2 câu mồi có lý do sai:

1. Làm quen ở cổng · 王阿姨 (cổng 唐人街)
2. Gọi mì trứng · 李师傅 (面馆)
3. Chọn đồ uống · 小青 (ki-ốt trà sữa)
4. Mua bánh bao · 小陈 (包子铺) — hội thoại chép nguyên văn video
5. Hỏi chuyện thời tiết · 阿琳 (ghế đá)

8 bài Làm quen (Bài 2 "Cùng âm, khác nghĩa" 买/卖 và "Thanh 1" 猫/三 chép theo video, các bài khác soạn cùng kiểu). 5 điểm ngữ pháp HSK 1. Từ & chữ gom tự động mọi từ xuất hiện trong 5 nhiệm vụ.

## Sửa nội dung

Tất cả nội dung nằm ở `js/du-lieu.js`, sửa bằng trình soạn văn bản thường:

- `TU`: từ điển `"包子": ["bāozi", "bánh bao"]`. Từ mới dùng trong câu phải có ở đây (câu ghi theo từ, cách nhau dấu cách: `cau("早上 好 ！ 吃 包子 吗 ？", "Chào buổi sáng! Ăn bánh bao không?")`). Ép pinyin biến điệu bằng `不/bú`.
- `NHIEM_VU`: mỗi nhiệm vụ có `ten, npc, dia_diem, cap, xu, luot[]`; mỗi lượt `npc: cau(...)` và `lua_chon: [dung(...), sai(..., "lý do"), sai(...)]`. Câu đúng để đầu, muốn xáo thì bật ở ⚙.
- `LAM_QUEN`: 8 bài, mỗi bài nhiều trang, mỗi trang có thẻ `{han, py, doc, nghia}`; đường thanh điệu vẽ tự động từ dấu trong `py`.
- `NPC`: tên, pinyin, màu áo, kiểu tóc/mũ/kính/tạp dề. `DIA_DIEM`: vị trí tiệm/ki-ốt/chỗ ngoài phố.
- `NGU_PHAP`, `LOI_CHAO` (câu chào ngẫu nhiên khi chào NPC không có nhiệm vụ).

Luật chơi chỉnh ở đầu `js/tro-choi.js` (`LUAT`): xáo lựa chọn, cho chọn lại, trừ Xu khi sai, mục tiêu ngày, có câu hỏi cuối, lưu tiến độ.

## Tệp

```
mo-phong-3d/
  index.html        khung trang, HUD
  css/style.css     màu đo từ video (kem #FFF8EC, đỏ #B3261E, hồng #F9DEDC, pinyin #2E6B4F)
  js/du-lieu.js     toàn bộ nội dung (từ điển, NPC, địa điểm, nhiệm vụ, 8 bài, ngữ pháp)
  js/tro-choi.js    máy trạng thái: PHO → DI → NPC_NOI → CHO_CHON → DUNG/SAI → … → CAU_CUOI → KET_QUA; lưu localStorage
  js/the-gioi.js    thế giới 3D (Three.js): phố 14 nhà, cổng, tháp, ki-ốt, 5 NPC + 4 người đi đường, 2 phòng tiệm, camera bám, tự dẫn đường
  js/giao-dien.js   vẽ HUD, bảng nhiệm vụ, menu, bài học, bong bóng, câu hỏi cuối, kết quả, hộp phụ
  js/am-thanh.js    giọng máy zh-CN (Web Speech), tiếng đúng/sai, nhạc nhận Xu
  lib/three.min.js  Three.js r152 (chép sẵn, chạy offline)
```

## Khác với game gốc

- Nhân vật là khối hộp bo tròn (không có mô hình nhân vật thật), nhà cửa dựng bằng khối + biển chữ vẽ canvas; bố cục phố, màu, HUD, luồng chơi bám video.
- Giọng NPC là giọng máy của hệ điều hành (macOS/Windows có sẵn giọng Trung), không phải ghi âm.
- "Nâng cấp" và "Đổi thế giới" chỉ là hộp giới thiệu, không có gói trả phí hay thế giới thứ hai.
- Chưa nộp Xu lên Google Sheet (nếu cần, làm giống `nop-bai.js` của web ôn tập).

## Đã thử (28/12/2026)

Chạy thử trên Chrome qua máy chủ xem thử cổng 8779 (mở trực tiếp bằng file:// chưa kiểm, lần đầu mở nếu màn hình trống thì mở bằng máy chủ: `python3 -m http.server 8779` trong thư mục rồi vào http://localhost:8779/): 5 nhiệm vụ tự đi tới đúng chỗ (cổng, ki-ốt, ghế đá, 2 tiệm có vào phòng trong), hội thoại đủ 3 lượt + chọn sai hiện lý do + câu hỏi cuối + hộp +3 Xu, chào NPC đã xong nhiệm vụ, menu Khám phá đủ 5 mục, bài Làm quen có đường thanh điệu, bản đồ, lịch, cài đặt, phím; màn điện thoại 375px; không có lỗi console.
