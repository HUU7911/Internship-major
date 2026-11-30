# README – HƯỚNG DẪN THỰC HIỆN CÂU 2.5
## Tích hợp API giữa Product Service (Provider) và Order Service (Consumer)

## 1. Mục tiêu

Thực hiện tích hợp giao tiếp giữa hai microservice trong hệ thống Shop Meal:

- **Product Service (Provider):** Cung cấp API lấy thông tin sản phẩm.
- **Order Service (Consumer):** Gọi API của Product Service để lấy thông tin sản phẩm và tạo đơn hàng.
- **Eureka Discovery:** Đăng ký và khám phá service.
- **OpenFeign:** Hỗ trợ giao tiếp HTTP giữa các microservice.
- **JWT:** Chuyển tiếp thông tin xác thực khi Consumer gọi Provider.
- **Exception Handling:** Xử lý lỗi khi sản phẩm không tồn tại hoặc Provider không khả dụng.

## 2. Công nghệ sử dụng

| Công nghệ | Vai trò |
|---|---|
| Java 25 | Ngôn ngữ lập trình |
| Spring Boot | Xây dựng microservice |
| Spring Cloud OpenFeign | Gọi API giữa các service |
| Eureka Discovery | Service Discovery |
| Spring Security / JWT | Xác thực và phân quyền |
| MySQL | Lưu trữ dữ liệu |
| Maven | Build và chạy ứng dụng |
| Postman | Kiểm thử API |

## 3. Cấu trúc các service liên quan

```text
Internship-major/
├── member-3/
│   └── product-service/
│       └── src/main/java/
│
├── member-4/
│   └── order-service/
│       └── src/main/java/
│
├── discovery-service/
├── api-gateway/
├── .env
└── pom.xml
```

Các cổng sử dụng trong quá trình kiểm thử:

| Service | Port |
|---|---:|
| Eureka Discovery | 8761 |
| API Gateway | 8888 |
| Product Service | 8083 |
| Order Service | 8086 |

## 4. Chuẩn bị môi trường

### 4.1. Kiểm tra Java và Maven

Mở terminal tại thư mục gốc dự án:

```bash
cd ~/Documents/study/Internship-major
```

Kiểm tra phiên bản:

```bash
java -version
./mvnw -version
```

Đảm bảo Java và Maven có thể hoạt động bình thường.

### 4.2. Kiểm tra cấu hình môi trường

Kiểm tra file `.env`:

```bash
ls -la .env
```

Kiểm tra biến môi trường liên quan đến Product Service:

```bash
grep -nE 'PRODUCT_URL|PRODUCT_USERNAME|PRODUCT_PASSWORD' .env
```

Lưu ý: Spring Boot không tự động đọc file `.env` thông thường. Nếu dự án sử dụng biến môi trường trong cấu hình YAML, cần nạp các biến vào shell trước khi chạy service.

Nếu `.env` có cú pháp tương thích với shell, thực hiện:

```bash
set -a
source .env
set +a
```

Kiểm tra biến đã được nạp:

```bash
printenv PRODUCT_URL
```

Không chia sẻ giá trị mật khẩu hoặc thông tin kết nối cơ sở dữ liệu khi gửi log.

### 4.3. Kiểm tra các cổng

```bash
sudo lsof -i :8761
sudo lsof -i :8888
sudo lsof -i :8083
sudo lsof -i :8086
```

Nếu cổng đã được sử dụng, xác định tiến trình trước khi dừng:

```bash
ps -fp <PID>
```

Không tự ý kết thúc tiến trình khi chưa xác định đó là service nào.

## 5. Triển khai tích hợp Provider – Consumer

### 5.1. Product Service – Provider

Product Service cung cấp API lấy thông tin sản phẩm theo ID.

API:

```http
GET /product/food/snapshot/{id}
```

Endpoint truy cập qua Gateway:

```http
GET http://localhost:8888/api/v1/product/food/snapshot/{id}
```

Thông tin trả về bao gồm:

- ID sản phẩm.
- Tên sản phẩm.
- Hình ảnh.
- Danh sách kích thước.
- Danh sách giá tương ứng.

Ví dụ cấu trúc dữ liệu:

```json
{
  "id": "PRODUCT_ID",
  "name": "Hamburger",
  "image": "image-url",
  "size": ["S", "M", "L"],
  "price": [30000, 40000, 50000]
}
```

Dữ liệu thực tế được trả về trong trường `results` của `ApiResponse`.

### 5.2. Order Service – Consumer

Order Service sử dụng OpenFeign để gọi Product Service.

Feign Client:

```java
@FeignClient(
    name = "product-service",
    configuration = {
        AuthenticationRequestInterceptor.class
    }
)
public interface ProductClient {

    @GetMapping(
        value = "/product/food/snapshot/{id}",
        produces = MediaType.APPLICATION_JSON_VALUE
    )
    ApiResponse<FoodSnapshotResponse> getProduct(
        @PathVariable String id
    );
}
```

Giải thích:

- `name = "product-service"`: Tên service được đăng ký trên Eureka.
- `@GetMapping`: Khai báo endpoint cần gọi.
- `FoodSnapshotResponse`: DTO nhận thông tin sản phẩm.
- `AuthenticationRequestInterceptor`: Chuyển tiếp Authorization header từ request hiện tại sang request Feign.

### 5.3. Luồng xử lý Buy Now

Khi khách hàng thực hiện mua ngay:

1. Client gửi yêu cầu tạo đơn hàng đến Order Service.
2. Order Service kiểm tra thông tin người dùng.
3. Order Service gọi Product Service thông qua Feign Client.
4. Product Service truy vấn thông tin sản phẩm.
5. Product Service trả về snapshot sản phẩm.
6. Order Service kiểm tra dữ liệu nhận được.
7. Order Service xác định kích thước và giá sản phẩm được chọn.
8. Order Service tính tổng tiền và tạo đơn hàng.
9. Order Service lưu thông tin đơn hàng vào cơ sở dữ liệu.
10. Trả kết quả cho Client.

Sơ đồ giao tiếp:

```text
Client
  |
  v
API Gateway
  |
  v
Order Service (Consumer)
  |
  | OpenFeign + Eureka
  v
Product Service (Provider)
  |
  v
MySQL
  |
  v
Product Snapshot
  |
  v
Order Service
  |
  v
Validate + Calculate + Create Order
  |
  v
MySQL
  |
  v
Response
```

## 6. Xử lý lỗi

Trong quá trình tích hợp, cần xử lý các tình huống sau:

| Tình huống | Kết quả mong đợi |
|---|---|
| Sản phẩm tồn tại | Trả về thông tin snapshot |
| Sản phẩm không tồn tại | HTTP 404 |
| Product Service không hoạt động | HTTP 502 |
| Thiếu thông tin bắt buộc | HTTP 400 |
| Chưa xác thực | HTTP 401 |

Các mã lỗi đã sử dụng:

| Mã lỗi | Ý nghĩa | HTTP Status |
|---|---|---|
| 1002 | Product Not Found | 404 |
| 2003 | Order Product Not Found | 404 |
| 2102 | Product Service Unavailable / Error | 502 |
| 9999 | Uncategorized Exception | 500 |

Lưu ý: Consumer cần phân biệt lỗi Provider trả về 404 với lỗi kết nối hoặc timeout. Không nên chuyển mọi lỗi Feign thành cùng một mã lỗi nếu cần giữ đúng ý nghĩa của từng trường hợp.

## 7. Chạy hệ thống trên localhost

Mở các terminal riêng biệt. Thứ tự khởi động đề xuất:

1. Eureka Discovery.
2. Product Service.
3. Order Service.
4. API Gateway.

### 7.1. Khởi động Eureka Discovery

Chạy service theo đúng đường dẫn module thực tế trong dự án:

```bash
./mvnw -f <DISCOVERY_POM_PATH> spring-boot:run
```

Truy cập:

```text
http://localhost:8761
```

Kiểm tra các service đã đăng ký.

### 7.2. Khởi động Product Service

Tại terminal mới, từ thư mục gốc dự án:

```bash
cd ~/Documents/study/Internship-major
```

Nạp biến môi trường nếu chưa nạp:

```bash
set -a
source .env
set +a
```

Chạy:

```bash
./mvnw -f member-3/product-service/pom.xml spring-boot:run
```

Kiểm tra log để đảm bảo Product Service khởi động thành công và kết nối được MySQL.

### 7.3. Khởi động Order Service

Tại terminal mới:

```bash
cd ~/Documents/study/Internship-major
```

Nạp biến môi trường nếu cần:

```bash
set -a
source .env
set +a
```

Chạy:

```bash
./mvnw -f member-4/order-service/pom.xml spring-boot:run
```

Kiểm tra log để đảm bảo Order Service khởi động thành công.

### 7.4. Khởi động API Gateway

Chạy Gateway theo đường dẫn POM thực tế:

```bash
./mvnw -f <GATEWAY_POM_PATH> spring-boot:run
```

Sau khi các service hoạt động, kiểm tra:

```text
Eureka:  http://localhost:8761
Gateway: http://localhost:8888
```

Nếu service không khởi động, cần kiểm tra log và biến môi trường trước khi tiến hành kiểm thử.

## 8. Kiểm thử API bằng Postman

### 8.1. Chuẩn bị biến môi trường

Tạo Postman Environment với các biến:

| Variable | Giá trị |
|---|---|
| baseUrl | http://localhost:8888 |
| token | JWT hợp lệ |
| productId | ID sản phẩm tồn tại |
| invalidProductId | ID sản phẩm không tồn tại |
| productSize | Kích thước sản phẩm hợp lệ |
| quantity | 1 |
| receiverName | Nguyen Van A |
| phone | 0987654321 |
| address | Ha Noi |
| paymentMethod | COD |

Thay `productId` và `productSize` bằng dữ liệu thực tế trong cơ sở dữ liệu.

### 8.2. Test 1 – Lấy thông tin sản phẩm

Method:

```http
GET
```

URL:

```text
{{baseUrl}}/api/v1/product/food/snapshot/{{productId}}
```

Authorization:

```text
Bearer Token: {{token}}
```

Kết quả mong đợi:

- HTTP 200.
- Trả về thông tin snapshot sản phẩm.
- Có ID, tên, hình ảnh, kích thước và giá.

### 8.3. Test 2 – Tạo đơn hàng Buy Now thành công

Method:

```http
POST
```

URL:

```text
{{baseUrl}}/api/v1/order/buyNow/create
```

Headers:

```text
Content-Type: application/json
Authorization: Bearer {{token}}
```

Body – raw – JSON:

```json
{
  "order": {
    "receiverName": "{{receiverName}}",
    "phone": "{{phone}}",
    "address": "{{address}}",
    "note": "Test integration API",
    "paymentMethod": "{{paymentMethod}}"
  },
  "productId": "{{productId}}",
  "quantity": 1,
  "size": "{{productSize}}"
}
```

Kết quả mong đợi:

- HTTP 200 nếu request được xử lý thành công.
- Đơn hàng được tạo và lưu vào cơ sở dữ liệu.
- Thông tin sản phẩm trong đơn hàng được lấy từ Product Service.
- Giá được tính theo dữ liệu snapshot và kích thước được chọn.

Lưu ý: Kết quả cụ thể còn phụ thuộc vào cấu hình nghiệp vụ, xác thực và xử lý thanh toán của dự án.

### 8.4. Test 3 – Sản phẩm không tồn tại

Method:

```http
GET
```

URL:

```text
{{baseUrl}}/api/v1/product/food/snapshot/{{invalidProductId}}
```

Kết quả mong đợi:

```text
HTTP 404
```

Tiếp tục gọi API Buy Now với `invalidProductId`.

Kết quả mong đợi:

- Order Service nhận được lỗi 404 từ Provider.
- Consumer chuyển đổi lỗi thành lỗi sản phẩm không tồn tại.
- Không tạo đơn hàng.

### 8.5. Test 4 – Số lượng không hợp lệ

Gửi request Buy Now với:

```json
{
  "order": {
    "receiverName": "Nguyen Van A",
    "phone": "0987654321",
    "address": "Ha Noi",
    "note": "Test invalid quantity",
    "paymentMethod": "COD"
  },
  "productId": "{{productId}}",
  "quantity": 0,
  "size": "{{productSize}}"
}
```

Kết quả mong đợi:

```text
HTTP 400
```

Order Service cần từ chối request do số lượng phải lớn hơn hoặc bằng 1.

### 8.6. Test 5 – Chưa xác thực

Gửi request đến API Buy Now nhưng bỏ Authorization header.

Kết quả mong đợi:

```text
HTTP 401
```

### 8.7. Test 6 – Product Service không khả dụng

Đây là bài kiểm thử quan trọng để chứng minh Consumer xử lý được tình huống Provider ngừng hoạt động.

Thực hiện:

1. Đảm bảo Eureka, Order Service và Gateway vẫn hoạt động.
2. Dừng Product Service.
3. Chờ một khoảng thời gian để Eureka cập nhật trạng thái service.
4. Gửi lại request Buy Now.
5. Quan sát response và log của Order Service.

Kết quả mong đợi:

```json
{
  "code": 2102,
  "message": "Product service is unavailable"
}
```

HTTP Status:

```text
502 Bad Gateway
```

Sau khi hoàn thành, khởi động lại Product Service và kiểm tra trạng thái đăng ký trên Eureka.

## 9. Kiểm tra log

Có thể theo dõi log của các service để xác định luồng gọi API.

Ví dụ:

```bash
tail -f logs/order-service.log
```

Kiểm tra log Product Service tại vị trí log được cấu hình trong ứng dụng.

Các nội dung cần quan sát:

- Request đi vào Order Service.
- Feign Client thực hiện gọi Product Service.
- Provider trả về dữ liệu snapshot.
- Consumer xử lý dữ liệu và tạo đơn hàng.
- Các exception khi Provider không khả dụng hoặc sản phẩm không tồn tại.

Không đưa JWT, mật khẩu hoặc thông tin nhạy cảm vào log khi quay video.

## 10. Checklist kết quả thực hiện

| STT | Nội dung | Trạng thái |
|---:|---|---|
| 1 | Build Product Service | Đã thực hiện |
| 2 | Build Order Service | Đã thực hiện |
| 3 | Tích hợp OpenFeign | Đã triển khai |
| 4 | Khám phá service qua Eureka | Đã cấu hình |
| 5 | Chuyển tiếp Authorization header | Đã triển khai |
| 6 | Kiểm thử Provider ngừng hoạt động | Đã kiểm chứng HTTP 502, code 2102 |
| 7 | Kiểm thử lấy snapshot thành công | Cần hoàn tất xác nhận |
| 8 | Kiểm thử Buy Now thành công | Cần thực hiện |
| 9 | Kiểm thử sản phẩm không tồn tại | Cần hoàn tất xác nhận |
| 10 | Kiểm thử validation và 401 | Cần hoàn tất xác nhận |

Lưu ý: Trạng thái trong bảng phản ánh tiến độ đã xác nhận tại thời điểm lập README. Cần cập nhật lại sau khi thực hiện các bài test còn lại.

## 11. Những lỗi thường gặp

### 11.1. Lỗi PRODUCT_URL chưa được thay thế

Thông báo:

```text
Driver com.mysql.cj.jdbc.Driver claims to not accept jdbcUrl, ${PRODUCT_URL}
```

Nguyên nhân: Biến môi trường `PRODUCT_URL` chưa được nạp vào tiến trình Spring Boot.

Cách xử lý:

```bash
set -a
source .env
set +a
```

Kiểm tra:

```bash
printenv PRODUCT_URL
```

Sau đó chạy lại Product Service.

### 11.2. Port 8083 đã được sử dụng

Kiểm tra:

```bash
sudo lsof -i :8083
```

Xác định tiến trình:

```bash
ps -fp <PID>
```

Chỉ dừng tiến trình sau khi xác định đúng service cần dừng.

### 11.3. Feign không tìm thấy Provider

Kiểm tra:

- Product Service đã khởi động chưa.
- Product Service đã đăng ký trên Eureka chưa.
- Tên service có đúng là `product-service` không.
- Feign Client đã được bật và cấu hình đúng chưa.
- Endpoint Feign có bao gồm context path `/product` không.

### 11.4. Lỗi 401 Unauthorized

Kiểm tra:

- JWT có hợp lệ không.
- Request có gửi Authorization header không.
- Interceptor có chuyển tiếp Authorization header không.
- Cấu hình Security của Provider có cho phép request đã xác thực không.

### 11.5. Lỗi 502 Bad Gateway

Nếu Provider đã dừng, lỗi 502 có thể là kết quả đúng theo thiết kế.

Nếu Provider đang chạy, kiểm tra log Order Service, Eureka và cấu hình kết nối Feign.

## 12. Kịch bản quay video demo

Để trình bày câu 2.5, có thể quay theo trình tự:

1. Giới thiệu kiến trúc Product Service và Order Service.
2. Mở Feign Client trong Order Service.
3. Giới thiệu endpoint snapshot trong Product Service.
4. Giới thiệu phần gọi Provider trong `OrderService.buyNow()`.
5. Khởi động Eureka, Product Service, Order Service và Gateway.
6. Kiểm tra các service trên Eureka.
7. Gọi API lấy snapshot sản phẩm.
8. Gọi API Buy Now với dữ liệu hợp lệ.
9. Kiểm tra đơn hàng được tạo.
10. Dừng Product Service.
11. Gọi lại API Buy Now và chứng minh hệ thống trả về HTTP 502.
12. Khởi động lại Product Service và kết thúc demo.

## 13. Kết luận

Câu 2.5 tập trung vào việc tích hợp giao tiếp giữa hai microservice theo mô hình Consumer – Provider.

Product Service chịu trách nhiệm cung cấp thông tin sản phẩm thông qua API snapshot. Order Service sử dụng OpenFeign kết hợp Eureka để gọi Provider, nhận dữ liệu sản phẩm và thực hiện nghiệp vụ tạo đơn hàng.

Việc xử lý các tình huống lỗi như sản phẩm không tồn tại, Provider không khả dụng, request không hợp lệ và chưa xác thực giúp tăng độ tin cậy của quá trình tích hợp.

Các bài kiểm thử còn lại cần được thực hiện và cập nhật kết quả trước khi hoàn thiện báo cáo và video demo.