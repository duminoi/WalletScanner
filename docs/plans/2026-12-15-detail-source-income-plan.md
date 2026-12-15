# Kế hoạch chi tiết: Chi tiết giao dịch, Nguồn tiền & Thu – Chi

Tài liệu này mô tả kế hoạch triển khai 2 chặng tiếp theo cho **WalletScanner**:

- **Chặng 1:** Chi tiết, chỉnh sửa/xoá giao dịch & Nguồn tiền (Tiền mặt / App ngân hàng).
- **Chặng 2:** Tính năng Thu & Chi đầy đủ (giao dịch Thu, danh mục Thu, Trang chủ, Lịch sử, Báo cáo).

Mỗi chặng được làm trọn vẹn theo chu trình: **Logic thuần + Unit test → Giao diện → Đồng bộ `docs/design/mock_design.pen` → Cập nhật `CLAUDE.md` & `docs/PLAN.md` → Chạy `test / lint / build` & kiểm tra trên trình duyệt cỡ iPhone (393×852)** trước khi sang chặng kế tiếp.

---

## Chặng 1: Chi tiết, chỉnh sửa/xoá giao dịch & Nguồn tiền

### 1.1. Mô hình dữ liệu & tương thích ngược

- **File:** `src/lib/db/types.ts`
  - Thêm trường tuỳ chọn vào `Expense`:
    ```ts
    /**
     * appId của app ngân hàng dùng để thanh toán (theo src/data/bankApps.json).
     * undefined + không có payee = Tiền mặt.
     * undefined + có payee = khoản chuyển khoản từ bản cũ chưa ghi nhận nguồn app.
     */
    sourceBankAppId?: string
    ```
  - Không cần nâng `db.version(1)` trong `src/lib/db/db.ts` vì không cần index mới; các file sao lưu JSON cũ (`backup.ts`) tương thích ngược 100%.

- **File:** `src/lib/db/expenseRepository.ts`
  - Thêm kiểu `ExpenseUpdate` cho phép cập nhật:
    - `amount`, `categoryId`, `note`, `transferContent`, `createdAt`, `sourceBankAppId`.
  - Thêm hàm:
    - `updateExpense(id: string, patch: ExpenseUpdate): Promise<void>`
    - `setExpenseSourceBankApp(id: string, bankAppId: string): Promise<void>` (dùng ở `TransferScreen` khi người dùng đổi app ngân hàng trước hoặc khi xác nhận).

### 1.2. Logic thuần & Unit test (`src/lib/`)

- **Nguồn tiền (`src/lib/banks/paymentSource.ts` + `paymentSource.test.ts`):**
  - Định nghĩa kiểu mô tả nguồn tiền đã phân giải (`kind: 'cash' | 'bank' | 'legacy-transfer'`, `label`, `shortLabel`, `bankApp?: BankApp`).
  - Hàm `resolvePaymentSource(expense)`:
    - Có `sourceBankAppId` và tìm thấy trong `bankApps.json` → `{ kind: 'bank', label: app.appName, shortLabel: bankShortName(app), bankApp }`.
    - Có `payee` nhưng không có `sourceBankAppId` (dữ liệu cũ) → `{ kind: 'legacy-transfer', label: 'Chuyển khoản', shortLabel: 'Chuyển khoản' }`.
    - Còn lại → `{ kind: 'cash', label: 'Tiền mặt', shortLabel: 'Tiền mặt' }`.
- **Định dạng ngày giờ (`src/lib/format/date.ts` + `date.test.ts`):**
  - `formatFullDateTime(timestamp)`: ví dụ `"Thứ Ba, 15/12/2026 · 14:20"` (hiển thị trên màn Chi tiết).
  - `toDateTimeLocalValue(timestamp)` và `fromDateTimeLocalValue(value)`: chuyển đổi giữa timestamp (ms) và chuỗi `YYYY-MM-DDTHH:mm` theo múi giờ máy cho `<input type="datetime-local">` (giữ nguyên giá trị cũ nếu chuỗi không hợp lệ).

### 1.3. Điều hướng (`src/app/routes.ts` & `src/App.tsx`)

- Thêm route mới vào `Route`:
  ```ts
  | { name: 'expense-detail'; expenseId: string; returnTo: TabRouteName }
  | { name: 'expense-edit'; expenseId: string; returnTo: TabRouteName }
  ```
- Cả hai màn đều là màn con toàn màn hình (không hiện `TabBar`), dùng `ScreenHeader` có nút quay lại:
  - Từ `expense-detail` bấm quay lại → về đúng màn `returnTo` (`home`, `history` hoặc `reports`).
  - Từ `expense-edit` bấm quay lại hoặc bấm **Lưu thay đổi** → về lại `expense-detail` của chính giao dịch đó.
  - Xoá giao dịch trong `expense-detail` → quay về `returnTo`.

### 1.4. Component dùng lại: `PaymentSourcePicker`

- **File:** `src/features/expense/PaymentSourcePicker.tsx`
- Hiển thị hàng cuộn ngang (cùng phong cách `BankAppChooser` ở `TransferScreen`):
  - Lựa chọn đầu tiên: **Tiền mặt** (icon `wallet` hoặc `banknote` thêm vào `ICON_SHAPES` trong `src/components/Icon.tsx`).
  - Các lựa chọn tiếp theo: danh sách app ngân hàng đang bật (`settings.enabledBankAppIds`), kèm `BankLogo` và tên ngắn (`Techcombank`, `MB`, `VCB`...).
  - Nếu đang sửa một giao dịch cũ dùng app ngân hàng hiện đã tắt trong Cài đặt, vẫn giữ lựa chọn app đó trong hàng để không làm mất dữ liệu hiện tại.
- Trạng thái được chọn: viền `1.5px` `brand-600`, nền `brand-50`, chữ `brand-800` + icon `check` (khớp `BankAppChooser`).

### 1.5. Ghi nhận nguồn tiền khi tạo & chuyển khoản

- **`ExpenseFormScreen.tsx` (tạo mới):**
  - Khi **nhập tay** (không có `draft.payee`):
    - Tiêu đề đổi từ `"Chi tiêu tiền mặt"` thành `"Ghi chi tiêu"`.
    - Hiển thị `PaymentSourcePicker` (mặc định: **Tiền mặt**).
    - Hiển thị thêm ô chọn **Thời gian** (mặc định là thời điểm hiện tại, bấm để đổi nếu cần nhập bù giao dịch cũ; chữ `16px` chống zoom trên Safari iOS).
  - Khi **quét QR** (có `draft.payee`):
    - Tự gán `sourceBankAppId: settings.bankAppId` lúc tạo khoản `pending`.
- **`TransferScreen.tsx`:**
  - Khởi tạo `chosenAppId` từ `expense.sourceBankAppId ?? settings.bankAppId`.
  - Khi người dùng chọn app khác ở `BankAppChooser` → gọi `setExpenseSourceBankApp(expenseId, appId)` ngay để lưu vào DB.
  - Khi bấm **Đã chuyển xong** → đảm bảo lưu `sourceBankAppId: bankApp.appId` cùng lúc xác nhận.

### 1.6. Màn Chi tiết giao dịch (`ExpenseDetailScreen`)

- **File:** `src/features/expense/ExpenseDetailScreen.tsx`
- **Điểm mở:**
  - `HomeScreen`: bấm vào dòng trong "Gần đây" → mở `expense-detail` (`returnTo: 'home'`). Dòng "Chờ xác nhận" vẫn mở `transfer`.
  - `HistoryScreen`: bấm vào dòng `confirmed` → mở `expense-detail` (`returnTo: 'history'`). Dòng `pending` vẫn mở `transfer`.
  - `ReportsScreen` (tab Lịch → danh sách ngày đang chọn): bấm vào dòng → mở `expense-detail` (`returnTo: 'reports'`).
- **Bố cục màn hình:**
  1. `ScreenHeader` tiêu đề `"Chi tiết chi tiêu"`, nút quay lại.
  2. **Khối số tiền đầu màn:** căn giữa, nhãn `Overline` ("Đã chi"), số tiền lớn `40px` đậm `tabular-nums` (`−45.000 ₫`).
  3. **Card thông tin chi tiết (`card`):** danh sách hàng có nhãn trái / giá trị phải:
     - **Danh mục:** vòng tròn `categoryTint` + emoji + tên danh mục.
     - **Nguồn tiền:** `BankLogo` + tên app ngân hàng (hoặc icon Tiền mặt + `"Tiền mặt"`, hoặc `"Chuyển khoản"` với dữ liệu cũ).
     - **Thời gian:** `formatFullDateTime(expense.createdAt)`.
     - **Ghi chú:** chỉ hiện khi có `expense.note`.
     - **Nội dung CK:** chỉ hiện khi có `expense.transferContent`.
  4. **Thẻ người nhận:** nếu có `expense.payee`, hiển thị `PayeeCard` kèm nút copy nhanh số TK (tái sử dụng `useCopyToClipboard`).
  5. **Thanh đáy cố định (`sticky bottom-0`):**
     - Mặc định: 2 nút — **Chỉnh sửa** (`primaryButton`, icon `pencil-line`) và **Xoá giao dịch** (`dangerTextButton`, icon `trash-2`).
     - Khi bấm **Xoá giao dịch**: chuyển sang khối xác nhận ngay tại thanh đáy (giống `CancelConfirmation` ở `TransferScreen`): *"Xoá khoản chi này khỏi app? Không thể khôi phục."* kèm nút **Không xoá** / **Xoá**.

### 1.7. Chế độ Chỉnh sửa giao dịch

- Tái sử dụng `ExpenseFormScreen` (nhận thêm prop `editingExpense?: Expense` hoặc tách phần thân form chung `ExpenseEditorForm` để `ExpenseFormScreen` gọn, dễ đọc):
  - Tiêu đề: `"Sửa chi tiêu"`.
  - Điền sẵn toàn bộ dữ liệu hiện tại (`amount`, `categoryId`, `sourceBankAppId`, `createdAt`, `note`, `transferContent`). Bàn phím số (`AmountKeypad`) **đóng sẵn** khi mở màn sửa để người dùng nhìn thấy toàn bộ các trường và chạm vào số tiền mới bật bàn phím.
  - Nếu có `payee`: hiển thị `PayeeCard` chỉ đọc ở đầu màn và cho sửa `transferContent` (chuẩn hoá không dấu tối đa 50 ký tự khi lưu).
  - Nút chính ở đáy: **Lưu thay đổi** (`primaryButton`).

### 1.8. Cập nhật dòng giao dịch (`ExpenseRow.tsx`)

- Hiển thị tên ngắn của nguồn tiền thay cho chữ chung `"chuyển khoản"`:
  - Ví dụ: `14:20 · Techcombank`, `14:20 · MB`, `14:20 · Tiền mặt`.
- Dòng có `onClick` thêm mũi tên nhỏ `chevron-right` (màu `slate-300`, kích thước `size-4`) hoặc giữ gọn thoáng tuỳ độ chật ở cỡ 375px (kiểm tra thực tế khi chụp màn hình).

### 1.9. Đồng bộ thiết kế, tài liệu & kiểm thử Chặng 1

- **Pencil (`docs/design/mock_design.pen`):**
  - Thêm frame `Expense Detail` (393×852) đặt cạnh `Expense Form`.
  - Cập nhật frame `Expense Form` (thêm phần Nguồn tiền & Thời gian).
  - Cập nhật bảng **Design System** nếu thêm component `PaymentSourcePicker` hoặc icon mới (`banknote`/`wallet`).
  - Chụp `TakeScreenshot` từng frame đã đổi, kiểm tra chữ tiếng Việt không cắt, không tràn.
- **Tài liệu:** cập nhật `CLAUDE.md` (mô tả route mới, `sourceBankAppId`) và `docs/PLAN.md`.
- **Kiểm tra trước khi chốt Chặng 1:**
  - `npm test` (tất cả test cũ + `paymentSource.test.ts`, `date.test.ts` đều xanh).
  - `npm run lint` và `npm run build` sạch lỗi.
  - Chạy trình duyệt ở cỡ iPhone (393×852), kiểm tra đủ luồng: tạo tay chọn nguồn tiền → mở chi tiết → sửa số tiền/danh mục/nguồn/thời gian → xác nhận cập nhật ở Trang chủ & Lịch sử → xoá khoản thử sạch sẽ.

---

## Chặng 2: Thu & Chi đầy đủ (Income + Expense)

### 2.1. Mô hình dữ liệu & tương thích ngược

- **File:** `src/lib/db/types.ts`
  - Thêm kiểu loại giao dịch:
    ```ts
    export type TransactionType = 'expense' | 'income'
    ```
  - Mở rộng `Expense` (giữ tên bảng `expenses` trong IndexedDB để không vỡ migration hay file backup cũ):
    ```ts
    /** Mặc định 'expense' cho dữ liệu tạo từ bản cũ. */
    type?: TransactionType
    ```
  - Mở rộng `Category`:
    ```ts
    /** Mặc định 'expense' cho danh mục từ bản cũ. */
    type?: TransactionType
    ```
  - Helper chuẩn hoá: `getTransactionType(item): TransactionType` trả về `item.type ?? 'expense'`.

- **Danh mục Thu mặc định (`src/lib/db/defaultCategories.ts`):**
  - Thêm `DEFAULT_INCOME_CATEGORIES` và `FALLBACK_INCOME_CATEGORY_ID = 'income-other'`:
    - `income-salary`: Lương (`💼`, `#0d9488`)
    - `income-bonus`: Thưởng (`🎁`, `#f59e0b`)
    - `income-freelance`: Làm thêm (`💻`, `#6366f1`)
    - `income-refund`: Hoàn tiền / Thu nợ (`↩️` hoặc `🔄`, `#0ea5e9`)
    - `income-interest`: Lãi / Đầu tư (`📈`, `#22c55e`)
    - `income-other`: Thu khác (`💰`, `#64748b`, `order: 99`, không xoá được — giữ khoản thu khi xoá danh mục thu khác).
  - **Bổ sung cho máy đang dùng bản cũ (`src/lib/db/categoryRepository.ts` hoặc `db.ts`):**
    - Hàm `ensureIncomeCategories()`: khi app khởi chạy (hoặc mở danh mục), nếu trong `db.categories` chưa có danh mục nào mang `type === 'income'`, tự động `bulkPut(DEFAULT_INCOME_CATEGORIES)`. Không đụng tới danh mục chi tiêu hiện có của người dùng.
  - **Cập nhật `deleteCategory(id)`:** không cho xoá cả `FALLBACK_CATEGORY_ID` (`'other'`) lẫn `FALLBACK_INCOME_CATEGORY_ID` (`'income-other'`); khi xoá danh mục Thu thì chuyển khoản thu thuộc danh mục đó về `'income-other'`.

### 2.2. Nhập mới, Chi tiết & Chỉnh sửa cho Thu và Chi

- **Màn Nhập (`ExpenseFormScreen`):**
  - Khi nhập tay (không có `draft.payee`):
    - Thêm thanh chuyển 2 mục ở đầu màn: **Chi tiêu** | **Thu nhập** (dùng segmented control giống tab `Tổng quan | Lịch` ở `ReportsScreen`).
    - Khi đổi loại Thu ↔ Chi:
      - Lưới danh mục tự đổi sang danh mục cùng loại, đặt `categoryId` mặc định về danh mục đầu tiên/fallback của loại đó.
      - Nhãn nguồn tiền đổi ngữ cảnh: `"Nguồn tiền"` (Chi tiêu) ↔ `"Nhận vào"` (Thu nhập).
      - Nút thêm nhanh danh mục (`CategoryEditorSheet`) tạo danh mục đúng loại đang chọn.
      - Tiêu đề nút lưu: `"Lưu chi tiêu"` ↔ `"Lưu khoản thu"`.
  - Khi quét VietQR (`draft.payee` tồn tại): luôn là **Chi tiêu chuyển khoản**, không hiện thanh chuyển Thu/Chi để giữ luồng quét thật nhanh.

- **Màn Chi tiết (`ExpenseDetailScreen`) & Sửa (`ExpenseFormScreen`):**
  - Khoản **Thu**:
    - Nhãn trên cùng: `"Đã thu"`.
    - Số tiền: `+5.000.000 ₫` màu `brand-700` (luôn có cả dấu `+`, màu và chữ nhãn — không chỉ dựa vào màu).
    - Nhãn dòng nguồn tiền: `"Nhận vào"`.
  - Cho phép sửa đầy đủ các trường; không đổi loại Thu ↔ Chi đối với khoản có `payee` (chuyển khoản QR).

### 2.3. Quản lý danh mục (`CategoriesScreen` & `CategoryEditorSheet`)

- Thêm segmented tab **Chi tiêu** | **Thu nhập** ngay dưới `ScreenHeader` trong `CategoriesScreen.tsx`.
- Sắp xếp thứ tự (`moveCategory`), thêm mới, sửa, xoá hoạt động độc lập trong từng nhóm Thu hoặc Chi.
- Cập nhật `src/lib/categories/categoryRules.ts` + `categoryRules.test.ts` để `nextCategoryOrder` và `swapCategoryOrder` chỉ xét các danh mục cùng `type`.

### 2.4. Trang chủ (`HomeScreen`)

- **Khối `HeroHeader`:**
  - Giữ **Đã chi tháng X** là con số lớn nhất (hoặc **Chênh lệch tháng X** — sẽ chốt lại lúc bắt đầu Chặng 2, mặc định đề xuất giữ *Đã chi tháng X* là số chính + 2 cột phụ gọn ngay bên dưới: **Thu vào** và **Còn lại / Chênh lệch** để không phá vỡ thói quen xem nhanh hiện tại).
  - Thanh tỉ lệ danh mục (`CategoryShareBar`) vẫn biểu diễn cơ cấu chi tiêu tháng.
- **Danh sách "Gần đây":**
  - Hiển thị cả khoản Thu và khoản Chi:
    - Khoản Chi: `−45.000 ₫` (màu chữ mặc định `slate-900`).
    - Khoản Thu: `+15.000.000 ₫` (màu `brand-700`, kèm chữ `"Thu"` hoặc dấu `+` rõ ràng).

### 2.5. Lịch sử (`HistoryScreen`)

- **Tóm tắt tháng:** hiển thị 3 số gọn trong 1 card hoặc dòng tóm tắt: **Thu** (`+...`), **Chi** (`−...`), **Chênh lệch**.
- **Bộ lọc loại giao dịch:** 3 nút pill **Tất cả** | **Chi tiêu** | **Thu nhập** ngay dưới `MonthSwitcher`.
- **Nhóm theo ngày (`ExpenseDayGroups`):** tổng ngày hiển thị đúng dấu (hoặc tách tổng chi / tổng thu nếu ngày có cả hai).

### 2.6. Báo cáo (`ReportsScreen` & `src/lib/reports/monthReport.ts`)

- **Logic thuần (`monthReport.ts` + `monthReport.test.ts`):**
  - `confirmedExpensesOnly(items)` (khoản `confirmed` và `type !== 'income'`).
  - `confirmedIncomesOnly(items)` (khoản `confirmed` và `type === 'income'`).
  - `netAmount(items)` = `sumAmount(incomes) - sumAmount(expenses)`.
  - Giữ `spentOnly` làm alias hoặc thay đồng bộ ở mọi nơi gọi để không sót chỗ nào cộng nhầm khoản Thu vào Tổng chi!
- **Giao diện `ReportsScreen`:**
  - `HeroHeader`: hiển thị **Tổng chi** (hoặc chuyển đổi xem **Chi tiêu / Thu nhập**), kèm dòng so sánh **Tổng thu** & **Chênh lệch** tháng đó.
  - Tab **Tổng quan:**
    - Thêm card **Thu – Chi tháng X**: Tổng thu, Tổng chi, Chênh lệch (với thanh tỉ lệ CSS thuần so sánh Thu vs Chi).
    - Giữ 3 chỉ số nhanh chi tiêu (Số khoản chi, Trung bình/ngày, Ngày chi nhiều nhất).
    - Khối **Theo danh mục:** có nút gạt nhỏ **Chi tiêu / Thu nhập** để xem cơ cấu danh mục Chi hoặc cơ cấu danh mục Thu.
  - Tab **Lịch:** lịch nhiệt vẫn tô đậm theo mức chi tiêu từng ngày (giúp phát hiện ngày chi cao), còn danh sách chi tiết bên dưới ngày được chọn hiển thị cả khoản Thu và khoản Chi của ngày đó (bấm vào mở `ExpenseDetailScreen`).

### 2.7. Đồng bộ thiết kế, tài liệu & kiểm thử Chặng 2

- **Pencil (`docs/design/mock_design.pen`):**
  - Cập nhật các frame: `Home`, `History`, `Reports`, `Expense Form`, `Expense Detail`, `Categories`.
  - Cập nhật bảng **Design System** (kiểu hiển thị số tiền Thu `+` màu `brand-700`, segmented control Thu/Chi).
  - Chụp `TakeScreenshot` kiểm tra toàn bộ frame đã sửa.
- **Tài liệu:** cập nhật `CLAUDE.md`, `docs/PLAN.md`, `README.md`.
- **Kiểm tra trước khi chốt Chặng 2:**
  - `npm test` (unit test mới cho `monthReport`, `categoryRules`, tương thích ngược dữ liệu cũ không có `type`).
  - `npm run lint`, `npm run build`.
  - Kiểm tra trên trình duyệt cỡ iPhone: tạo khoản Thu → kiểm tra Trang chủ, Lịch sử (lọc Tất cả/Chi/Thu), Báo cáo (Thu/Chi/Chênh lệch, danh mục Thu) → mở chi tiết & sửa khoản Thu → xoá dữ liệu thử.

---

## Thứ tự thực hiện đề xuất

| Bước | Nội dung | Kết quả bàn giao |
|---|---|---|
| **1** | **Chặng 1 — Logic & DB:** `types.ts`, `expenseRepository.ts`, `paymentSource.ts`, `date.ts` + unit test | Unit test xanh, dữ liệu cũ tương thích 100% |
| **2** | **Chặng 1 — UI:** `PaymentSourcePicker`, `ExpenseDetailScreen`, chế độ sửa ở `ExpenseFormScreen`, cập nhật `TransferScreen`, `ExpenseRow`, `Home`, `History`, `Reports` | Xem/sửa/xoá giao dịch & chọn nguồn tiền chạy hoàn chỉnh |
| **3** | **Chặng 1 — Đồng bộ & Nghiệm thu:** Pencil (`mock_design.pen`), `CLAUDE.md`, `PLAN.md`, `test/lint/build`, kiểm tra trình duyệt iPhone | Chốt xong Chặng 1 |
| **4** | **Chặng 2 — Logic & DB:** `TransactionType`, danh mục Thu mặc định + `ensureIncomeCategories`, cập nhật `categoryRules` & `monthReport` + unit test | Toàn bộ tính toán Thu/Chi chính xác, không cộng nhầm Thu vào Chi |
| **5** | **Chặng 2 — UI:** Form nhập/sửa Thu-Chi, Chi tiết Thu-Chi, `CategoriesScreen` 2 tab, cập nhật `Home`, `History`, `Reports` | App quản lý đầy đủ Thu & Chi |
| **6** | **Chặng 2 — Đồng bộ & Nghiệm thu:** Pencil (`mock_design.pen`), tài liệu, `test/lint/build`, kiểm tra trình duyệt iPhone | Chốt xong Chặng 2 |

> **Lưu ý kiểm chứng trên iPhone thật:** ô chọn `<input type="datetime-local">` trên Safari iOS (cỡ chữ 16px, giao diện bánh xe ngày giờ của iOS) và vùng an toàn thanh đáy của `ExpenseDetailScreen` sẽ cần ghi chú "chưa thử trên máy thật" cho đến khi bạn mở thử trên iPhone sau khi deploy.
