# Game hội thoại HSK1 (3 game × 5 nhiệm vụ)

Làm theo cơ chế game "Phố người Hoa" đã phân tích ở
`Tư liệu chung/PHAN-TICH-GAME-PHO-NGUOI-HOA/` (báo cáo + sườn game). Mỗi 5 bài một game:

| Trang | Bài | Nhiệm vụ (NPC) |
|---|---|---|
| `index.html` | | trang chọn game, hiện tiến độ từng game |
| `game-1.html` | 1–5 | Chào Tiểu Ngữ (小语) · Làm quen ở sân trường (白家月) · Xem ảnh với Annie (安妮) · Chuyện gia đình ở công ty (杨同乐) · Hôm nay nghỉ làm (王一雪) |
| `game-2.html` | 6–10 | Xin số điện thoại (白家月) · Hẹn đi xem phim (李文) · Con mèo ở đâu? (陈天中) · Kế hoạch thứ bảy (杨同乐) · Mua táo ở chợ (售货员) |
| `game-3.html` | 11–15 | Tìm nhà hàng (王一飞) · Đi khám bệnh (胡医生) · Gọi đồ ăn sáng (服务员) · Chuyến đi tàu (陈天中) · Bữa cơm nhà Lý Văn (李文) |

Mỗi nhiệm vụ: 3 lượt NPC nói → chọn 1 trong 3 câu đáp (2 câu mồi đúng ngữ pháp nhưng lạc ngữ cảnh,
chọn sai thì hiện lý do và được chọn lại) → câu hỏi cuối xếp từ thành câu → +3 Xu.
Cảnh nền là ảnh bài khoá của NXB (`anh/canh-NN.jpg`), NPC là chân dung nhân vật (`anh/av-tên.jpg`),
đều lấy từ `_tao-web-day/baiN/media/`.

## Mở

Nhấp đúp `index.html` (Chrome / Cốc Cốc / Safari). Mọi thứ chạy ngay trên máy, không cần mạng
(trừ phông chữ Google; không có mạng thì dùng phông hệ thống). Âm đọc câu dùng giọng tiếng Trung
của trình duyệt (Web Speech), máy không có giọng zh-CN thì chỉ không có tiếng.

Tiến độ (Xu, nhiệm vụ đã xong, "Hôm nay x/5") lưu trong trình duyệt, **riêng từng game**
(khoá localStorage `game-hoi-thoai-hsk1-game-N`). Nút "Xoá tiến độ" ở bảng nhiệm vụ.

## Sửa nội dung: chỉ sửa `_soan-game/kich-ban.py` rồi chạy lại bộ sinh

```
cd "_soan-game" && python3 sinh-game.py
```

(cần gói `json5`: `pip3 install json5`). Bộ sinh:

1. đọc từ vựng + tên vai của `_tao-web-day/bai1..15/data.js`;
2. tách từng câu trong kịch bản theo **từ đã học tới bài đó** (khớp dài nhất), gán pinyin + nghĩa
   từ thẻ từ của web dạy học; biến điệu 一 (yí/yì) và 不 (bú) theo thanh của từ sau;
3. gặp chữ chưa học thì **báo lỗi và không ghi** (giống kiem-sieu-cuong.py) — đây là bộ kiểm 超纲;
4. ghi `du-lieu/game-1.js`, `game-2.js`, `game-3.js` (KHÔNG sửa tay ba tệp này).

Trong `kich-ban.py`, mỗi nhiệm vụ là một khối:

```python
{"bai": 12, "ten": "Đi khám bệnh", "npc": "胡医生", "vai_npc": "bác sĩ",
 "dia_diem": "Bệnh viện", "bien": "医院",
 "luot": [
   {"npc": ("你觉得怎么样？", "Anh thấy thế nào?"),
    "dung": ("我病了，我很冷。", "Tôi bị ốm, tôi thấy lạnh lắm."),
    "sai": [("今天下雪了。", "Hôm nay tuyết rơi.", "Bác sĩ hỏi người bệnh thấy thế nào, không hỏi thời tiết."),
            ("天气很好。", "Thời tiết rất đẹp.", "Không nói về bệnh.")]},
   ...3 lượt
 ]}
```

Muốn thêm nhiệm vụ cho một bài: thêm khối mới cùng `"bai"`; thêm lượt: thêm phần tử trong `luot`
(game tự theo số lượt). Tên riêng chưa có thẻ (安妮 ở Bài 2, 小雪/小明 ở Bài 10…) khai ở `THEM_BAI`;
từ nhiều nghĩa muốn ép nghĩa theo bài thì khai ở `UU_TIEN` (bài, từ) trong `sinh-game.py`.

Đổi ảnh cảnh: thay `anh/canh-NN.jpg` (NN = số bài, 900×600). Đổi chân dung: `anh/av-<tên NPC>.jpg`.

## Luật chơi (sửa khối `LUAT` đầu `js/tro-choi.js`)

| Luật | Mặc định | Ý nghĩa |
|---|---|---|
| xaoLuaChon | true | xáo thứ tự 3 lựa chọn |
| choChonLai | true | sai thì được chọn lại (false: ghi sai, qua lượt) |
| truXuKhiSai | 0 | số Xu trừ mỗi lần sai |
| mucTieuNgay | số nhiệm vụ của game (5) | "Hôm nay x/5" |
| giayDungRoi / giayNpcNoi | 450 / 900 ms | thời gian tô xanh "Đúng rồi!" / NPC nói xong mới hiện lựa chọn |
| coCauCuoi | true | có bước xếp từ cuối nhiệm vụ |
| luuTienDo | true | nhớ Xu + tiến độ trong localStorage |

## Tệp

- `js/tro-choi.js` máy trạng thái + luật · `js/giao-dien.js` vẽ màn hình · `js/am-thanh.js` tiếng
  đúng/sai + đọc câu · `css/style.css` giao diện (phần cuối: cảnh ảnh `.canh--anh`).
- `game-N.html` giống nhau, chỉ khác dòng `<script src="du-lieu/game-N.js">`.
- Xem thử bằng máy chủ: `python3 -m http.server 8779` trong thư mục này rồi mở `http://localhost:8779`.
