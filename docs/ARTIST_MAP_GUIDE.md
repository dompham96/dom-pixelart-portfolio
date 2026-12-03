# Hướng Dẫn Vẽ Map, Trang Phục & NPC Photoshop cho Dom Pixel Art

Tài liệu gọn nhẹ để **Dom chỉ cần tập trung vẽ trong Photoshop**, thả file lên Google Drive `Dom web/02_Minigame_Seasonal/`, phần còn lại AI sẽ tự chuyển đổi, kiểm tra tự động và đẩy lên GitHub (**Zero Downtime — không gây gián đoạn trang web**, có thể sửa dần từng món một).

---

## 1. Cấu trúc thư mục trên Google Drive (`02_Minigame_Seasonal/`)

```text
02_Minigame_Seasonal/
├── maps/
│   └── <ten-ban-do>/              (vd: dom-house/ hoặc saigon-town/)
│       ├── reference_full.png     (Bản thiết kế ĐẦY ĐỦ bật cả cây & đồ động để AI nhìn đặt đúng từng ô!)
│       ├── ground.png             (Bản NỀN TRƠN tắt group cây/đồ động — ánh sáng BAN NGÀY trong trẻo)
│       ├── ground_sunset.png      (Tùy chọn: bản đồ tự chỉnh màu Hoàng hôn trong Photoshop)
│       ├── ground_night.png       (Tùy chọn: bản đồ tự vẽ ánh sáng Đêm — tự tắt bóng tối thuật toán)
│       ├── foreground.png         (Tùy chọn: mái hiên, tán cây cao che lên đầu nhân vật)
│       ├── nightOverlay.png       (Tùy chọn: vệt ánh đèn vàng hắt vẽ trên nền trong suốt)
│       ├── guide.png              (Layer 5 màu đánh dấu tường chặn / trong nhà / điểm đèn / vị trí đồ)
│       └── notes.txt              (Ghi chú ngắn tên các khu vực, chấm tím, lối đi & tương tác)
├── Outfits/                       (Trang phục thiết kế đặc biệt cho khách tham quan)
│   └── <ten-bo-do>/               (vd: ao_dai_tet/, astrovert_suit/, non_la/)
│       ├── idle.png               (128x160 nền trong suốt — hoặc 32x160 nếu chỉ là phụ kiện đầu tĩnh)
│       ├── walk.png               (128x160 nền trong suốt)
│       ├── run.png                (192x160 nền trong suốt)
│       ├── interact.png           (Tùy chọn: 128x160)
│       ├── jump.png               (Tùy chọn: 160x160)
│       └── info.txt               (Tên VI/EN, overlay hay full_costume, có random hay mở theo mùa)
├── NPCs/                          (NPC tự vẽ cho bản đồ Đô thị — dùng chung Character Base)
│   └── <ten-npc>/                 (vd: co_ban_banh_mi/, chu_ca_phe_vot/, shipper_saigon/)
│       ├── idle.png               (128x160 nếu đủ 5 hướng, HOẶC 1 file idle.gif nếu đứng cố định 1 hướng)
│       ├── walk.png               (Tùy chọn: 128x160 — chỉ cần khi NPC có đi dạo / có lịch trình)
│       ├── interact.png           (Tùy chọn: 128x160 — động tác đặc biệt khi nói chuyện/làm việc)
│       ├── portrait.png           (Tùy chọn: chân dung cận mặt hiện trong hộp thoại RPG)
│       └── info.txt               (Tên VI/EN, đứng ở khu nào, lịch trình giờ nếu có, các câu thoại)
├── props/                         (Cây cối, bụi rậm, đèn lồng, đồ vật có chuyển động)
│   ├── tree_sway.gif              (hoặc PNG spritesheet — nhớ chừa 2-3px viền trong suốt 2 bên!)
│   └── lantern_sway.gif
└── audio/
    ├── bgm/                       (vd: default_night.mp3, default_day.mp3, tet_night.mp3)
    ├── ambient/                   (vd: day.ogg, night.ogg)
    └── sfx/                       (vd: meow.ogg, step_grass.ogg, step_wood.ogg)
```

---

## 2. Kích thước chuẩn & Lưu ý xuất Photoshop

- **Lưới bản đồ (Grid):** `16×16 px` mỗi ô (bản demo nhà vườn + 3 phòng hiện tại là **`44×30` ô = `704×480 px`**).
- **Quy trình 5 giây xuất bản đồ có cây động:**
  1. Gom toàn bộ cây cối, bụi rậm, đèn lồng vào 1 Group Layer riêng (vd `Animated_Props`).
  2. Bật mắt tất cả layer → lưu **`reference_full.png`**.
  3. Tắt mắt group `Animated_Props` → lưu **`ground.png`**.
  → AI sẽ đối chiếu `reference_full.png` để gắn đúng từng loại cây/đồ động lên `ground.png` với hiệu ứng gió lay & xếp lớp chiều sâu (Y-sorting) chuẩn xác 100%!
- **Cây cối / vật có chuyển động lung lay:** Luôn chừa **viền đệm trong suốt `2–3 px` ở hai mép trái & phải** của canvas để khi tán cây nghiêng qua lại không bao giờ bị mất pixel sát viền.
- **Vị trí chân / gốc (Anchor):** Luôn đặt bàn chân nhân vật hoặc gốc cây sát **mép dưới giữa** của khung. Khi sửa đè lại 1 asset cũ và giữ nguyên tên file + vị trí gốc, AI thay vào khớp ngay mà không cần chỉnh lại tọa độ map.
- **Khi xuất `.png` / `.gif` / `.webp` (Lossless) từ Photoshop:**
  1. Xuất đúng kích thước **1× gốc** (không phóng to). Khi đổi cỡ, luôn chọn **Nearest Neighbor (Preserve Hard Edges)**.
  2. Nền trong suốt sạch viền; nếu xuất GIF nhớ bật `Transparency` và đặt **`Matte: None`**.

---

## 3. Bảng 5 Màu trên Layer `guide.png`

Trong Photoshop, tạo 1 layer mới cùng kích thước bản đồ, dùng công cụ **Pencil (size 16px, không chống răng cưa)** tô đúng vào các ô `16×16`:

| Màu | Mã Hex | Ý nghĩa trong game |
| --- | --- | --- |
| **Đỏ** | `#FF0000` | Tường & vật cản không đi xuyên được |
| **Xanh dương** | `#0066FF` | Vùng **bên trong nhà** (giữ ấm sáng ban đêm, giảm tiếng gió ngoài sân, kích hoạt **Mèo Ink chạy ra đón**) |
| **Vàng** | `#FFFF00` | Điểm **phát sáng ban đêm** (đèn đường, cửa sổ, đèn lồng, đèn rọi tranh, lò sưởi) |
| **Xanh lá** | `#00FF00` | Vị trí **xuất phát** của khách khi mới vào bản đồ |
| **Tím** | `#FF00FF` | Vị trí đặt **khung tranh, cây động, NPC, giường ngủ, bàn vẽ, góc chơi game, ổ mèo** |

---

## 4. Mẫu vẽ Trang phục Đặc Biệt cho Khách (`Outfits/`)

Hệ thống nhân vật hiện dùng bộ **Character Base (`public/assets/game/base-character/`)** chuẩn ô **`32×32 px`**, chia **5 hàng hướng** (game **tự động lật gương sang trái**, không cần vẽ hướng trái!):

| Hàng | Hướng | Ghi chú |
| --- | --- | --- |
| **Hàng 0** | `down` | Nhìn thẳng xuống |
| **Hàng 1** | `down_right` | Chéo xuống phải *(tự lật thành `down_left`)* |
| **Hàng 2** | `right` | Nghiêng phải *(tự lật thành `left`)* |
| **Hàng 3** | `up_right` | Chéo lên phải *(tự lật thành `up_left`)* |
| **Hàng 4** | `up` | Nhìn lưng lên trên |

Kích thước 5 file chuẩn:
- `idle.png`: **`128×160 px`** (4 khung × 5 hàng)
- `walk.png`: **`128×160 px`** (4 khung × 5 hàng)
- `run.png`: **`192×160 px`** (6 khung × 5 hàng)
- `interact.png`: **`128×160 px`** (4 khung × 5 hàng — *tùy chọn*)
- `jump.png`: **`160×160 px`** (5 khung × 5 hàng — *tùy chọn*)

**Cách vẽ gọn nhất trong Photoshop:**
1. Mở tấm base gốc (`idle.png`, `walk.png`, `run.png`) làm layer tham khảo mờ bên dưới.
2. Tạo **1 Layer mới trong suốt** ở trên, chỉ vẽ bộ trang phục đặc biệt (Áo Dài Tết, Phi Hành Gia, Áo Mưa Sài Gòn...) khớp từng khung `32×32 px`.
3. **Tắt layer base gốc** rồi xuất PNG trong suốt vào thư mục `Outfits/<ten-bo-do>/`.
4. **Mẹo tiết kiệm công vẽ:**
   - Chỉ cần vẽ trước 3 tấm chính (**`idle.png` + `walk.png` + `run.png`**); `interact` và `jump` sẽ tự dùng `idle`/`walk` dự phòng.
   - Nếu là **phụ kiện đầu tĩnh** (Nón lá, Mũ bảo hiểm, Kính, Vương miện...): chỉ cần vẽ **1 dải dọc `32×160 px`** (1 khung × 5 hướng), code tự bám theo độ nhún đầu ở cả 5 hoạt ảnh.
   - Ghi trong `info.txt`:
     - `type: overlay` → Khách vẫn tự đổi **màu da & kiểu tóc** bên dưới bộ trang phục của bạn.
     - `type: full_costume` → Đồ trùm kín cả đầu–thân (như Phi hành gia / Mascot), game tự ẩn tóc/mũ cũ.

---

## 5. Mẫu vẽ & Cập nhật từng NPC riêng cho Bản Đồ Đô Thị (`NPCs/`)

Với các NPC tạo điểm nhấn (cô bán bánh mì, chú cà phê vợt, shipper, nghệ sĩ đường phố...), bạn vẽ **trọn bộ nhân vật hoàn chỉnh** (tóc, mặt, trang phục, đồ cầm tay) thẳng trên khung `32×32 px` của Character Base để nét viền (`#2f2522`) và tỷ lệ đồng bộ 100% với người chơi:

- **Nhóm A — NPC đứng cố định một chỗ** *(bán hàng, ngồi uống cà phê, đàn hát...)*:
  - **Chỉ cần 1 file `idle.png` (hoặc `idle.gif` 4–8 khung hình ở đúng 1 hướng nhìn)** — có thể vẽ kèm hành động đặc trưng như khuấy cà phê, gói bánh mì ngay trong vòng lặp đó. Giảm ~80% công vẽ!
- **Nhóm B — NPC đi dạo trên phố / có lịch trình theo giờ** *(giống Dom)*:
  - Vẽ **`idle.png` (`128×160`) + `walk.png` (`128×160`)** theo đúng lưới 5 hàng `32×32 px` ở Mục 4 (không cần vẽ hướng trái). Chỉ thêm `interact.png` / `run.png` nếu cần.
- Kèm file `info.txt` ngắn ghi: **Tên VI/EN**, **vị trí / khu vực**, **đứng yên hay đi tuần**, **lịch trình giờ (nếu có)** và **các câu thoại**.

---

## 6. Lệnh gọi AI cập nhật

Khi đã thả xong map, trang phục hoặc NPC mới lên Google Drive `02_Minigame_Seasonal/`, bạn chỉ cần nhắn:
- **`/dom-minigame-seasonal cập nhật map mới từ Drive`**
- **`/dom-minigame-seasonal thêm trang phục mới từ Drive`**
- **`/dom-minigame-seasonal thêm NPC mới từ Drive`**

AI sẽ tự tải file, chạy `scripts/import-game-assets.py`, gắn vào game, chạy `npm run check` đảm bảo không lỗi rồi đẩy lên GitHub Pages!
