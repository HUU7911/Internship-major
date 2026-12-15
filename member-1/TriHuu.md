# Tran Tri Huu 1 – NỀN TẢNG ĐỊNH TUYẾN, XÁC THỰC VÀ QUẢN LÝ HỒ SƠ

## 1. Giới thiệu

Member 1 phụ trách xây dựng các dịch vụ nền tảng phục vụ hoạt động của hệ thống Shop Meal theo kiến trúc Microservices. Phạm vi triển khai gồm bốn dịch vụ:

- **API Gateway:** Cổng giao tiếp giữa Client và các Microservices, thực hiện định tuyến request, kiểm tra xác thực và giới hạn tần suất truy cập.
- **Discovery Service:** Cung cấp cơ chế đăng ký và khám phá dịch vụ thông qua Eureka Server.
- **Identity Service:** Quản lý danh tính người dùng, xác thực tài khoản, phát hành và kiểm tra JWT, quản lý vai trò và quyền.
- **Profile Service:** Quản lý thông tin hồ sơ cá nhân, thông tin liên hệ và ảnh đại diện của người dùng.

Các dịch vụ được phát triển bằng Java và Spring Boot, sử dụng Spring Cloud để hỗ trợ giao tiếp và khám phá dịch vụ.

## 2. Kiến trúc và luồng hoạt động

```text
                  +----------------------+
                  |        Client        |
                  |   React / Browser    |
                  +----------+-----------+
                             |
                             | HTTP Request
                             v
                  +----------------------+
                  |      API Gateway     |
                  |       :8888          |
                  | Routing / JWT / Rate |
                  +----------+-----------+
                             |
              +--------------+----------------+
              |                               |
              v                               v
    +----------------------+       +----------------------+
    |   Identity Service   |       |   Profile Service    |
    |       :8080          |       |       :8081          |
    | Authentication       |       | User Profile         |
    | JWT / Role / Permission|      | Avatar / User Info   |
    +----------+-----------+       +----------+-----------+
               |                              |
               v                              v
        +-------------+                +-------------+
        |   MySQL     |                |   MySQL     |
        +-------------+                +-------------+

                  +----------------------+
                  |   Discovery Service  |
                  |       Eureka         |
                  |       :8761          |
                  +----------------------+
```

### 2.1. Luồng request

1. Client gửi HTTP request đến API Gateway thông qua địa chỉ `http://localhost:8888`.
2. API Gateway xác định dịch vụ đích dựa trên đường dẫn request.
3. Với các API cần xác thực, Gateway thực hiện kiểm tra thông tin JWT theo cơ chế được cấu hình.
4. Gateway tra cứu dịch vụ đích thông qua Eureka và chuyển tiếp request.
5. Microservice tiếp nhận request, thực hiện nghiệp vụ và truy cập cơ sở dữ liệu khi cần.
6. Kết quả được trả về Client thông qua API Gateway.

### 2.2. Luồng đăng nhập

1. Người dùng gửi email và mật khẩu đến API đăng nhập.
2. Identity Service kiểm tra thông tin tài khoản.
3. Nếu thông tin hợp lệ, dịch vụ phát hành JWT theo cấu hình thời hạn token.
4. Client nhận token và gửi token trong header `Authorization` khi gọi các API cần xác thực.
5. Các thành phần bảo mật kiểm tra token và quyền truy cập trước khi cho phép thực hiện nghiệp vụ.

Ví dụ:

```http
Authorization: Bearer <access_token>
```

## 3. Công nghệ sử dụng

| Công nghệ | Vai trò |
|---|---|
| Java 25 | Ngôn ngữ lập trình backend |
| Spring Boot 4.1.1 | Xây dựng các ứng dụng Microservices |
| Spring Cloud Gateway | Định tuyến request và xây dựng API Gateway |
| Spring Cloud Netflix Eureka | Đăng ký và khám phá dịch vụ |
| Spring Security | Xây dựng cơ chế bảo mật và xác thực |
| JWT / OAuth2 | Xác thực và trao đổi thông tin định danh |
| Spring Data JPA / Hibernate | Làm việc với cơ sở dữ liệu quan hệ |
| MySQL | Lưu trữ tài khoản và thông tin hồ sơ |
| Redis | Hỗ trợ giới hạn request và lưu trữ dữ liệu phục vụ xác thực |
| Apache Kafka | Hỗ trợ cơ chế gửi và nhận sự kiện |
| OpenFeign | Giao tiếp HTTP giữa các dịch vụ |
| MapStruct | Chuyển đổi giữa Entity và DTO |
| Maven | Quản lý dependency và build dự án |
| Docker | Đóng gói và triển khai dịch vụ |

## 4. Cấu trúc thư mục

```text
member-1/
├── README.md
├── TX1.md
├── api-gateway/
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/meal/gateway/
│           │   ├── configuration/
│           │   ├── repository/
│           │   ├── service/
│           │   └── ApiGatewayApplication.java
│           └── resources/application.yaml
├── discovery-service/
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/meal/discovery/
│           │   └── DiscoveryServiceApplication.java
│           └── resources/application.yaml
├── identity-service/
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/meal/identity/
│           │   ├── configuration/
│           │   ├── controller/
│           │   ├── convert/
│           │   ├── dto/
│           │   ├── entity/
│           │   ├── exception/
│           │   ├── mapper/
│           │   ├── repository/
│           │   ├── service/
│           │   └── IdentityServiceApplication.java
│           └── resources/application.yaml
├── profile-service/
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/meal/profile/
│           │   ├── configuration/
│           │   ├── controller/
│           │   ├── dto/
│           │   ├── entity/
│           │   ├── exception/
│           │   ├── mapper/
│           │   ├── repository/
│           │   ├── service/
│           │   └── ProfileServiceApplication.java
│           └── resources/application.yaml
└── doc/
    ├── CAU2.5-TX2.md
    ├── README-2.5.md
    ├── REAME.md
    ├── TX2-TriHuu.md
    └── test.postman_colection.json
```

## 5. Chức năng từng dịch vụ

### 5.1. API Gateway

- Tiếp nhận request từ Client thông qua cổng `8888`.
- Định tuyến request đến Microservice tương ứng.
- Sử dụng Eureka để tìm kiếm địa chỉ dịch vụ.
- Áp dụng bộ lọc xác thực JWT.
- Sử dụng Redis hỗ trợ giới hạn số lượng request.
- Cấu hình giới hạn truy cập theo IP đối với các API đăng nhập và API nhạy cảm.
- Chuyển tiếp request đến các dịch vụ như Identity, Profile, Product, Search, Cart, Order, Payment, File, Post và Notification.

Một số đường dẫn định tuyến:

| Đường dẫn từ Client | Dịch vụ đích |
|---|---|
| `/api/v1/identity/**` | Identity Service |
| `/api/v1/profile/**` | Profile Service |
| `/api/v1/product/**` | Product Service |
| `/api/v1/search/**` | Search Service |
| `/api/v1/cart/**` | Cart Service |
| `/api/v1/order/**` | Order Service |
| `/api/v1/payment/**` | Payment Service |
| `/api/v1/file/**` | File Service |
| `/api/v1/post/**` | Post Service |
| `/api/v1/notification/**` | Notification Service |

Gateway sử dụng `StripPrefix=2` cho các route trên để loại bỏ phần `/api/v1` trước khi chuyển tiếp request đến dịch vụ đích.

### 5.2. Discovery Service

- Đóng vai trò Eureka Server.
- Tiếp nhận đăng ký từ các Microservices.
- Lưu trữ thông tin định danh và trạng thái đăng ký của dịch vụ.
- Hỗ trợ các dịch vụ tra cứu lẫn nhau thông qua tên dịch vụ.
- Giúp Gateway định tuyến theo tên dịch vụ thay vì phải cấu hình cố định địa chỉ IP của từng service.

Địa chỉ Eureka Dashboard:

```text
http://localhost:8761
```

Discovery Service được cấu hình không tự đăng ký với Eureka và không lấy registry từ một Eureka Server khác.

### 5.3. Identity Service

Identity Service chịu trách nhiệm quản lý danh tính và bảo mật tài khoản người dùng.

Các chức năng chính:

- Đăng nhập bằng tài khoản.
- Phát hành access token JWT.
- Kiểm tra tính hợp lệ của token thông qua API introspect.
- Đăng xuất và vô hiệu hóa token.
- Làm mới token.
- Hỗ trợ đăng nhập thông qua OAuth2 Identity Provider.
- Quên mật khẩu, xác minh OTP và đặt lại mật khẩu.
- Tạo, xem, cập nhật và xóa tài khoản.
- Quản lý vai trò (Role).
- Quản lý quyền (Permission).
- Cung cấp API nội bộ phục vụ giao tiếp giữa các dịch vụ.
- Kết nối Profile Service để tạo hoặc xóa hồ sơ tương ứng với tài khoản.

Các nhóm API được triển khai:

| Nhóm API | Đường dẫn trong Identity Service | Chức năng |
|---|---|---|
| Authentication | `/auth/login` | Đăng nhập |
| Authentication | `/auth/introspect` | Kiểm tra token |
| Authentication | `/auth/logout` | Đăng xuất |
| Authentication | `/auth/refresh` | Làm mới token |
| Authentication | `/auth/outbound/identity` | Xác thực qua Identity Provider |
| Authentication | `/auth/forgot-password` | Yêu cầu quên mật khẩu |
| Authentication | `/auth/verify-otp` | Xác minh OTP |
| Authentication | `/auth/reset-password` | Đặt lại mật khẩu |
| User | `/users` | Lấy danh sách người dùng |
| User | `/users/{id}` | Lấy thông tin người dùng |
| User | `/users/create` | Tạo người dùng |
| User | `/users/update/{userId}` | Cập nhật người dùng |
| User | `/users/myInfor` | Lấy thông tin tài khoản hiện tại |
| User | `/users/delete/{id}` | Xóa người dùng |
| Role | `/roles` | Lấy danh sách vai trò |
| Role | `/roles/create` | Tạo vai trò |
| Role | `/roles/update/{name}` | Cập nhật vai trò |
| Role | `/roles/delete/{name}` | Xóa vai trò |
| Permission | `/permissions` | Lấy danh sách quyền |
| Permission | `/permissions/create` | Tạo quyền |
| Permission | `/permissions/delete/{Id}` | Xóa quyền |

Các đường dẫn trong bảng là đường dẫn controller bên trong Identity Service. Khi truy cập qua Gateway, sử dụng tiền tố:

```text
/api/v1/identity
```

Ví dụ API đăng nhập qua Gateway:

```http
POST http://localhost:8888/api/v1/identity/auth/login
Content-Type: application/json
```

### 5.4. Profile Service

Profile Service quản lý các thông tin hồ sơ gắn với tài khoản người dùng.

Các chức năng chính:

- Tạo hồ sơ người dùng.
- Lấy danh sách hồ sơ.
- Lấy hồ sơ theo mã người dùng.
- Lấy hồ sơ của người dùng hiện tại.
- Cập nhật thông tin hồ sơ.
- Xóa hồ sơ.
- Cập nhật ảnh đại diện.
- Giao tiếp với File Service để tải ảnh đại diện lên hệ thống lưu trữ.

Các API được triển khai:

| Phương thức | Đường dẫn trong Profile Service | Chức năng |
|---|---|---|
| POST | `/create` | Tạo hồ sơ |
| GET | `/` | Lấy danh sách hồ sơ |
| GET | `/users/{id}` | Lấy hồ sơ theo mã người dùng |
| GET | `/my-profile` | Lấy hồ sơ hiện tại |
| PUT | `/update` | Cập nhật hồ sơ |
| DELETE | `/delete/{userId}` | Xóa hồ sơ |
| POST | `/update/avatar` | Cập nhật ảnh đại diện |

Khi truy cập qua Gateway, sử dụng tiền tố:

```text
/api/v1/profile
```

Ví dụ:

```http
GET http://localhost:8888/api/v1/profile/my-profile
```

## 6. Cấu hình và biến môi trường

Các dịch vụ sử dụng biến môi trường để cấu hình kết nối cơ sở dữ liệu, Eureka, JWT và OAuth2.

Các biến được sử dụng trong cấu hình của Member 1:

| Biến môi trường | Mục đích |
|---|---|
| `IDENTITY_URL` | JDBC URL của cơ sở dữ liệu Identity |
| `PROFILE_URL` | JDBC URL của cơ sở dữ liệu Profile |
| `MYSQL_USERNAME` | Tài khoản kết nối MySQL |
| `MYSQL_PASSWORD` | Mật khẩu kết nối MySQL |
| `SIGNER_KEY` | Khóa ký JWT |
| `VALID_DURATION` | Thời hạn access token |
| `REFRESHABLE_DURATION` | Thời hạn có thể làm mới token |
| `EUREKA` | Địa chỉ Eureka Server |
| `CLIENT_ID` | Client ID của OAuth2 Identity Provider |
| `CLIENT_SECRET` | Client Secret của OAuth2 Identity Provider |
| `REDIRECT_URL` | URL callback sau khi xác thực OAuth2 |

Không đưa giá trị bí mật thực tế như mật khẩu, khóa ký JWT hoặc Client Secret lên Git. Cần cấu hình các biến tương ứng trong môi trường chạy ứng dụng.

### 6.1. Cổng mặc định

| Dịch vụ | Cổng | Context Path |
|---|---:|---|
| API Gateway | 8888 | - |
| Discovery Service | 8761 | - |
| Identity Service | 8080 | `/identity` |
| Profile Service | 8081 | `/profile` |

### 6.2. Các thành phần phụ thuộc

- MySQL: lưu dữ liệu Identity và Profile.
- Redis: được sử dụng bởi API Gateway và Identity Service.
- Kafka: được cấu hình trong Identity Service.
- Eureka: phục vụ đăng ký và khám phá dịch vụ.
- File Service: được Profile Service gọi khi cập nhật ảnh đại diện.

## 7. Hướng dẫn chạy các dịch vụ

### 7.1. Chuẩn bị môi trường

Cài đặt:

- JDK 25.
- Maven hoặc Maven Wrapper đi kèm từng module.
- MySQL.
- Redis.
- Kafka nếu sử dụng các chức năng cần Kafka.
- Các Microservices cần thiết cho quá trình tích hợp.

Tạo cơ sở dữ liệu MySQL tương ứng với hai giá trị `IDENTITY_URL` và `PROFILE_URL`, sau đó cấu hình tài khoản kết nối và các biến môi trường cần thiết.

### 7.2. Khởi chạy Discovery Service

Mở terminal tại thư mục `member-1/discovery-service`:

```bash
./mvnw spring-boot:run
```

Trên Windows:

```cmd
mvnw.cmd spring-boot:run
```

Sau khi khởi động, truy cập:

```text
http://localhost:8761
```

### 7.3. Khởi chạy Identity Service

Mở terminal tại thư mục `member-1/identity-service`:

```bash
./mvnw spring-boot:run
```

Đảm bảo các biến môi trường về MySQL, JWT, Eureka và OAuth2 đã được cấu hình.

### 7.4. Khởi chạy Profile Service

Mở terminal tại thư mục `member-1/profile-service`:

```bash
./mvnw spring-boot:run
```

Đảm bảo MySQL và Eureka đang hoạt động. Khi kiểm thử cập nhật ảnh đại diện, File Service cũng cần sẵn sàng.

### 7.5. Khởi chạy API Gateway

Mở terminal tại thư mục `member-1/api-gateway`:

```bash
./mvnw spring-boot:run
```

Đảm bảo Redis và Discovery Service đã hoạt động. Gateway mặc định tiếp nhận request tại:

```text
http://localhost:8888
```

## 8. Kiểm thử API

Dự án có các Postman Collection phục vụ kiểm thử:

- `IdentityService.postmant_colection.json` ở thư mục gốc dự án.
- `member-1/doc/test.postman_colection.json`.

Có thể import các collection vào Postman để kiểm thử các chức năng xác thực, quản lý người dùng và những API được mô tả trong tài liệu.

Ví dụ kiểm thử đăng nhập:

```http
POST http://localhost:8888/api/v1/identity/auth/login
Content-Type: application/json
```

Sau khi đăng nhập thành công, sử dụng access token nhận được để gọi các API yêu cầu xác thực:

```http
Authorization: Bearer <access_token>
```

## 9. Tài liệu liên quan

| Tệp | Nội dung |
|---|---|
| `TX1.md` | Tài liệu về Authentication, Authorization và JWT |
| `doc/TX2-TriHuu.md` | Tài liệu về Container Status, Application Health, Health Check, Log và Volume |
| `doc/CAU2.5-TX2.md` | Tài liệu nội dung câu hỏi 2.5 |
| `doc/README-2.5.md` | Tài liệu liên quan đến nội dung 2.5 |
| `doc/test.postman_colection.json` | Postman Collection kiểm thử API |

## 10. Kết luận

Member 1 đã xây dựng bốn dịch vụ nền tảng gồm API Gateway, Discovery Service, Identity Service và Profile Service. Các dịch vụ đảm nhiệm những chức năng quan trọng của hệ thống Shop Meal như tiếp nhận và định tuyến request, khám phá dịch vụ, xác thực và phân quyền người dùng, quản lý tài khoản và hồ sơ cá nhân.

Việc tách các chức năng này thành các Microservices độc lập giúp phân chia trách nhiệm rõ ràng, hỗ trợ các dịch vụ khác sử dụng chức năng xác thực và quản lý người dùng thông qua API Gateway, đồng thời tạo nền tảng cho việc mở rộng và triển khai toàn bộ hệ thống.