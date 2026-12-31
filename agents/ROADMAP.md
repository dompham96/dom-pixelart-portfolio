# Master Roadmap — Dom Pixel Art Exhibition Platform

> **Tầm nhìn dài hạn (Re-branded Vision):** Bắt đầu từ **Season 0 — Triển lãm cá nhân của Dom** (thử nghiệm hiệu ứng cộng đồng ở mức 0đ), sau đó mở rộng thành **Không gian Triển lãm Pixel Art theo mùa (Curated Virtual Exhibition)** mời nhiều **Guest Artists** cùng tham gia trưng bày theo concept và kêu gọi **Tài trợ (Sponsorship)** cho các mùa tiếp theo.
>
> **Nguyên tắc vận hành (Flexible Execution):** Các hạng mục không xung đột file giữa các Phase có thể triển khai **song song linh hoạt**. Mọi commit vẫn phải vượt qua `npm run check`, và **`dom-qa` chạy đợt kiểm thử tổng lực độc lập (mobile + máy yếu + bảo mật tài sản số + tốc độ tải)** trước khi gắn tên miền & publish cuối Phase 4.

---

## Lộ Trình Theo Mùa (Season Rollout)
- **Season 0 (Pilot — Triển lãm cá nhân Dom):** Hoàn thiện Phase 2 → Phase 3 (0đ) → Phase 4 (tranh gốc, Final Look, bảo mật tài sản số & publish) để kiểm chứng hiệu ứng cộng đồng và thu thập số liệu thực tế.
- **Season 1 (Triển lãm nhóm đầu tiên — 3 đến 5 Guest Artists):** Giữ **Dom's Studio** làm không gian cố định, mở **Sảnh Triển Lãm Mùa (Seasonal Pavilion)** với `artists.json` & `exhibitions/*.json` (mỗi artist có góc tranh + NPC `16×32` tạo hình theo họ + link chính chủ), tổ chức **Opening Night**.
- **Season 2+ (Mở rộng & Kêu gọi Tài trợ):** Dùng số liệu & video recap của Season 0–1 làm Pitch Deck gọi tài trợ (nhà tài trợ xuất hiện như 1 gian hàng/vật thể pixel art duyên dáng trong bản đồ + quà giveaway Postcard/Sticker).

---

## Phase 1 — Nền tảng MVP & Hạ tầng *(Hoàn thành ✅)*
- [x] Khởi tạo repo `dompham96/dom-pixelart-portfolio` + GitHub Pages CI/CD tự động.
- [x] Di chuyển toàn bộ nội dung chữ, 8 bộ sưu tập, 3 tập YouTube *Sai Gon Tales*, 5 mẫu Postcard A5, Bio & Linktree.
- [x] Thiết lập Google Drive drop-zone (`01_Artworks_Monthly`, `02_Minigame_Seasonal`, `03_Merch_And_Info`) & hệ thống **7 Agent Skills** ([`agents/WORKFLOW.md`](./WORKFLOW.md)).

---

## Phase 2 — Cơ Chế Cốt Lõi & Trải Nghiệm Đơn *(Đang triển khai 🚧)*

Mục tiêu: Hoàn thiện toàn bộ cơ chế chơi, bố cục không gian, luồng UX-UI và chiều sâu tương tác đơn người trước khi nối mạng Multiplayer.

### 2.1. Di chuyển & Custom Nhân Vật `16×32` *(Hoàn thành ✅)*
- **Agent phụ trách:** `dom-minigame-seasonal` + `dom-web-designer`
- [x] Tích hợp đủ 5 spritesheet `16×32` (`Idle`, `Walk`, `Run`, `Interact`, `Jump`) với 8 hướng trên nền sàn `16×16` px cho người chơi & toàn bộ NPC người.
- [x] Tạo ngoại hình ngẫu nhiên khi khách ghé thăm + modal tùy chỉnh Tóc / Trang phục / Phụ kiện / Tông da (lưu `localStorage`).

### 2.2. Bản Đồ & Luồng Tham Quan *(Đang thực hiện 🔄)*
- **Agent phụ trách:** `dom-level-designer` (phối hợp `dom-minigame-seasonal` về sprite cây/cảnh)
- [ ] Chốt bố cục tổng thể nhà + sân vườn, kích thước hành lang, tầm nhìn (sightlines) và nhịp đi dạo của khách thăm quan trên lưới `16×16`.
- [ ] Chốt vị trí khu trưng bày 8+ bộ tranh, quầy Merch, góc Studio, khu vực sinh hoạt và cổng mở rộng tương lai (`town_gate` / lối sang Sảnh Triển Lãm Mùa cho Season 1+).
- [ ] Đảm bảo mọi vật thể tương tác & NPC đều tới được mượt mà bằng cả bàn phím lẫn Tap-to-walk trên mobile (`Pathfinder` tests xanh).

### 2.3. Chốt UX–UI *(Đang triển khai 🔄)*
- **Agent phụ trách:** `dom-web-designer`
- [ ] Chốt toàn bộ luồng trải nghiệm & bố cục Desktop + Mobile (`390×844`):
  - Màn hình chờ (`TitleScreen`) + `LoadingScreen` + `GameMenuPopup` + lối tắt đổi trang phục.
  - Thanh HUD gọn 1 dòng trên mobile, chuyển mượt giữa Minigame / Quick Gallery / Shop / About Handheld / Contact / Âm thanh / Ngày-Đêm.
  - Chế độ **Quick Gallery** + **Lightbox** (zoom `1x/2x/3x` sắc nét, Lazy-Load ảnh nặng để nhẹ RAM điện thoại).
  - Hộp thoại RPG (`DialogBox`) & Virtual D-Pad tùy chọn không che tầm nhìn.

### 2.4. NPC & Hệ Thống Tương Tác Sống Động *(Kế tiếp 📋)*
- **Agent phụ trách:** `dom-minigame-seasonal` + `dom-level-designer`
- [ ] Tinh chỉnh lịch trình & hội thoại tự nhiên theo giờ/mùa cho **Dom** và **Rắn Ăn Tásk**.
- [ ] Nâng cấp tương tác với **Mèo Ink**: đi dạo, chào ngắn, cho khách **vuốt ve / chơi cùng hiện tim ❤️**.
- [ ] Mở rộng tương tác kể chuyện với đồ vật cá nhân trong nhà (bảng Hậu trường, kệ sở thích, góc chơi game, máy phát nhạc đổi bài nền).
- [ ] Thêm **Mini-hoạt động "Tìm các chấm nhỏ (Tiny Dots)"** giấu quanh nhà (lưu cục bộ `localStorage`, không cần server) — tìm đủ sẽ mở khóa **1 phụ kiện nhân vật đặc biệt hoặc góc bí mật** đúng tinh thần *"Tiny dot... touch the story"*.

---

## Phase 3 — Nhiều Người Chơi (Cozy Multiplayer) & Hạ Tầng Kỹ Thuật *(Kế hoạch 📋)*

- **Agent phụ trách:** `dom-network` (hỗ trợ UI bởi `dom-web-designer`)
- **Mục tiêu:** Biến căn nhà thành phòng triển lãm có hơi thở cộng đồng nhưng vẫn văn minh, an toàn tuyệt đối và sẵn sàng nâng cấp sức chứa khi gọi tài trợ.

### 3.1. Cozy Presence & Lớp Mạng Dễ Nâng Cấp (`PresenceProvider`) *(Chốt hạ tầng 0đ cho Season 0 ✅)*
- [ ] Thiết kế lớp trừu tượng **`PresenceProvider`** tách biệt khỏi `GameEngine.ts`:
  - **Season 0 (0đ mãi mãi, không cần thẻ, không lo phát sinh phí):** cắm **Firebase Spark Plan (Realtime Database)** — miễn phí vĩnh viễn tới **100 người online cùng lúc** (10 GB/tháng), không phụ thuộc gói dùng thử 90 ngày.
  - **Season 1+ (khi có tài trợ & cần >100 người cùng lúc):** chỉ cần đổi provider sang **Cloudflare Durable Objects (WebSocket Hibernation)** (~\$5 – \$15/tháng cho 500 – 2.000+ CCU, miễn phí tin nhắn gửi ra) mà **không phải viết lại code game**.
- [ ] Đồng bộ thời gian thực vị trí `(x, y)`, hướng `Facing8`, trạng thái hoạt ảnh (`idle | walk | run | interact | jump`) và JSON `CharacterAppearance` của từng khách.
- [ ] Nội suy chuyển động mượt (interpolation với tick gửi ~100ms) để giữ 60fps ổn định cả trên điện thoại.
- [ ] Hiển thị trạng thái nhỏ khi người khác đang đứng xem một khung tranh.

### 3.2. Tương Tác Giữa Khách & Chống Phá Hoại Phòng
- [ ] **Pixel Emotes** nổi trên đầu nhân vật: 👋 Vẫy tay, ❤️ Thả tim, ✨ Lấp lánh, ☕ Cà phê.
- [ ] **Quick Chat câu có sẵn (Preset Phrases)** truyền theo mã `phraseId` và tự động dịch song ngữ VI ↔ EN theo ngôn ngữ người đọc — **không mở chat tự do** (chặn tuyệt đối spam, từ ngữ xấu và XSS).
- [ ] **Server Security Rules & Rate Limit**: Kiểm tra hợp lệ tọa độ trong biên bản đồ, giới hạn tần suất gửi vị trí (~10 lần/giây) và cooldown Emote/Quick Chat (2–3 giây).

### 3.3. Chia Phòng, Giới Hạn Khách & Dự Phòng Quá Tải
- [ ] **Auto-Room Sharding**: Giới hạn cứng **15–20 khách / phòng** (giữ thoáng tầm nhìn xem tranh & giữ 50–60 FPS trên điện thoại yếu); khách vượt ngưỡng tự sang Phòng #2, #3... kèm nút **copy link mời bạn bè vào chung phòng**.
- [ ] **Graceful Fallback (Bắt buộc)**: Khi mất kết nối hoặc chạm trần 100 kết nối miễn phí (khách thứ 101+), tự động ẩn lớp multiplayer và chạy mượt ở chế độ tham quan một mình — trang web không bao giờ sập, không báo lỗi, không phát sinh chi phí.

---

## Phase 4 — Upload Tranh, Final Look, Bảo Mật Tài Sản Số & Đóng Gói *(Trước khi Go-Live 🚀)*

- **Agent phụ trách:** `dom-art-curator` + `dom-web-designer` + `dom-minigame-seasonal` + `dom-qa` + `dom-director`

### 4.1. Upload Tranh Gốc & Merch Thật (`dom-art-curator`)
- [ ] Tải toàn bộ tranh gốc `.png` / `.gif` sắc nét từ Drive `01_Artworks_Monthly` thay thế các khung mẫu MVP.
- [ ] Cập nhật ảnh thật & thông tin đặt mua cho 5+ mẫu Postcard A5 từ `03_Merch_And_Info`.
- [ ] Cập nhật trạng thái *Astrovert*, *Ink the Game* (hoặc các bộ mới) khi có tranh; bật **Lazy-Loading** chỉ tải ảnh/GIF nặng khi khách mở xem tác phẩm.

### 4.2. Final Look — Áo Đồ Họa Vẽ Tay (`dom-web-designer` + `dom-minigame-seasonal`)
- [ ] Hoàn thiện toàn bộ giao diện UI/UX vẽ tay của Dom theo chuẩn [`docs/ARTIST_UI_GUIDE.md`](../docs/ARTIST_UI_GUIDE.md).
- [ ] Hoàn thiện đồ họa bản đồ cuối cùng (Ngày / Hoàng hôn / Đêm), ánh sáng đèn, sprite nhân vật/props & nhạc nền/SFX thật.

### 4.3. Bảo Mật Frontend & Bảo Vệ Tài Sản Số *(Bước cuối bắt buộc trước khi gắn tên miền & publish 🔒)*
- **Agent phụ trách:** `dom-web-designer` + `dom-art-curator` + `dom-qa`
- [ ] **Private Repo + Cloudflare Pages (0đ, băng thông không giới hạn):** Chuyển repo GitHub `dom-pixelart-portfolio` từ `Public` sang **`Private`** và chuyển luồng deploy tự động sang **Cloudflare Pages** (ngăn người ngoài `git clone` trọn bộ kho ảnh gốc, spritesheet, bản đồ & mã nguồn). Bật **2FA** cho GitHub, Google và Cloudflare/Firebase.
- [ ] **Chống lấy file in/file gốc 1×:** Tuyệt đối không đưa file in 300dpi hay file nguồn Aseprite lên repo/web (giữ kín trên Drive). Xuất phiên bản hiển thị web chuẩn kèm **watermark/chữ ký pixel tinh tế** (đặc biệt khi mở cho Guest Artists ở Season 1+).
- [ ] **Render tranh qua `<canvas>` trong Lightbox/Flipbook:** Thay thế thẻ `<img src>` lộ liễu bằng vẽ tranh lên `<canvas>` kèm chặn kéo-thả & chuột phải cơ bản; giữ `sourcemap: false` trong `vite.config.ts` và bật **Hotlink Protection** trên Cloudflare.
- [ ] **Chống AI Scraper Bots:** Thêm `public/robots.txt` chặn `GPTBot`, `CCBot`, `Google-Extended`, `Bytespider` và gắn `<meta name="robots" content="noai, noimageai">` trong `index.html`.
- [ ] **HTTP Security Headers:** Cấu hình `_headers` (Cloudflare Pages) với `Content-Security-Policy (CSP)`, `X-Frame-Options: DENY` / `frame-ancestors 'none'` (chống nhúng iframe giả mạo), `X-Content-Type-Options: nosniff`.
- [ ] **Chuẩn bản quyền & tín dụng (cho Season 1+):** Hiển thị rõ tên tác giả + link chính chủ dưới mỗi tác phẩm và thống nhất bằng văn bản ngắn với Guest Artists về kích thước ảnh web & cơ chế bảo vệ.

### 4.4. Đóng Gói Ra Mắt, Kiểm Thử Tổng Lực & Tên Miền (`dom-web-designer` + `dom-qa` + `dom-director`)
- [ ] **SEO & Social Share**: Favicon pixel art + ảnh bìa **Open Graph (`og:image`)** đẹp khi dán link lên Facebook / Instagram / Threads / Linktree.
- [ ] **Analytics ẩn nhẹ**: Gắn **Cloudflare Web Analytics** (hoặc GoatCounter — miễn phí, không cookie banner) để đo lượng khách & thời gian tham quan làm số liệu cho Season 1 & Pitch tài trợ.
- [ ] **Kiểm thử tổng lực độc lập (`dom-qa` — Mandatory Go-Live Gate)**:
  - Test trên điện thoại dọc (`390×844`) & thiết bị/CPU yếu (FPS, dung lượng bundle, lazy-load tranh/nhạc).
  - Xác minh toàn bộ mục **4.3 Bảo mật & Tài sản số** (`robots.txt`, CSP/no-iframe, canvas render, `sourcemap: false`, không lộ file gốc).
  - Xác nhận 0 console error, 0 broken asset, 0 overflow, tương tác & multiplayer fallback hoạt động trơn tru.
- [ ] **Tên miền & Publish Season 0**: Tư vấn chi tiết phương án mua tên miền riêng (hoặc dùng tên miền phụ miễn phí) → duyệt phát hành qua `dom-director` → gắn link lên Linktree/MXH và theo dõi hiệu ứng cộng đồng!

---

## Tham Chiếu Sức Chứa & Dự Toán Hạ Tầng (Cho Kế Hoạch Tài Trợ)

| Mức chi phí / tháng | Kiến trúc | Multiplayer cùng lúc (CCU) | Tổng lượt ghé/tháng | Mùa phù hợp |
| :--- | :--- | :--- | :--- | :--- |
| **0đ / tháng** *(mãi mãi)* | Cloudflare Pages (Private Repo) + **Firebase Spark Plan** | **≤ 100 CCU** *(5 phòng × 20 người; khách 101+ tự fallback solo)* | **10.000 – 50.000+** | **Season 0** (Triển lãm cá nhân Dom) |
| **~150k – 400k VNĐ** *(\$5 – \$15)* | Cloudflare Pages + **Cloudflare Durable Objects** *(WebSocket Hibernation)* | **500 – 2.000 CCU** *(25–100 phòng × 20 người)* | **50.000 – 300.000+** | **Season 1** (Triển lãm nhóm 5–10 artist) |
| **~700k – 1.5tr VNĐ** *(\$25 – \$60)* | Cloudflare Pages + Durable Objects + **Cloudflare R2** + Analytics | **3.000 – 10.000+ CCU** *(150–500 phòng × 20 người)* | **500.000 – 1.000.000+** | **Season 2+** (Sự kiện lớn có truyền thông / tài trợ) |

---

## Mở Rộng Sau Season 0 (Season 1+ Backlog)
- Bổ sung schema `src/data/artists.json` & `src/data/exhibitions/*.json` (hỗ trợ Guest Artists, Sponsors props trong bản đồ & Kho Lưu Trữ Triển Lãm Cũ).
- Mở khóa cổng **`portal-town`** sang Sảnh Triển Lãm Mùa / Khu Phố Sài Gòn.
- Sổ lưu bút công khai (Guestbook có kiểm duyệt) và bộ quà tặng Postcard/Sticker đồng thương hiệu nhà tài trợ.
