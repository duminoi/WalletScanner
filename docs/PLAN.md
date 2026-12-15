# WalletScanner — Kế hoạch triển khai

PWA ghi chép chi tiêu cá nhân, dùng chính trên iPhone (Safari → "Thêm vào MH chính").
Luồng chính: **quét VietQR trong app → nhập chi tiêu → mở app ngân hàng để chuyển khoản → quay lại xác nhận**.

## 1. Các quyết định đã chốt ở phiên trước

| Vấn đề | Quyết định | Lý do |
|---|---|---|
| Luồng | App chi tiêu → quét → app ngân hàng | App ngân hàng không chia sẻ dữ liệu ra ngoài; iOS không đọc được thông báo app khác |
| Nền tảng | PWA | Code trên Windows, không cần Mac, không tốn 99 USD/năm, không hết hạn 7 ngày |
| Dữ liệu | Lưu cục bộ trên máy (IndexedDB) | Dùng một mình, không cần server; có xuất/nhập file sao lưu |
| Nút quét nhanh | Widget Phím tắt mở `/?action=scan` | PWA không tạo được widget iOS thật |

## 1b. Yêu cầu: app ngân hàng phải hiển thị đúng số tiền — và giới hạn với Techcombank

Danh sách chính thức `api.vietqr.io/v2/ios-app-deeplinks` (kiểm tra 14/12/2026) có cờ `autofill`:

- `autofill = 1` (deeplink điền sẵn số TK, số tiền, nội dung): VietinBank iPay, BIDV SmartBanking, ACB ONE, OCB OMNI, MB Bank.
- `autofill = 0` (deeplink **chỉ mở app**): **Techcombank Mobile**, VCB Digibank, VPBank NEO, TPBank… và phần lớn ngân hàng còn lại.

Vì vậy với Techcombank, app dùng luồng **"QR có sẵn số tiền"**:

1. App dựng lại chuỗi VietQR từ mã đã quét, gắn số tiền bạn nhập (tag `54`), chuyển mã sang dạng động (`01 = 12`) và tính lại CRC.
2. Bấm **Lưu ảnh QR** → bảng chia sẻ iOS → *Lưu hình ảnh* vào Ảnh.
3. Bấm **Mở Techcombank** → trong app chọn *Quét QR* → biểu tượng thư viện ảnh → chọn ảnh vừa lưu.
4. Techcombank đọc mã chuẩn VietQR nên hiện đúng người nhận, số tiền, nội dung.

Ngân hàng có `autofill = 1` thì mở thẳng bằng deeplink kèm tham số. Ngân hàng mặc định chọn trong Cài đặt.

**Thử thực tế 15/12/2026 trên iPhone:** nút mở Techcombank qua `dl.vietqr.io/pay?app=tcb` chỉ hiện trang web trung gian, không tự nhảy sang app.
Trang đó thực chất gọi URL scheme riêng của app (`tcb://`), nên nút "Mở app" giờ gọi thẳng scheme. Scheme của 33 app lấy từ trường `fallback` của các trang dl.vietqr.io, lưu ở `src/data/bankApps.json` (`iosScheme`).
`tcb://` chỉ mở màn hình đầu của app. Chưa có cách công khai nào mở thẳng màn chuyển khoản Techcombank với thông tin điền sẵn.

**Luồng chính cho Techcombank (thử thực tế 15/12/2026):** nút **"Chuyển bằng Techcombank"** mở bảng chia sẻ iOS với ảnh QR có số tiền → chọn Techcombank → app báo "Đã nhận diện được mã QR" → **Chuyển tiền**. Ảnh không bị lưu vào thư viện Ảnh. Cách lưu ảnh rồi quét từ thư viện giữ lại làm dự phòng cho app không có trong bảng chia sẻ.

## 2. Bộ công nghệ đề xuất

| Phần | Dùng | Ghi chú |
|---|---|---|
| Khung | Vite + React + TypeScript | Còn chờ bạn xác nhận (xem mục 8) |
| PWA | `vite-plugin-pwa` | Manifest, icon, service worker để chạy offline |
| Style | Tailwind CSS v4 (`@tailwindcss/vite`) | Giao diện mobile-first |
| Quét QR | `qr-scanner` (Nimiq) | Chạy ổn trên Safari iOS, hỗ trợ cả quét từ ảnh |
| Đọc VietQR | Tự viết parser EMVCo TLV + kiểm CRC16 | ~100 dòng, không cần thư viện |
| Lưu trữ | Dexie.js (IndexedDB) | Truy vấn theo tháng, danh mục |
| Biểu đồ | CSS thuần (thanh tỉ lệ, lịch nhiệt) | Thống kê theo danh mục/tháng; không cần thư viện biểu đồ |
| Test | Vitest | Bắt buộc cho parser VietQR và phần tính toán |
| Tạo ảnh QR | `qrcode` | Sinh ảnh VietQR có số tiền cho luồng Techcombank |
| Hosting | GitHub (mã nguồn) + Vercel (tự deploy khi push) | Vercel có sẵn HTTPS — bắt buộc để Safari cho dùng camera |

## 3. Cấu trúc thư mục dự kiến

```
src/
  features/
    scan/          # màn hình quét, hook camera
    expense/       # form nhập, danh sách, chi tiết giao dịch
    stats/         # thống kê
    settings/      # danh mục, ngân hàng mặc định, sao lưu
  lib/
    vietqr/        # parseVietQr.ts, crc16.ts, buildBankDeeplink.ts (+ *.test.ts)
    db/            # dexie schema, repository
    format/        # định dạng tiền VND, ngày
  data/
    banks.json     # danh sách ngân hàng (BIN, tên, logo) chụp từ api.vietqr.io, để chạy offline
  App.tsx, main.tsx
public/
  bank-logos/      # logo tròn <BIN>.webp (128px) lấy từ cdn.vietqr.io/bank-assets/round/<BIN>.png,
                   # service worker lưu sẵn để hiện khi offline; ngân hàng không có logo thì hiện mã viết tắt
docs/PLAN.md
```

## 4. Mô hình dữ liệu

```ts
type ExpenseStatus = 'pending' | 'confirmed' | 'cancelled';

interface Expense {
  id: string;
  amount: number;            // VND, số nguyên
  categoryId: string;
  note?: string;
  status: ExpenseStatus;     // pending = đã mở app ngân hàng nhưng chưa xác nhận chuyển xong
  payee?: { bankBin: string; accountNo: string; accountName?: string };
  transferContent?: string;  // nội dung chuyển khoản đọc từ mã (tag 62.08)
  qrRaw?: string;            // chuỗi QR gốc, giữ để đối chiếu/đọc lại khi parser được nâng cấp
  createdAt: number;
  confirmedAt?: number;
}

interface Category { id: string; name: string; icon: string; color: string; order: number }
```

Chi tiêu nhập tay (tiền mặt) dùng chung bảng, chỉ không có `payee`, lưu thẳng `confirmed`.

## 5. Luồng chính chi tiết

1. **Quét**: mở camera (`qr-scanner`). Có nút phụ "Chọn ảnh QR" (ảnh chụp màn hình mã) và "Nhập tay".
2. **Đọc mã** (`parseVietQr`):
   - Tách TLV, kiểm CRC (tag `63`).
   - Tag `38` (GUID `A000000727`): sub-tag `01` chứa BIN ngân hàng (`00`) và số tài khoản (`01`).
   - Tag `54`: số tiền; tag `62` → `08`: nội dung; tag `59`: tên người nhận (nếu có).
   - Mã không phải VietQR (MoMo, mã cửa hàng…): báo "chưa hỗ trợ", vẫn cho nhập tay.
3. **Form**: điền sẵn ngân hàng (tra `banks.json`), số TK, số tiền, nội dung; người dùng chọn danh mục, sửa số tiền, ghi chú.
4. **Lưu + chuyển**: lưu `pending` → copy số TK (và số tiền) vào clipboard → mở deeplink app ngân hàng đã chọn trong Cài đặt.
5. **Quay lại app**: bắt sự kiện `visibilitychange`; nếu có giao dịch `pending` gần nhất thì hiện hộp "Bạn đã chuyển xong chưa?" → Đã chuyển (`confirmed`) / Huỷ (`cancelled`) / Để sau.
6. Danh sách có mục "Chờ xác nhận" để chốt các giao dịch bị bỏ lửng.

## 6. Các giai đoạn

| # | Giai đoạn | Kết quả | Ước lượng |
|---|---|---|---|
| 0 | Dựng khung | Vite + React + TS + Tailwind + PWA + Dexie + Vitest; deploy HTTPS bản trống để mở thử trên iPhone | 0,5 ngày |
| 1 | Parser VietQR | `lib/vietqr` + unit test với mã mẫu của vài ngân hàng | 0,5 ngày |
| 2 | Quét QR | Màn hình quét, quét từ ảnh, xử lý từ chối quyền camera | 0,5 ngày |
| 3 | Nhập & lưu chi tiêu | Form, danh mục mặc định, danh sách theo ngày | 1 ngày |
| 4 | Mở app ngân hàng | Deeplink, clipboard, hộp xác nhận khi quay lại, chọn ngân hàng mặc định | 0,5–1 ngày |
| 5 | Thống kê | Tổng tháng, biểu đồ theo danh mục | 0,5 ngày |
| 6 | Sao lưu | Xuất/nhập JSON + xuất CSV; gọi `navigator.storage.persist()` | 0,5 ngày |
| 7 | Quét nhanh | `?action=scan` + hướng dẫn tạo widget Phím tắt | 0,25 ngày |

**MVP dùng được hằng ngày = giai đoạn 0–4.** 5–7 làm tiếp sau khi dùng thử vài ngày.

**Trạng thái (15/12/2026):** xong giai đoạn 0–5 và 7, giai đoạn 6 mới có xuất/nhập JSON (chưa có CSV). Giai đoạn 5: màn Báo cáo có Tổng quan (số khoản, trung bình/ngày, ngày chi nhiều nhất, chi theo danh mục, so với tháng trước) và Lịch (tô đậm nhạt theo số tiền mỗi ngày). App có thanh menu dưới: Trang chủ, Lịch sử, Quét QR, Báo cáo, Cài đặt. Chưa thử trên iPhone thật.

**Bổ sung (15/12/2026):**
- Màn nhập dùng bàn phím số riêng của app (phím `000`, xoá lùi) kèm hàng gợi ý: gõ `5` thì gợi ý 5k, 50k, 500k, 5tr; chưa gõ gì thì gợi ý 20k–200k. Bàn phím mở sẵn khi chưa có số tiền, đóng khi chạm vào ô ghi chú.
- Danh mục do người dùng cấu hình: thêm (cả ngay trong màn nhập), sửa tên/biểu tượng/màu, đổi thứ tự, xoá. Xoá danh mục thì các khoản chi của nó chuyển sang "Khác"; "Khác" không xoá được.
- Huỷ giao dịch là xoá hẳn khoản chi (hỏi lại một lần ở màn chuyển khoản). Các khoản `cancelled` từ bản cũ không xoá mà chỉ ẩn khỏi Trang chủ, Lịch sử và Báo cáo.
- Màn chuyển khoản không có nút "Đã chuyển xong" cho đến khi người dùng rời sang app ngân hàng (`visibilitychange` → `hidden`) rồi quay lại; khi đó hiện câu hỏi "Bạn đã chuyển xong chưa?". Mốc rời app lưu trong khoản chi (`leftForBankAppAt`), nên iOS có tắt app thì mở lại vẫn xác nhận được. Lưu ý: khoá màn hình hoặc chuyển sang app khác cũng tính là đã rời.
- Cài đặt → App ngân hàng là màn riêng: ô tìm kiếm không dấu, nhóm "Đang dùng" (công tắc bật/tắt, đặt mặc định) và nhóm "Ngân hàng khác". Luôn còn ít nhất một app bật. Màn chuyển khoản cho chọn app trong số app đang bật cho riêng lần chuyển đó.
- **Chi tiết, chỉnh sửa/xoá giao dịch & Nguồn tiền:** bấm vào giao dịch đã xác nhận (ở Trang chủ, Lịch sử hoặc Lịch trong Báo cáo) mở màn Chi tiết hiển thị số tiền, danh mục, nguồn tiền (`sourceBankAppId`: Tiền mặt hoặc app ngân hàng), thời gian, ghi chú, nội dung CK và người nhận (`PayeeCard`); cho phép chỉnh sửa toàn bộ trường (kể cả ngày/giờ) hoặc xoá (có xác nhận). Quét QR tự ghi nhận app ngân hàng đã dùng.
- **Thu & Chi đầy đủ:** hỗ trợ khoản Thu (`type: 'income'`) với bộ danh mục Thu mặc định tự bổ sung cho máy nâng cấp từ bản cũ (`ensureIncomeCategories`), quản lý danh mục 2 tab Chi tiêu / Thu nhập, lọc Lịch sử (Tất cả / Chi tiêu / Thu nhập), tóm tắt Thu vào & Chênh lệch ở Trang chủ và Báo cáo (kèm cơ cấu danh mục Chi / Thu).

## 7. Rủi ro cần thử thực tế trên iPhone sớm (ngay sau giai đoạn 0–2)

- **Deeplink từ PWA chế độ toàn màn hình**: có thể mở Safari/trang web thay vì nhảy thẳng app ngân hàng. Cần thử với chính ngân hàng bạn dùng; định dạng link `dl.vietqr.io` và danh sách app hỗ trợ (`api.vietqr.io/v2/ios-app-deeplinks`) cũng phải kiểm chứng lại lúc làm. Phương án dự phòng: dùng URL scheme riêng của app ngân hàng, hoặc chỉ copy clipboard rồi người dùng tự mở app.
- **Quyền camera trong PWA standalone**: iOS có thể hỏi lại quyền ở mỗi lần mở; cần xem trải nghiệm có chấp nhận được không.
- **iOS xoá dữ liệu PWA** khi lâu không mở hoặc xoá dữ liệu Safari → nhắc sao lưu định kỳ.
- **Mã QR không chuẩn VietQR** (ví điện tử, mã cửa hàng) → fallback nhập tay.

## 8. Cần bạn quyết định trước khi code

1. **Khung giao diện**: React + TypeScript (đề xuất), Vue, hay HTML/JS thuần?
2. **Hosting**: GitHub Pages (đề xuất, cần repo GitHub) hay Netlify?
3. **Ngân hàng bạn hay dùng** — để thử deeplink đúng app đó trước.
4. **Thư mục Flutter `chi_tieu` dựng dở ở phiên trước** (nằm trong thư mục tạm của phiên cũ): xoá đi như bạn đã dặn?
