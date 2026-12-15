# Prompt thiết kế WalletScanner cho Pencil

Dán phần **Prompt** bên dưới vào Claude (có Pencil MCP đang mở file `docs/design/mock_design.pen`).
Phần **Tham khảo** liệt kê 32 mẫu đã chọn qua Inspo MCP (Awwwards MCP bị chặn HTTP 403 lúc tra cứu ngày 15/12/2026).

---

## Prompt

```text
You are designing the mobile UI for "WalletScanner", a personal expense-tracking PWA used on an iPhone.
Work directly in the Pencil file D:\WORKSPACE\Projects\WalletScanner\docs\design\mock_design.pen using the Pencil MCP tools.
Read the .pen schema and the Pencil execute-tool instructions first. Never edit the .pen file with plain file tools.

## 1. Product context
- One user, Vietnamese, uses it daily to log spending. All UI copy must be in Vietnamese.
- Core flow: scan a VietQR code -> confirm amount / pick a category -> hand off to the bank app to pay -> come back and confirm "Đã chuyển xong".
- The user's bank is Techcombank. Its app cannot receive the amount through a deeplink, so for Techcombank the app shows
  a generated VietQR image with the amount baked in: (1) "Lưu ảnh QR" -> (2) "Mở Techcombank" -> (3) scan that image from the gallery.
  Banks with autofill (MB, BIDV, VietinBank, ACB, OCB) get a single "Mở <bank> (điền sẵn số tiền)" button instead.
- Data stays on the phone. Expenses have 3 states: pending (chờ xác nhận), confirmed, cancelled (struck through, not counted).
- Money is VND, integers, formatted "45.000 ₫". Amounts are the hero of every screen.

## 2. Design direction (distilled from 32 references, see list at the end)
Mood: calm, trustworthy, personal - a well-made pocket notebook, not a trading terminal.
- Warm off-white paper background, white cards with soft 1px borders and very soft shadows, generous 16-20px radii
  (Alma, Headspace, Copilot Microsoft, Aave).
- One confident brand colour used sparingly on the primary action and the month-total card
  (Wise uses its green only on actions; Stash/Qonto keep the rest neutral).
- Big, tabular, bold numbers as the visual anchor; small grey labels above them (Aave "$9,352.16", Wise send-amount field, Copilot).
- Categories as soft tinted pills/chips with an emoji, each with its own pastel tint (Copilot Money's floating category lozenges,
  but flat and calm, not 3D).
- Floating bottom action bar with one dominant "Quét mã QR" button - thumb-reachable (Copilot Microsoft composer, Rainbow big CTA blocks).
- Status is communicated by colour + text, never colour alone: amber for pending, slate strike-through for cancelled.
- Avoid: purple/neon gradients, crypto glow, glassmorphism everywhere, dark mode as the default, stock 3x2 card grids,
  icon-only buttons without labels, decorative illustrations that push the amount below the fold.

## 3. Design tokens - create these as Pencil variables first
Keep the existing code tokens (src/index.css) so the design maps 1:1 to the React/Tailwind app:
- brand-50 #f0fdfa, brand-100 #ccfbf1, brand-600 #0d9488, brand-700 #0f766e (primary), brand-800 #115e59
- neutrals: Tailwind slate scale (slate-50 #f8fafc background, slate-200 #e2e8f0 borders, slate-500 #64748b secondary text, slate-900 #0f172a text)
- status: amber-50 #fffbeb / amber-700 #b45309 (pending), red-600 #dc2626 (destructive text only)
- category tints (icon bg = colour at ~13% opacity): food #f97316, transport #0ea5e9, shopping #a855f7, bills #eab308,
  entertainment #ec4899, health #22c55e, family #14b8a6, other #64748b
- Typography: system font (SF Pro on iPhone) - the PWA ships no web fonts. Scale: 34 bold (hero amount), 28 bold, 20 semibold,
  17 semibold (titles/buttons), 15 regular (body), 13 regular (meta), 11 medium (overline). Use tabular figures for every amount.
- Spacing on a 4px grid: 4, 8, 12, 16, 20, 24, 32. Screen side padding 16. Radius: 12 (inputs/buttons), 16 (cards), 999 (pills).
- Touch targets >= 44px. Respect iPhone safe areas (status bar 59px, home indicator 34px).

## 4. Components - build once as reusable Pencil components, then instance them
ScreenHeader (back chevron, title, optional right action) · PrimaryButton / SecondaryButton / DangerTextButton ·
AmountInput (large numeric field) · CategoryChip (selected / unselected) · ExpenseRow (icon bubble, title, meta "18:02 · chuyển khoản",
amount, pending + cancelled variants) · PayeeCard (bank logo, account name, "Techcombank · 1903…") · MonthSummaryCard
(month switcher, "Đã chi", total) · PendingBanner · BottomActionBar ("Nhập tay" + "Quét mã QR") · StepItem (numbered step with
done check) · CopyButton (default / "Đã copy ✓") · Toast/Alert (amber info, red error) · EmptyState.

## 5. Screens - iPhone 15/16 frame 393 x 852, laid out left to right in flow order, each frame named in English
1. Home - month card with total, "Chờ xác nhận chuyển khoản (2)" section, expenses grouped by day (Hôm nay / Hôm qua / Thứ Sáu, 12/12), bottom action bar.
2. Home - empty month ("Chưa có chi tiêu nào trong tháng này.").
3. Scan - full-bleed camera with a rounded scan frame and corner brackets, hint "Đưa mã VietQR vào khung", bottom sheet with
   "Chọn ảnh mã QR" and "Nhập tay (tiền mặt)".
4. Scan - error state (amber alert: "Mã này không phải chuyển khoản ngân hàng…").
5. Expense form - prefilled from QR: PayeeCard "NGUYEN VAN A · Techcombank", amount 45.000, 4x2 category grid, note, transfer
   content with helper text, sticky "Lưu & chuyển khoản".
6. Expense form - cash entry (no payee, empty amount focused, button "Lưu chi tiêu").
7. Transfer - Techcombank (no autofill): big amount, PayeeCard, explanatory note, QR image card, 3 numbered steps
   (step 1 done state), "Copy số TK" / "Copy số tiền", sticky footer "Đã chuyển xong" + "Để sau" + "Huỷ giao dịch".
8. Transfer - autofill bank (MB Bank): same header, single primary "Mở MB Bank (điền sẵn số tiền)", no QR steps.
9. Settings - bank app picker (Techcombank selected, explanation of autofill vs QR image), backup export/import, Shortcuts tip.
10. Design-system board - tokens, type scale, all components and their states.

## 6. Quality bar
- The amount must be the first thing the eye lands on in Home, Form and Transfer.
- Every screen works one-handed: primary actions in the bottom third.
- Check contrast (text >= 4.5:1) and that Vietnamese diacritics are not clipped in tight line heights.
- Use realistic Vietnamese sample data (Cơm trưa, Grab, Điện tháng 12, Highlands Coffee…) with plausible VND amounts.
- After building, take a screenshot of each frame, review it against this brief, and fix spacing/alignment issues before finishing.

## 7. References to study (palette, type, density - borrow composition, never copy)
Primary: copilot.money, alma.food, aave.com, wise.com, stash.com, headspace.com, copilot.microsoft.com, qonto.com
Secondary: coinbase.com, public.com, brex.com, rainbow.me, owo.app, step.com, razorpay.com, flomoapp.com, bauhausclock.com, apple.com
Contrast checks (what NOT to drift into): lithic.com, blockstream.com, novu.co, increase.com, alloy.com, useorigin.com
```

---

## Tham khảo (32 mẫu, nguồn: Inspo MCP, chụp bản mobile 375px)

### Nhóm chính — định hướng trực tiếp cho thiết kế

| # | Mẫu | Lấy gì cho WalletScanner |
|---|---|---|
| 1 | [Copilot Money](https://copilot.money) | App quản lý chi tiêu được Apple Design Awards đề cử. Danh mục dạng viên thuốc nhiều màu, mỗi danh mục một màu riêng; chữ tròn, đậm |
| 2 | [Alma](https://www.alma.food) | Giấy kem ấm, thẻ bo góc mềm bay quanh mockup iPhone, số liệu to trong thẻ; cảm giác "sổ tay" bình tĩnh |
| 3 | [Aave](https://aave.com) | Số dư cực to `$9,352.16` với phần lẻ nhỏ hơn, biểu đồ cột đơn giản, nút chính hình viên thuốc |
| 4 | [Wise](https://wise.com) | Ô nhập số tiền to, rõ; màu thương hiệu chỉ dùng cho nút hành động |
| 5 | [Stash](https://stash.com) | Bố cục trung tính, nút chính đậm màu tối, dãy số thống kê gọn |
| 6 | [Headspace](https://headspace.com) | Thẻ nền kem bo lớn, chữ thân thiện, nhiều khoảng thở |
| 7 | [Copilot Microsoft](https://copilot.microsoft.com) | Thanh thao tác nổi ở đáy màn hình, chip gợi ý, nền beige ấm |
| 8 | [Qonto](https://qonto.com) | Fintech trung tính, chữ không chân sạch, tạo cảm giác tin cậy |

### Nhóm phụ — chi tiết từng phần

| # | Mẫu | Lấy gì |
|---|---|---|
| 9 | [Coinbase](https://coinbase.com) | Thẻ số dư kèm biểu đồ trong mockup điện thoại, nút xanh bo tròn |
| 10 | [Public](https://public.com) | Danh sách tính năng có icon nhỏ, nút đen tương phản cao |
| 11 | [Brex](https://brex.com) | Ô nhập kèm nút liền khối, thẻ hội thoại có viền mảnh |
| 12 | [Rainbow](https://rainbow.me) | Khối nút lớn, bo tròn, dễ bấm một tay |
| 13 | [OWO](https://owo.app) | Hàng logo ngân hàng, cách gợi ý "chạy với ngân hàng của bạn" |
| 14 | [Step](https://step.com) | Thẻ tài chính dành cho người trẻ, nhấn màu hồng/xanh |
| 15 | [Razorpay](https://razorpay.com) | Thẻ liệt kê phương thức thanh toán (UPI, Cards…), tương tự danh sách app ngân hàng |
| 16 | [flomo](https://flomoapp.com) | App ghi chép nhanh, xanh lá tươi, rất ít chi tiết thừa |
| 17 | [Bauhaus Clock](https://bauhausclock.com) | Chất lượng "app iOS bản địa", chữ hệ thống, tối giản |
| 18 | [Apple](https://apple.com) | Chuẩn chữ SF Pro, khoảng trắng, nút viên thuốc |
| 19 | [Hey](https://hey.com) | Thẻ trắng nổi trên nền nhạt, chữ đậm thân thiện |
| 20 | [Maggie Appleton](https://maggieappleton.com) | Nền giấy ấm, nhịp chữ dễ đọc |
| 21 | [Museum of Money](https://museumofmoney.com) | Nhãn nhấn đậm (chỉ để tham khảo màu nhấn vàng) |
| 22 | [Parachute](https://www.parachutehome.com) | Bảng màu đất ấm, dịu |
| 23 | [Persephone](https://persephone.bio) | Kết hợp serif với nền kem, nếu muốn tiêu đề có cá tính |
| 24 | [CD Baby](https://cdbaby.com) | Phân tầng chữ in hoa / thường rõ ràng |

### Nhóm đối chứng — để biết nên tránh gì

| # | Mẫu | Lý do tránh |
|---|---|---|
| 25 | [Lithic](https://lithic.com) | Tối, kỹ thuật, hợp B2B hơn app cá nhân |
| 26 | [Blockstream](https://blockstream.com) | Không khí crypto, phát sáng neon |
| 27 | [Novu](https://novu.co) | Tông "hang code" tối dành cho dev tool |
| 28 | [Increase](https://increase.com) | Gradient kỹ thuật kiểu API ngân hàng |
| 29 | [Alloy](https://alloy.com) | Hình khối trang trí lớn, đẩy nội dung xuống dưới |
| 30 | [Origin](https://useorigin.com/resources) | Sang trọng kiểu tạp chí, quá "luxury" cho app ghi chi tiêu |
| 31 | [Anima](https://animaapp.com) | Tối và tím, đúng kiểu AI chung chung cần tránh |
| 32 | [Analogue](https://madebyanalogue.co.uk) | Nghịch ngợm, quá nhiều hiệu ứng chữ |

## Ghi chú

- Inspo là kho **website**, nên phần lớn mẫu là trang giới thiệu sản phẩm, không phải màn hình app. Thứ đáng học là bảng màu, chữ, độ dày đặc và cách các trang này trình bày giao diện app bên trong mockup điện thoại (Copilot Money, Alma, Aave, Coinbase, Stash).
- Awwwards MCP trả về HTTP 403 ở cả `search_sites` lẫn lọc theo tag `finance`, kho element đã cache cũng không có mẫu fintech. Khi Awwwards mở lại, có thể bổ sung mẫu bằng `search_sites` với từ khoá `finance` / `banking`.
- Token màu trong prompt giữ đúng `src/index.css` hiện tại (teal `brand-*` + slate). Nếu muốn đổi màu chủ đạo, sửa ở cả hai nơi.
