
# Q2.2 - Consumer gọi Provider trong hệ thống Microservices

## 1. Mục tiêu

Thực hiện tích hợp giao tiếp giữa hai Microservice trong hệ thống Shop Meal:

- Provider: `product-service` (Member 3).
- Consumer: `order-service` (Member 4).
- Cơ chế giao tiếp: Spring Cloud OpenFeign.
- Service Discovery: Eureka Server.
- API Gateway: Spring Cloud Gateway.

Order Service gọi Product Service để lấy thông tin sản phẩm trước khi tạo đơn hàng.

Consumer không truy cập trực tiếp database của Provider.

## 2. Kiến trúc giao tiếp

```text
Postman
   |
   | HTTP Request
   v
API Gateway (:8888)
   |
   | /api/v1/order/**
   v
Order Service (:8086)
   |
   | ProductClient (OpenFeign)
   | Service Discovery (Eureka)
   v
Product Service (:8083)
   |
   | GET /product/food/snapshot/{id}
   v
MySQL - Product Database
```

### Luồng xử lý

1. Client gửi request tạo đơn hàng đến API Gateway.
2. Gateway chuyển request đến Order Service.
3. Order Service nhận thông tin sản phẩm từ request.
4. Order Service sử dụng ProductClient để gọi Product Service.
5. Eureka hỗ trợ tìm kiếm instance của Product Service.
6. Product Service truy vấn dữ liệu sản phẩm và trả về FoodSnapshotResponse.
7. Order Service sử dụng dữ liệu nhận được để tính giá và tạo đơn hàng.
8. Nếu Provider xảy ra lỗi, Consumer xử lý exception và trả về response phù hợp.

## 3. Các thành phần triển khai

### 3.1. Provider - Product Service

File:

`member-3/product-service/src/main/java/com/meal/product/controller/FoodController.java`

API cung cấp dữ liệu snapshot:

```http
GET /product/food/snapshot/{id}
```

DTO trả về:

```java
@Builder
public record FoodSnapshotResponse(
        String id,
        String name,
        String image,
        List<String> size,
        List<BigDecimal> price
) {}
```

API này chỉ trả về các thông tin cần thiết cho Consumer:

- ID sản phẩm.
- Tên sản phẩm.
- Hình ảnh.
- Danh sách kích thước.
- Danh sách giá tương ứng.

### 3.2. Consumer - Order Service

File:

`member-4/order-service/src/main/java/com/meal/order/repository/httpclient/ProductClient.java`

Sử dụng OpenFeign:

```java
@FeignClient(
    name = "product-service",
    configuration = {AuthenticationRequestInterceptor.class}
)
public interface ProductClient {

    @GetMapping("/product/food/snapshot/{id}")
    ApiResponse<FoodSnapshotResponse> getProduct(@PathVariable String id);
}
```

Service Discovery sử dụng tên service:

`product-service`

Không cấu hình URL cố định của Product Service trong FeignClient.

### 3.3. Cấu hình timeout

Trong `member-4/order-service/src/main/resources/application.yaml`:

```yaml
spring:
  cloud:
    openfeign:
      client:
        config:
          product-service:
            connectTimeout: 3000
            readTimeout: 5000
            loggerLevel: basic
```

- Connect timeout: 3 giây.
- Read timeout: 5 giây.
- Logger level: basic.

## 4. Chuẩn bị môi trường kiểm thử

Đảm bảo các thành phần sau đang hoạt động:

| Thành phần | Port |
|---|---:|
| API Gateway | 8888 |
| Eureka Server | 8761 |
| Product Service | 8083 |
| Order Service | 8086 |

Khởi động theo thứ tự:

1. Eureka Server.
2. Product Service.
3. Order Service.
4. API Gateway.

Kiểm tra Eureka Dashboard:

```text
http://localhost:8761
```

Đảm bảo các service đã đăng ký thành công:

- PRODUCT-SERVICE
- ORDER-SERVICE
- API-GATEWAY

**Lưu ý:** Tất cả request kiểm thử bên ngoài phải đi qua API Gateway, không gọi trực tiếp port 8083 hoặc 8086.

## 5. Import Postman Collection

Import file:

`Shop-Meal-Q2.2-Consumer-Provider.postman_collection.json`

Trong Postman:

1. Chọn Import.
2. Chọn file Collection JSON.
3. Mở Collection vừa import.
4. Chọn Variables.
5. Cấu hình các biến.

| Variable | Giá trị |
|---|---|
| baseUrl | http://localhost:8888 |
| token | JWT của tài khoản đăng nhập |
| productId | ID sản phẩm thực tế |
| productSize | Kích thước sản phẩm |
| quantity | 2 |
| receiverName | Nguyen Van A |
| phone | 0912345678 |
| address | Ha Noi, Viet Nam |
| paymentMethod | COD |

Không chia sẻ JWT hoặc mật khẩu trong video công khai.

## 6. Các trường hợp kiểm thử

### Test 1 - Lấy thông tin sản phẩm thành công

```http
GET {{baseUrl}}/api/v1/product/food/snapshot/{{productId}}
```

Kết quả mong đợi:

- HTTP 200.
- Response chứa id, name, image, size, price.

### Test 2 - Tạo đơn hàng thành công

```http
POST {{baseUrl}}/api/v1/order/buyNow/create
```

Body:

```json
{
  "order": {
    "receiverName": "{{receiverName}}",
    "phone": "{{phone}}",
    "address": "{{address}}",
    "note": "Test Consumer Provider",
    "paymentMethod": "{{paymentMethod}}"
  },
  "productId": "{{productId}}",
  "quantity": 2,
  "size": "{{productSize}}"
}
```

Kết quả mong đợi:

- HTTP 200 hoặc 201 tùy cấu hình.
- Đơn hàng được tạo.
- Trạng thái đơn hàng là PENDING.
- Trạng thái thanh toán là UNPAID.
- Đơn giá lấy từ Product Service.
- Tổng tiền bằng đơn giá nhân số lượng.

### Test 3 - Provider không tìm thấy sản phẩm

Gửi request Product Snapshot với một productId không tồn tại.

Kết quả mong đợi:

- HTTP 404.
- Response thông báo sản phẩm không tồn tại.

### Test 4 - Consumer xử lý Provider trả về 404

Gửi request Buy Now với productId không tồn tại.

Kết quả mong đợi:

- Order Service nhận lỗi 404 từ Product Service.
- FeignException.NotFound được xử lý.
- Consumer trả về lỗi PRODUCT_NOT_FOUND.
- Không tạo đơn hàng.

### Test 5 - Kiểm tra validation số lượng

Gửi request Buy Now với:

```json
{
  "order": {
    "receiverName": "Nguyen Van A",
    "phone": "0912345678",
    "address": "Ha Noi, Viet Nam",
    "paymentMethod": "COD"
  },
  "productId": "{{productId}}",
  "quantity": 0,
  "size": "{{productSize}}"
}
```

Kết quả mong đợi:

- HTTP 400.
- Validation từ chối quantity nhỏ hơn 1.
- Không gọi Product Service nếu validation được thực hiện tại Controller.

### Test 6 - Không gửi JWT

Xóa Bearer Token và gửi request đến API yêu cầu xác thực.

Kết quả mong đợi:

- HTTP 401 Unauthorized.

### Test 7 - Product Service không khả dụng

1. Dừng Product Service.
2. Giữ Eureka, Order Service và Gateway hoạt động.
3. Gửi request Buy Now.
4. Quan sát response lỗi.

Kết quả mong đợi:

- Consumer không thể gọi Provider.
- Feign phát sinh lỗi kết nối.
- Consumer xử lý RetryableException.
- Trả về PRODUCT_SERVICE_ERROR.
- HTTP 502 Bad Gateway.

Sau khi kiểm thử, khởi động lại Product Service.

## 7. Kiểm tra dữ liệu đơn hàng

Sau khi tạo đơn thành công, kiểm tra response đơn hàng.

Ví dụ:

- Unit Price: 40000.
- Quantity: 2.
- Total Amount: 80000.

Công thức:

```text
totalAmount = unitPrice * quantity
```

Điểm cần chứng minh:

Consumer không nhận giá từ Client mà lấy giá từ Provider thông qua ProductClient.

## 8. Kịch bản quay video

Thời lượng đề xuất: 5-8 phút.

### Phần 1 - Giới thiệu (30-45 giây)

Giới thiệu:

- Product Service là Provider.
- Order Service là Consumer.
- OpenFeign là cơ chế giao tiếp.
- Eureka thực hiện Service Discovery.
- API Gateway là điểm tiếp nhận request từ Client.

### Phần 2 - Trình bày code (1-2 phút)

Mở các file:

1. ProductController hoặc FoodController.
2. FoodSnapshotResponse.
3. ProductClient.
4. AuthenticationRequestInterceptor.
5. OrderService.buyNow().
6. Cấu hình OpenFeign timeout.

Giải thích Order Service gọi Product Service thông qua ProductClient, không truy cập trực tiếp database của Product Service.

### Phần 3 - Kiểm thử thành công (1-2 phút)

1. Mở Eureka Dashboard.
2. Thực hiện Product Snapshot.
3. Thực hiện Buy Now.
4. Hiển thị response tạo đơn.
5. Đối chiếu unitPrice và totalAmount.

### Phần 4 - Kiểm thử lỗi (2-3 phút)

1. Gửi productId không tồn tại.
2. Quan sát lỗi 404.
3. Dừng Product Service.
4. Gửi lại request Buy Now.
5. Quan sát lỗi 502.
6. Khởi động lại Product Service.

### Phần 5 - Kết luận (30 giây)

Khẳng định:

- Hai Microservice giao tiếp thông qua OpenFeign.
- Eureka hỗ trợ Service Discovery.
- Consumer sử dụng dữ liệu Provider trả về.
- Không truy cập trực tiếp database của Provider.
- Consumer có xử lý lỗi khi Provider không khả dụng.

## 9. Kết luận

Hệ thống đã triển khai mô hình giao tiếp đồng bộ giữa hai Microservice bằng Spring Cloud OpenFeign kết hợp Eureka Service Discovery.

Order Service sử dụng dữ liệu snapshot do Product Service cung cấp để tạo đơn hàng, đồng thời xử lý các trường hợp Provider trả về lỗi hoặc không khả dụng.
