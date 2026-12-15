# WalletScanner

PWA ghi chép chi tiêu cá nhân cho iPhone: **quét VietQR → nhập chi tiêu → mở app ngân hàng → quay lại chốt giao dịch**.
Dữ liệu chỉ lưu trên máy (IndexedDB), không có server.

Kế hoạch và các quyết định thiết kế: [docs/PLAN.md](docs/PLAN.md).

## Chạy trên máy

```powershell
npm install
npm run dev
```

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy bản phát triển tại `http://localhost:5173` |
| `npm test` | Chạy unit test (Vitest) |
| `npm run lint` | Kiểm tra code (oxlint) |
| `npm run build` | Type-check và build ra `dist/` |

> Safari trên iPhone chỉ cho dùng camera khi trang chạy HTTPS, nên muốn thử quét bằng điện thoại thì dùng bản đã deploy lên Vercel.

## Deploy: GitHub + Vercel

1. Tạo repo trên GitHub và push mã nguồn lên.
2. Vào [vercel.com](https://vercel.com) → **Add New › Project** → chọn repo vừa tạo.
3. Vercel tự nhận ra Vite: Build Command `npm run build`, Output Directory `dist`. Không cần biến môi trường.
4. Bấm **Deploy**. Từ đó, mỗi lần push lên nhánh chính Vercel tự deploy lại.

## Cập nhật bản mới trên iPhone

Sau khi Vercel deploy xong, app trên iPhone tự lấy bản mới khi bạn mở lại nó (chuyển từ app khác về, hoặc bấm icon trên màn hình chính):

1. App tải bản mới ngầm trong vài giây.
2. Nếu đang ở Trang chủ, Lịch sử, Báo cáo hoặc Cài đặt, app tự tải lại sang bản mới.
3. Nếu đang quét mã, nhập chi tiêu hoặc chuyển khoản, app chờ tới khi bạn quay về các màn trên để không mất dữ liệu đang nhập.

Cơ chế nằm ở `src/app/useAppUpdate.ts`. Cần vì iOS giữ PWA trong bộ nhớ, mở lại từ màn hình chính không tải lại trang nên không tự kiểm tra bản mới.

## Cài lên iPhone

1. Mở link Vercel bằng **Safari** → nút **Chia sẻ** → **Thêm vào MH chính**.
2. Mở app từ icon trên màn hình chính → **Cài đặt** → **App ngân hàng**: bật công tắc các app bạn có và chọn một app mặc định. Khi chuyển khoản, màn chuyển khoản cho chọn nhanh giữa các app đang bật.
3. (Tuỳ chọn) Tạo phím tắt "Mở URL" tới `https://<tên-app>.vercel.app/?action=scan` và thêm widget Phím tắt để quét nhanh.

## Chuyển khoản với app ngân hàng

- App có cờ **điền sẵn** (VietinBank, BIDV, ACB, OCB, MB): bấm một nút là mở app ngân hàng với đủ số TK, số tiền, nội dung, qua deeplink `dl.vietqr.io`.
- App **không điền sẵn** (Techcombank, Vietcombank, VPBank…): WalletScanner tạo ảnh mã VietQR đã gắn số tiền → **Chuyển bằng <app>** → trong bảng chia sẻ chọn app ngân hàng → *Chuyển tiền*. Ảnh không bị lưu vào máy (đã thử với Techcombank).
- Nếu app ngân hàng không có trong bảng chia sẻ: lưu ảnh → mở app (gọi thẳng URL scheme, ví dụ `tcb://`) → *Quét QR* → chọn ảnh từ thư viện.

Danh sách ngân hàng và app nằm trong `src/data/*.json`, chụp từ API công khai của VietQR (`api.vietqr.io/v2/banks`, `/v2/ios-app-deeplinks`). Khi ngân hàng thay đổi hỗ trợ deeplink, tải lại API và cập nhật hai file này.

## Cấu trúc

```
src/
  app/routes.ts          điều hướng giữa các màn hình (state, không dùng router)
  app/TabBar.tsx         thanh menu dưới (Trang chủ, Lịch sử, Quét QR, Báo cáo, Cài đặt)
  components/            thành phần dùng chung (header, nút, icon, chuyển tháng)
  features/
    scan/                quét QR bằng camera hoặc từ ảnh
    expense/             trang chủ, lịch sử, form nhập, dòng giao dịch
    reports/             báo cáo tháng: tổng quan, lịch chi tiêu, chi theo danh mục
    transfer/            mở app ngân hàng, ảnh QR có số tiền, chốt giao dịch
    categories/          thêm, sửa, xoá, sắp xếp danh mục chi tiêu
    settings/            app ngân hàng đang dùng (tìm kiếm, bật/tắt, mặc định), sao lưu
  lib/
    vietqr/              đọc/ghi mã VietQR (EMVCo TLV + CRC16), có unit test
    amount/              bàn phím số tiền và gợi ý nghìn/triệu, có unit test
    banks/               danh bạ ngân hàng, tìm kiếm, app đang bật, dựng deeplink
    categories/          kiểm tra tên và thứ tự danh mục, có unit test
    db/                  Dexie (IndexedDB), repository, sao lưu
    format/              định dạng tiền, ngày, chuẩn hoá chữ để tìm không dấu
    reports/             tính số liệu báo cáo, có unit test
  data/                  dữ liệu ngân hàng chụp từ VietQR
```
