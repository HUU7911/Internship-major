# Nguyen Quoc Tuan – CART SERVICE, ORDER SERVICE, PAYMENT SERVICE VÀ WEB APP

## 1. Giới thiệu

Member 4 phụ trách xây dựng các chức năng liên quan đến giỏ hàng, đặt hàng, thanh toán và giao diện người dùng của hệ thống Shop Meal.

Các thành phần đảm nhiệm những nhiệm vụ chính:

- **Cart Service:** Quản lý giỏ hàng và các sản phẩm người dùng đã chọn.
- **Order Service:** Xử lý quá trình đặt hàng, quản lý đơn hàng và cập nhật trạng thái đơn hàng.
- **Payment Service:** Tích hợp cổng thanh toán PayOS, tạo liên kết thanh toán và tiếp nhận kết quả thanh toán.
- **Web App:** Xây dựng giao diện website, kết nối các API backend và cung cấp chức năng cho khách hàng cũng như nhân viên quản trị.

Các dịch vụ backend được phát triển bằng Spring Boot, Java 25 và sử dụng MySQL để lưu trữ dữ liệu nghiệp vụ. Frontend được xây dựng bằng React, TypeScript và Vite.

## 2. Công nghệ sử dụng

| Công nghệ | Vai trò | Phạm vi sử dụng |
|---|---|---|
| Java 25 | Ngôn ngữ lập trình | Phát triển các dịch vụ backend |
| Spring Boot 4.1.2 | Backend Framework | Xây dựng REST API và xử lý nghiệp vụ |
| Spring Data JPA | Truy cập dữ liệu | Thao tác với cơ sở dữ liệu MySQL |
| Spring Security | Bảo mật | Xác thực JWT và bảo vệ API |
| Spring Cloud OpenFeign | Giao tiếp dịch vụ | Gọi API giữa các microservice |
| Netflix Eureka Client | Service Discovery | Đăng ký và tìm kiếm dịch vụ |
| Apache Kafka | Message Broker | Gửi sự kiện đơn hàng và thông báo |
| MySQL | Cơ sở dữ liệu | Lưu trữ giỏ hàng, đơn hàng và thanh toán |
| PayOS Java SDK | Cổng thanh toán | Tạo liên kết thanh toán và xác minh webhook |
| Socket.IO | Giao tiếp thời gian thực | Thông báo đơn hàng và thay đổi trạng thái |
| React 18 | Frontend Framework | Xây dựng giao diện người dùng |
| TypeScript | Ngôn ngữ lập trình | Phát triển frontend có kiểu dữ liệu |
| Vite | Build Tool | Chạy môi trường phát triển và đóng gói ứng dụng |
| Material UI | UI Framework | Xây dựng các thành phần giao diện |
| Axios | HTTP Client | Gửi request đến API Gateway |
| React Router | Routing | Điều hướng giữa các trang |
| Socket.IO Client | Realtime Client | Nhận thông báo trạng thái đơn hàng |

## 3. Cart Service – Quản lý giỏ hàng

### 3.1. Tổng quan

Cart Service chịu trách nhiệm quản lý giỏ hàng của từng tài khoản người dùng. Mỗi giỏ hàng được liên kết với một `userId` và có thể chứa nhiều sản phẩm.

Thông tin giỏ hàng được lưu trữ trong MySQL thông qua Spring Data JPA.

**Thông tin cấu hình:**

| Thuộc tính | Giá trị |
|---|---|
| Service name | `cart-service` |
| Port | `8085` |
| Context path | `/cart` |
| Database | MySQL |
| Database name | `cart_db` |
| Service Discovery | Eureka |
| Authentication | JWT |

### 3.2. Chức năng chính

- Thêm sản phẩm vào giỏ hàng.
- Lấy danh sách sản phẩm trong giỏ hàng của người dùng hiện tại.
- Tăng số lượng sản phẩm.
- Giảm số lượng sản phẩm.
- Xóa một sản phẩm khỏi giỏ hàng.
- Xóa toàn bộ sản phẩm trong giỏ hàng.
- Tự động tính tổng tiền dựa trên đơn giá và số lượng.

Khi thêm sản phẩm, Cart Service sử dụng Product Service thông qua OpenFeign để kiểm tra thông tin sản phẩm. Nếu sản phẩm đã tồn tại trong giỏ hàng, hệ thống tăng số lượng thay vì tạo một dòng sản phẩm mới.

### 3.3. API

Các API được khai báo trong `CartController`.

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | `/add` | Thêm sản phẩm vào giỏ hàng |
| GET | `/my-cart` | Lấy giỏ hàng hiện tại |
| PATCH | `/items/{itemId}/increase` | Tăng số lượng sản phẩm |
| PATCH | `/items/{itemId}/decrease` | Giảm số lượng sản phẩm |
| DELETE | `/items/{itemId}` | Xóa sản phẩm khỏi giỏ hàng |
| DELETE | `/clear-my-cart` | Xóa toàn bộ giỏ hàng |

**Ví dụ:** Thêm sản phẩm vào giỏ hàng.

```json
{
  "productId": "product-id",
  "price": 35000
}
```

### 3.4. Cấu trúc dữ liệu

Cart Service sử dụng hai entity chính:

- `Cart`: Lưu thông tin giỏ hàng, người sở hữu, danh sách sản phẩm và tổng tiền.
- `CartItem`: Lưu thông tin từng sản phẩm trong giỏ hàng như mã sản phẩm, tên, hình ảnh, giá và số lượng.

Quan hệ giữa hai entity là One-to-Many: một giỏ hàng có thể chứa nhiều sản phẩm.

## 4. Order Service – Quản lý đơn hàng

### 4.1. Tổng quan

Order Service là thành phần xử lý nghiệp vụ đặt hàng của Shop Meal. Dịch vụ tiếp nhận yêu cầu đặt hàng, lấy dữ liệu từ giỏ hàng hoặc sản phẩm, tạo đơn hàng và phối hợp với Payment Service khi người dùng lựa chọn thanh toán trực tuyến.

Ngoài ra, dịch vụ hỗ trợ quản lý trạng thái đơn hàng, gửi thông báo và cập nhật dữ liệu theo thời gian thực.

**Thông tin cấu hình:**

| Thuộc tính | Giá trị |
|---|---|
| Service name | `order-service` |
| Port | `8086` |
| Context path | `/order` |
| Database | MySQL |
| Database name | `order_db` |
| Message Broker | Kafka |
| Service Discovery | Eureka |
| Authentication | JWT |
| Realtime | Socket.IO |

### 4.2. Chức năng chính

**Đối với khách hàng:**

- Đặt hàng từ giỏ hàng.
- Mua ngay một sản phẩm mà không cần thông qua giỏ hàng.
- Lựa chọn phương thức thanh toán COD hoặc PayOS.
- Xem danh sách đơn hàng đã đặt.
- Xem chi tiết đơn hàng.
- Hủy đơn hàng theo điều kiện nghiệp vụ.

**Đối với quản trị viên:**

- Xem danh sách đơn hàng.
- Lọc đơn hàng theo trạng thái.
- Cập nhật trạng thái đơn hàng.
- Xác nhận thanh toán đối với đơn hàng phù hợp.

### 4.3. API khách hàng

Các API được khai báo trong `OrderController`.

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | `/create` | Tạo đơn hàng từ giỏ hàng |
| POST | `/buyNow/create` | Đặt mua ngay |
| GET | `/my-orders` | Lấy danh sách đơn hàng của người dùng |
| GET | `/{id}` | Xem chi tiết đơn hàng |
| PATCH | `/{id}/cancel` | Hủy đơn hàng |

### 4.4. API quản trị

Các API được khai báo trong `OrderAdminController`.

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | `/admin` | Lấy danh sách đơn hàng, hỗ trợ lọc trạng thái |
| PATCH | `/admin/{id}/status` | Cập nhật trạng thái đơn hàng |
| PATCH | `/admin/{id}/confirm-payment` | Xác nhận thanh toán |

### 4.5. Quy trình xử lý đơn hàng

**Đặt hàng từ giỏ hàng:**

1. Người dùng gửi yêu cầu đặt hàng.
2. Order Service lấy thông tin giỏ hàng thông qua Cart Service.
3. Hệ thống kiểm tra giỏ hàng và thông tin sản phẩm.
4. Tạo đơn hàng cùng các chi tiết sản phẩm.
5. Tính tổng tiền đơn hàng.
6. Nếu chọn PayOS, Order Service gọi Payment Service để tạo liên kết thanh toán.
7. Xóa giỏ hàng sau khi tạo đơn.
8. Gửi thông báo đơn hàng và phát sự kiện phục vụ cập nhật theo thời gian thực.

**Đặt mua ngay:**

1. Người dùng gửi thông tin sản phẩm, số lượng, kích thước và thông tin nhận hàng.
2. Order Service gọi Product Service để lấy thông tin sản phẩm.
3. Kiểm tra kích thước và giá bán.
4. Tính tổng tiền.
5. Tạo đơn hàng và chi tiết đơn hàng.
6. Nếu lựa chọn PayOS, hệ thống tạo liên kết thanh toán.
7. Gửi thông báo và phát sự kiện đơn hàng mới.

### 4.6. Giao tiếp giữa các dịch vụ

Order Service sử dụng Spring Cloud OpenFeign để giao tiếp với:

| Dịch vụ | Mục đích |
|---|---|
| Cart Service | Lấy thông tin giỏ hàng |
| Product Service | Lấy thông tin sản phẩm |
| Profile Service | Lấy thông tin hồ sơ người dùng |
| Payment Service | Tạo thanh toán PayOS |
| Identity Service | Hỗ trợ xử lý thông tin định danh |

Ngoài giao tiếp đồng bộ qua HTTP, Order Service còn sử dụng Kafka để gửi sự kiện thông báo đơn hàng đến Notification Service.

### 4.7. Cập nhật trạng thái theo thời gian thực

Order Service sử dụng Socket.IO để gửi thông báo đến frontend.

Một số sự kiện được triển khai:

- `order:created`: Thông báo có đơn hàng mới đến khu vực nhân viên.
- `order:status_changed`: Thông báo trạng thái đơn hàng thay đổi đến người dùng và nhân viên.

Các sự kiện được phát sau khi giao dịch được commit thành công nhằm hạn chế gửi thông báo khi dữ liệu chưa được lưu thành công.

## 5. Payment Service – Thanh toán trực tuyến

### 5.1. Tổng quan

Payment Service chịu trách nhiệm xử lý thanh toán trực tuyến thông qua cổng thanh toán PayOS. Dịch vụ tạo liên kết thanh toán, lưu thông tin giao dịch, xác minh webhook và cập nhật trạng thái thanh toán.

**Thông tin cấu hình:**

| Thuộc tính | Giá trị |
|---|---|
| Service name | `payment-service` |
| Port | `8087` |
| Context path | `/payment` |
| Database | MySQL |
| Database name | `payment_db` |
| Payment Gateway | PayOS |
| Service Discovery | Eureka |
| Authentication | JWT |

### 5.2. Chức năng chính

- Tạo yêu cầu thanh toán PayOS.
- Sinh mã giao dịch cho đơn hàng.
- Tạo liên kết thanh toán.
- Lưu thông tin giao dịch vào MySQL.
- Tiếp nhận và xác minh webhook từ PayOS.
- Cập nhật trạng thái thanh toán.
- Kiểm tra và xử lý giao dịch hết hạn.
- Hủy liên kết thanh toán khi cần thiết.

### 5.3. API

Các API được khai báo trong `PaymentController`.

| Method | Endpoint | Chức năng |
|---|---|---|
| POST | `/paid/create` | Tạo yêu cầu thanh toán |
| POST | `/paid/payos-webhook` | Tiếp nhận webhook từ PayOS |

**Ví dụ:** Yêu cầu tạo thanh toán.

```json
{
  "orderId": "order-id",
  "amount": 150000
}
```

### 5.4. Quy trình thanh toán PayOS

1. Người dùng lựa chọn phương thức thanh toán PayOS khi đặt hàng.
2. Order Service tạo đơn hàng và gửi yêu cầu đến Payment Service.
3. Payment Service kiểm tra thông tin thanh toán.
4. Hệ thống tạo mã đơn thanh toán và thời gian hết hạn.
5. Payment Service sử dụng PayOS SDK để tạo liên kết thanh toán.
6. Thông tin giao dịch và liên kết thanh toán được lưu vào MySQL.
7. Payment Service trả về thông tin thanh toán cho Order Service.
8. Frontend chuyển người dùng đến trang thanh toán PayOS.
9. Sau khi giao dịch được xử lý, PayOS gửi webhook đến Payment Service.
10. Payment Service xác minh chữ ký webhook, kiểm tra số tiền và cập nhật trạng thái giao dịch.
11. Hệ thống phát sự kiện thanh toán thành công để các thành phần liên quan xử lý tiếp.

### 5.5. Xử lý thanh toán hết hạn

Payment Service triển khai `PaymentExpirationScheduler` để kiểm tra các giao dịch đang ở trạng thái chờ thanh toán.

Scheduler được cấu hình chạy định kỳ mỗi 60 giây. Các giao dịch quá thời hạn được kiểm tra lại trạng thái trên PayOS trước khi cập nhật trạng thái nội bộ.

Thời gian hết hạn thanh toán được cấu hình mặc định là 15 phút.

### 5.6. Cấu trúc dữ liệu

Entity `Payment` lưu trữ các thông tin:

- `id`: Mã định danh giao dịch.
- `orderId`: Mã đơn hàng tương ứng.
- `orderCode`: Mã giao dịch gửi đến PayOS.
- `amount`: Số tiền thanh toán.
- `paymentLinkId`: Mã liên kết thanh toán.
- `checkoutUrl`: Đường dẫn thanh toán.
- `status`: Trạng thái thanh toán.
- `transactionReference`: Mã tham chiếu giao dịch.
- `createdAt`: Thời điểm tạo giao dịch.
- `expiredAt`: Thời điểm hết hạn.
- `paidAt`: Thời điểm thanh toán thành công.

## 6. Web App – Giao diện người dùng

### 6.1. Tổng quan

Web App là ứng dụng frontend của hệ thống Shop Meal, được phát triển bằng React và TypeScript. Giao diện cho phép khách hàng tìm kiếm món ăn, quản lý giỏ hàng, đặt hàng, thanh toán và theo dõi đơn hàng.

Ngoài ra, hệ thống cung cấp khu vực quản trị để nhân viên và quản trị viên quản lý hoạt động kinh doanh.

Frontend giao tiếp với các dịch vụ backend thông qua API Gateway tại địa chỉ:

`http://localhost:8888/api/v1`

**Công nghệ sử dụng:**

- React 18 và TypeScript.
- Vite 6.
- Material UI 6.
- React Router DOM.
- Axios.
- Socket.IO Client.

**Cổng chạy frontend:** `5173`.

### 6.2. Chức năng khách hàng

| Trang | Đường dẫn | Chức năng |
|---|---|---|
| Trang chủ | `/` | Hiển thị thực đơn, tìm kiếm, lọc và sắp xếp món ăn |
| Đăng nhập | `/login` | Đăng nhập tài khoản |
| Đăng ký | `/register` | Tạo tài khoản mới |
| Quên mật khẩu | `/forgot-password` | Thực hiện quy trình quên mật khẩu |
| Google Callback | `/authenticate` | Xử lý callback đăng nhập Google |
| Giỏ hàng | `/cart` | Quản lý sản phẩm trong giỏ |
| Thanh toán | `/checkout` | Nhập thông tin nhận hàng và đặt hàng |
| Lịch sử đơn hàng | `/orders` | Xem các đơn hàng đã đặt |
| Chi tiết đơn hàng | `/orders/:id` | Xem thông tin chi tiết đơn hàng |
| Kết quả thanh toán | `/payment/success`, `/payment/cancel` | Hiển thị kết quả thanh toán |
| Hồ sơ cá nhân | `/profile` | Xem và cập nhật thông tin cá nhân |

### 6.3. Chức năng quản trị

| Trang | Đường dẫn | Chức năng |
|---|---|---|
| Quản lý đơn hàng | `/admin/orders` | Xem và cập nhật trạng thái đơn hàng |
| Quản lý sản phẩm | `/admin/products` | Thêm, sửa và xóa món ăn |
| Quản lý danh mục | `/admin/categories` | Quản lý danh mục sản phẩm |
| Quản lý banner | `/admin/banners` | Tải lên và quản lý banner |
| Quản lý bài viết | `/admin/posts` | Quản lý bài viết |
| Quản lý người dùng | `/admin/users` | Xem người dùng và tạo nhân viên |

Các trang quản trị được phân quyền theo vai trò STAFF và ADMIN. Một số chức năng quản trị người dùng yêu cầu quyền ADMIN.

### 6.4. Tổ chức mã nguồn frontend

```text
web-app/
├── public/
├── src/
│   ├── api/
│   │   ├── client.ts
│   │   ├── rateLimit.ts
│   │   ├── services.ts
│   │   └── types.ts
│   ├── auth/
│   │   ├── AuthContext.tsx
│   │   ├── Guards.tsx
│   │   └── jwt.ts
│   ├── components/
│   ├── context/
│   │   ├── CartContext.tsx
│   │   └── NotifyContext.tsx
│   ├── hooks/
│   ├── pages/
│   │   ├── admin/
│   │   └── auth/
│   ├── socket/
│   ├── utils/
│   ├── App.tsx
│   ├── main.tsx
│   └── theme.ts
├── package.json
├── vite.config.ts
└── README.md
```

**Vai trò các thư mục:**

- `api`: Cấu hình Axios, định nghĩa kiểu dữ liệu và các hàm gọi API.
- `auth`: Quản lý trạng thái đăng nhập, JWT và kiểm soát quyền truy cập.
- `components`: Chứa các thành phần giao diện có thể tái sử dụng.
- `context`: Quản lý trạng thái giỏ hàng và thông báo.
- `hooks`: Chứa các custom hook phục vụ ứng dụng.
- `pages`: Chứa các trang chức năng của website.
- `socket`: Cấu hình kết nối Socket.IO.
- `utils`: Chứa các hàm tiện ích.

### 6.5. Xác thực và quản lý trạng thái

Frontend sử dụng `AuthContext` để quản lý trạng thái đăng nhập và thông tin người dùng.

Các chức năng chính:

- Lưu và sử dụng access token.
- Đọc thông tin vai trò từ JWT.
- Kiểm soát quyền truy cập bằng các component Guard.
- Tự động xử lý refresh token khi API trả về lỗi 401 theo cơ chế được triển khai trong Axios client.
- Sử dụng `CartContext` để quản lý dữ liệu giỏ hàng.
- Sử dụng `NotifyContext` để hiển thị thông báo cho người dùng.

### 6.6. Giao tiếp thời gian thực

Frontend sử dụng thư viện Socket.IO Client để kết nối với Order Service.

Thông qua kết nối này, giao diện có thể nhận thông báo khi có đơn hàng mới hoặc khi trạng thái đơn hàng thay đổi, giúp người dùng và nhân viên cập nhật thông tin mà không cần tải lại trang.

## 7. Cấu hình môi trường

Các dịch vụ sử dụng những biến môi trường được khai báo trong file `.env.example` tại thư mục gốc dự án.

Các biến quan trọng đối với Member 4:

```env
# MySQL
MYSQL_USERNAME=root
MYSQL_PASSWORD=<password>

# Cart Service
CART_URL=jdbc:mysql://localhost:3306/cart_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true

# Order Service
ORDER_URL=jdbc:mysql://localhost:3306/order_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true

# Payment Service
PAYMENT_URL=jdbc:mysql://localhost:3306/payment_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true

# Eureka
EUREKA=http://localhost:8761/eureka/

# PayOS
PAYOS_CLIENT_ID=<payos-client-id>
PAYOS_API_KEY=<payos-api-key>
PAYOS_CHECKSUM_KEY=<checksum-key>

# Frontend
VITE_API_BASE_URL=http://localhost:8888/api/v1
VITE_GOOGLE_CLIENT_ID=
VITE_GOOGLE_REDIRECT_URI=http://localhost:5173/authenticate
```

Không đưa các thông tin bí mật như mật khẩu MySQL, API Key và Checksum Key lên GitHub.

## 8. Hướng dẫn chạy chương trình

### 8.1. Điều kiện cần thiết

- JDK 25.
- Maven.
- Node.js và npm.
- MySQL.
- Eureka Discovery Service.
- API Gateway.
- Các dịch vụ backend có liên quan.
- Tài khoản PayOS nếu muốn kiểm thử thanh toán trực tuyến.

### 8.2. Chạy Cart Service

```bash
cd member-4/cart-service
./mvnw spring-boot:run
```

### 8.3. Chạy Order Service

```bash
cd member-4/order-service
./mvnw spring-boot:run
```

### 8.4. Chạy Payment Service

```bash
cd member-4/payment-service
./mvnw spring-boot:run
```

Trên Windows có thể sử dụng `mvnw.cmd` thay cho `./mvnw`.

### 8.5. Chạy Web App

```bash
cd web-app
npm install
```

Tạo file `.env` từ `.env.example`, sau đó cấu hình địa chỉ API Gateway.

Khởi chạy frontend:

```bash
npm run dev
```

Truy cập ứng dụng tại:

`http://localhost:5173`

### 8.6. Build frontend

```bash
npm run build
```

Lệnh trên thực hiện kiểm tra TypeScript và đóng gói ứng dụng bằng Vite.

## 9. Kết quả thực hiện

Member 4 đã triển khai các thành phần phục vụ quy trình mua hàng của hệ thống Shop Meal:

- Xây dựng Cart Service để quản lý giỏ hàng theo từng người dùng.
- Xây dựng Order Service để xử lý đặt hàng, mua ngay, tra cứu và cập nhật trạng thái đơn hàng.
- Tích hợp Payment Service với PayOS để hỗ trợ thanh toán trực tuyến.
- Xây dựng cơ chế tiếp nhận webhook và xử lý giao dịch hết hạn.
- Tích hợp Kafka để gửi sự kiện thông báo đơn hàng.
- Tích hợp Socket.IO để cập nhật trạng thái đơn hàng theo thời gian thực.
- Xây dựng Web App với giao diện dành cho khách hàng và khu vực quản trị.
- Kết nối frontend với hệ thống microservice thông qua API Gateway.

## 10. Một số điểm cần lưu ý khi tích hợp

Khi đối chiếu frontend và backend trong mã nguồn, có một số điểm cần kiểm tra hoặc hoàn thiện để các chức năng hoạt động đồng bộ:

1. Order Service gọi `DELETE /cart/my-cart` để xóa giỏ hàng sau khi đặt hàng, trong khi Cart Service hiện khai báo endpoint `DELETE /clear-my-cart`. Hai đường dẫn này chưa thống nhất.
2. Quy trình refresh token trong frontend và Identity Service cần được đồng bộ về cách xác định người dùng.
3. Các API quên mật khẩu cần được mở quyền truy cập phù hợp tại API Gateway và Identity Service.
4. Cần kiểm tra cấu hình route của Payment Service tại API Gateway để bảo đảm request được chuyển đúng dịch vụ.
5. Cần kiểm tra quyền STAFF và ADMIN ở backend, không chỉ dựa vào việc ẩn hoặc bảo vệ trang quản trị trên frontend.

## 11. Kết luận

Member 4 đảm nhiệm các chức năng quan trọng trong quy trình mua hàng của Shop Meal, từ quản lý giỏ hàng, tạo đơn hàng, thanh toán trực tuyến đến hiển thị và theo dõi trạng thái đơn hàng trên giao diện người dùng.

Việc kết hợp Spring Boot, MySQL, Kafka, Socket.IO, PayOS và React giúp xây dựng quy trình đặt món ăn trực tuyến có khả năng giao tiếp giữa nhiều dịch vụ, hỗ trợ xử lý nghiệp vụ và cung cấp trải nghiệm tương tác cho khách hàng cũng như nhân viên quản trị.