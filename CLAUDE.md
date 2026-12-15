# WalletScanner — hướng dẫn cho Claude

PWA ghi chi tiêu cho iPhone. Người dùng quét mã VietQR, nhập số tiền và danh mục, rồi chuyển sang app ngân hàng để chuyển khoản. Dữ liệu chỉ nằm trong IndexedDB trên máy, không có backend. Deploy bằng GitHub và Vercel.

## 1. Đọc trước khi làm

Trước khi viết hoặc sửa bất cứ thứ gì, đọc theo thứ tự:

1. `README.md`: cách chạy, cấu trúc thư mục, luồng chuyển khoản với từng loại app ngân hàng.
2. `docs/PLAN.md`: các quyết định đã chốt, giới hạn của Techcombank, trạng thái từng giai đoạn, rủi ro trên iPhone.
3. `docs/design/mock_design.pen`: bản thiết kế, gồm các màn hình và bảng **Design System** (token, component, trạng thái). Chỉ đọc và sửa qua các tool Pencil MCP, không mở bằng Read/Grep/Edit.
4. Một hai file tương tự trong `src/` với chỗ sắp sửa, để viết cùng một kiểu.

Nếu tài liệu và code mâu thuẫn nhau thì hỏi lại, và ưu tiên code là nguồn của sự thật

## 2. Đồng bộ thiết kế và code

Thiết kế (`mock_design.pen`) và code phải luôn khớp nhau. Mỗi thay đổi giao diện phải làm đủ cả hai phía:

- **Thêm hoặc sửa màn hình, component, trạng thái** trong code: cập nhật frame tương ứng trong file Pencil, và cập nhật bảng Design System nếu có component hoặc trạng thái mới.
- **Sửa thiết kế** trong Pencil: cập nhật code cho khớp, hoặc ghi rõ phần nào chưa làm.
- **Đổi token** (màu, bo góc, cỡ chữ): sửa cả `src/index.css` (`@theme`) lẫn biến trong file Pencil.
- Sau khi sửa file Pencil, chụp từng frame đã đổi bằng `TakeScreenshot` và kiểm tra chữ tiếng Việt không bị cắt, không có khối bị tràn.
- Trong file Pencil, frame màn hình có kích thước 393×852, tên tiếng Anh, xếp từ trái sang phải theo thứ tự: các màn có thanh menu → luồng quét → luồng chuyển khoản → bảng Design System ở cuối.
- Khi báo cáo xong việc, nói rõ đã đồng bộ phía nào. Nếu chưa đồng bộ được thì ghi ra để người dùng biết.

## 3. Phong cách giao diện

Tinh thần: một cuốn sổ tay bỏ túi, bình tĩnh và đáng tin.

- **Toàn bộ chữ trên giao diện là tiếng Việt.** Tên component, file, biến đặt bằng tiếng Anh.
- **Màu**: chỉ dùng token trong `src/index.css`, gồm `brand-*` (teal), `paper` (nền giấy ngà), và slate/amber/red của Tailwind. Không đưa mã màu mới vào component. Màu danh mục lấy từ `defaultCategories.ts`, nền icon danh mục dùng `categoryTint()`.
- **Màu thương hiệu dùng tiết kiệm**: nút chính, tab đang mở, và khối đầu trang `HeroHeader` (mỗi màn có tối đa một khối màu đậm).
- **Card**: nền trắng, viền 1px `slate-200`, dùng hằng `card` trong `buttonStyles.ts`. Không dùng đổ bóng cho card; đổ bóng chỉ dành cho thanh menu nổi.
- **Bo góc**: `rounded-control` (12) cho ô nhập và nút, `rounded-card` (16) cho card, `rounded-hero` (20) cho thẻ tổng.
- **Số tiền**: chữ đậm, `tabular-nums`, định dạng bằng các hàm trong `lib/format/money.ts`, không tự ghép chuỗi. Số tiền chính của màn phải là thứ người dùng nhìn thấy đầu tiên.
- **Trạng thái** luôn có cả màu, chữ và icon, không chỉ dựa vào màu: chờ xác nhận màu amber kèm nhãn "Chờ xác nhận". Khoản đã huỷ bị xoá nên không có trạng thái hiển thị.
- **Dùng một tay**: thao tác chính nằm ở nửa dưới màn hình, vùng chạm ≥ 44px, nút chính cao 52px.
- **Ô nhập** cỡ chữ ≥ 16px, vì Safari trên iPhone tự phóng to trang khi chạm vào ô nhập có chữ nhỏ hơn.
- **Icon** đi kèm chữ. Nút chỉ có icon phải có `aria-label`.
- **Không dùng**: gradient tím hoặc neon, glassmorphism, dark mode mặc định, emoji thay icon trong nút (emoji chỉ dùng cho danh mục).
- Độ tương phản chữ ≥ 4.5:1.

## 4. Thành phần dùng lại

Dùng lại các thành phần này trước khi viết mới; nếu thiếu thì thêm vào đúng chỗ và cập nhật cả bảng Design System.

| Cần | Dùng |
| --- | --- |
| Kiểu nút, card | `src/components/buttonStyles.ts` (`primaryButton`, `secondaryButton`, `dangerTextButton`, `compactSecondaryButton`, `card`) |
| Icon | `src/components/Icon.tsx`: đường vẽ Lucide chép sẵn. Thêm icon mới vào `ICON_SHAPES`, không cài thư viện icon |
| Tiêu đề màn | `ScreenHeader` (màn con, có nút quay lại), `PageHeader` (màn trong thanh menu), `HeroHeader` + `HeroAmount` (khối đầu trang đậm) |
| Nhãn nhỏ viết hoa | `Overline` |
| Thông báo, trạng thái trống | `Alert`, `EmptyState` |
| Chuyển tháng | `MonthSwitcher` |
| Thanh menu dưới | `src/app/TabBar.tsx`; màn có thanh menu chừa `pb-32` |
| Dòng chi tiêu, nhóm theo ngày | `ExpenseRow`, `ExpenseDayGroups` |
| Chọn nguồn tiền / nơi nhận | `PaymentSourcePicker` (`features/expense/PaymentSourcePicker.tsx`) |
| Đọc dữ liệu trong component | `useCategoryMap`, `useMonthExpenses` (`features/expense/useExpenseData.ts`) |
| Số liệu báo cáo | `src/lib/reports/monthReport.ts` |
| Ngày hôm nay trong lúc render | `useToday()`, không gọi `Date.now()`/`new Date()` trực tiếp khi render |

## 5. Kiến trúc và cách viết code

- Stack: Vite, React 19, TypeScript, Tailwind v4, Dexie (IndexedDB), vite-plugin-pwa, Vitest, oxlint. **Không thêm thư viện, pattern hay quy ước mới khi chưa hỏi người dùng.** Biểu đồ hiện làm bằng CSS thuần.
- Điều hướng bằng state trong `src/app/routes.ts`, không dùng router. Thêm màn mới thì thêm vào `Route`, vào `App.tsx`, và vào `TAB_ROUTE_NAMES` nếu màn đó nằm trong thanh menu.
- `src/lib/`: logic thuần, không phụ thuộc React, và **phải có unit test** (VietQR, deeplink, báo cáo, định dạng).
- `src/features/<tên>/`: màn hình và component của từng tính năng. `src/components/`: thành phần dùng chung giữa nhiều tính năng.
- Truy cập DB qua repository trong `src/lib/db/`, không gọi `db.*` rải rác trong component (trừ đọc danh mục).
- Tham số truyền vào `useLiveQuery` phải giữ nguyên tham chiếu (dùng `useState`/`useMemo` cho `Date`). Nếu không, truy vấn chạy lại ở mỗi lần render và có thể lặp vô hạn.
- Comment và thông báo lỗi viết bằng tiếng Việt, câu đầy đủ, giải thích **vì sao** chứ không lặp lại code. Không để "số ma thuật": đặt tên hằng số.

## 6. Lệnh

```powershell
npm run dev
```

```powershell
npm test
```

```powershell
npm run lint
```

```powershell
npm run build
```

Trước khi báo xong việc phải chạy đủ `npm test`, `npm run lint` và `npm run build`, rồi xem giao diện ở cỡ iPhone (375–393px).

Xem trên trình duyệt có hai cấu hình trong `.claude/launch.json`:

- `wallet-scanner` (dev, cổng 5173).
- `wallet-scanner-build` (`vite preview` bản build, cổng 4174). Dùng khi một phiên khác đang chạy dev server.

Bản build có service worker: sau mỗi lần build lại, cần gỡ service worker và xoá cache ở cổng đó, nếu không trình duyệt vẫn hiện bản cũ. Dữ liệu thử nhập vào khi xem phải được xoá sau khi xem xong.

## 7. Ràng buộc nghiệp vụ dễ quên

- **Techcombank (và các app có `autofill: false`) không nhận số tiền qua link.** Cách chính là chia sẻ ảnh VietQR đã gắn số tiền qua bảng chia sẻ của iOS. Cách dự phòng là lưu ảnh rồi quét trong app. Mở app bằng URL scheme riêng (`iosScheme`, ví dụ `tcb://`), không đi qua `dl.vietqr.io`, và không dùng `target="_blank"` cho link scheme.
- Chỉ khoản `confirmed` mới tính vào tổng và báo cáo: `spentOnly` lọc khoản chi (`type !== 'income'`), `incomeOnly` lọc khoản thu (`type === 'income'`). `pending` là đã mở app ngân hàng nhưng chưa xác nhận; huỷ giao dịch là xoá hẳn khoản chi (có hỏi lại trước); `cancelled` chỉ còn ở dữ liệu cũ và bị ẩn khỏi danh sách, báo cáo.
- Nguồn tiền (`sourceBankAppId`): `undefined` (không có `payee`) là Tiền mặt; chuỗi là `appId` trong `bankApps.json`. Quét QR lưu nguồn theo app mặc định và cập nhật khi đổi app ở màn Chuyển khoản. Khoản chuyển khoản cũ chưa có `sourceBankAppId` hiện nhãn "Chuyển khoản".
- Danh mục tách hai nhóm `expense` và `income` (dữ liệu cũ mặc định `expense`). `ensureIncomeCategories()` tự bổ sung danh mục Thu mặc định trên máy nâng cấp từ bản cũ hoặc sau khi nhập sao lưu cũ. Không xoá được `other` và `income-other`.
- Nút "Đã chuyển xong" chỉ hiện sau khi người dùng đã rời app (trang bị ẩn) ở màn chuyển khoản; mốc này lưu ở `leftForBankAppAt`. Web app không biết được giao dịch trong app ngân hàng có thành công hay không.
- Nội dung chuyển khoản không dấu, tối đa 50 ký tự (`normalizeTransferContent`).
- Danh sách ngân hàng và app trong `src/data/*.json` là bản chụp từ API của VietQR. Cập nhật bằng cách tải lại API, không sửa tay từng dòng.
- Những gì chỉ kiểm chứng được trên iPhone thật (camera, bảng chia sẻ, URL scheme, vùng an toàn) phải ghi rõ là "chưa thử trên máy thật" khi báo cáo.

## 8. Git

Không commit, không push. Khi người dùng muốn commit, đề xuất commit message theo quy tắc trong CLAUDE.md toàn cục của họ.
