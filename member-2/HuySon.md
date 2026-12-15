# Nguyen Bat Quan — FILE SERVICE, PRODUCT SERVICE & SEARCH SERVICE

## 1. Giới thiệu

Member 3 phụ trách xây dựng ba Microservices trong hệ thống đặt món ăn trực tuyến Shop Meal:

- **File Service:** Quản lý việc tải lên và tải xuống tệp tin, sử dụng MinIO để lưu trữ nội dung tệp và MongoDB để lưu thông tin quản lý tệp.
- **Product Service:** Quản lý món ăn và danh mục món ăn, hỗ trợ tạo, cập nhật, xóa và truy vấn thông tin sản phẩm.
- **Search Service:** Cung cấp chức năng tìm kiếm sản phẩm với Elasticsearch, hỗ trợ tìm kiếm theo từ khóa, danh mục, loại sản phẩm và khoảng giá.

Các dịch vụ được xây dựng bằng Spring Boot, sử dụng Eureka để đăng ký và khám phá dịch vụ. Product Service giao tiếp với Search Service thông qua Kafka để đồng bộ dữ liệu sản phẩm.

## 2. Kiến trúc tổng quan

```text
                         CLIENT
                            |
                            v
                      API GATEWAY
                            |
              +-------------+-------------+
              |             |             |
              v             v             v
         FILE SERVICE  PRODUCT SERVICE  SEARCH SERVICE
              |             |             |
        +-----+-----+   +---+------+   +--+---------+
        |           |   |          |   |            |
        v           v   v          v   v            v
      MinIO     MongoDB MySQL   Kafka  Elasticsearch Redis
                                  |
                                  v
                             Search Service
```

### 2.1. Luồng hoạt động

**File Service:**

1. Client gửi request tải tệp lên thông qua API Gateway.
2. File Service tiếp nhận tệp dưới dạng `MultipartFile`.
3. File Service tạo tên tệp duy nhất và lưu nội dung vào MinIO.
4. Thông tin tệp như tên, dung lượng, loại nội dung, mã MD5 và đường dẫn lưu trữ được ghi vào MongoDB.
5. Service trả về URL để các dịch vụ khác sử dụng.
6. Khi Client yêu cầu tải xuống, File Service tìm thông tin tệp trong MongoDB, lấy nội dung từ MinIO và truyền dữ liệu về Client.

**Product Service:**

1. Client gửi request quản lý món ăn hoặc danh mục thông qua API Gateway.
2. Product Service kiểm tra dữ liệu và xử lý nghiệp vụ.
3. Khi tạo hoặc cập nhật món ăn có hình ảnh, Product Service gọi File Service để tải ảnh lên.
4. Thông tin món ăn và danh mục được lưu vào MySQL.
5. Sau khi tạo, cập nhật hoặc xóa sản phẩm, Product Service phát sự kiện lên Kafka.
6. Search Service tiếp nhận sự kiện và đồng bộ dữ liệu vào Elasticsearch.

**Search Service:**

1. Product Service gửi sự kiện sản phẩm lên Kafka.
2. Search Service lắng nghe topic `product-event`.
3. Khi nhận sự kiện tạo hoặc cập nhật, Search Service lưu dữ liệu vào Elasticsearch.
4. Khi nhận sự kiện xóa, Search Service xóa tài liệu tương ứng khỏi Elasticsearch.
5. Client gửi yêu cầu tìm kiếm theo từ khóa, danh mục, loại sản phẩm hoặc khoảng giá.
6. Search Service xây dựng truy vấn Elasticsearch và trả về kết quả có phân trang.
7. Kết quả tìm kiếm được lưu trong Redis Cache trong 10 phút.

## 3. Công nghệ sử dụng

| Công nghệ | Vai trò |
|---|---|
| Java 25 | Ngôn ngữ lập trình backend |
| Spring Boot 4.1.2 | Xây dựng Microservices |
| Spring WebMVC | Xây dựng REST API |
| Spring Security | Bảo vệ và xác thực API |
| OAuth2 Resource Server / JWT | Xác thực access token |
| Spring Data JPA | Truy cập MySQL |
| MySQL | Lưu thông tin món ăn và danh mục |
| Spring Data MongoDB | Lưu thông tin quản lý tệp |
| MongoDB | Lưu metadata của tệp |
| MinIO | Lưu trữ nội dung tệp |
| Spring Kafka | Gửi và nhận sự kiện sản phẩm |
| Apache Kafka | Truyền sự kiện giữa các dịch vụ |
| Elasticsearch | Lập chỉ mục và tìm kiếm sản phẩm |
| Spring Data Elasticsearch | Truy vấn Elasticsearch |
| Redis | Lưu kết quả tìm kiếm vào Cache |
| Spring Cache | Quản lý cơ chế Cache |
| Spring Cloud OpenFeign | Giao tiếp giữa các Microservices |
| Eureka Client | Đăng ký và khám phá dịch vụ |
| MapStruct | Chuyển đổi dữ liệu giữa các đối tượng |
| Lombok | Giảm mã nguồn lặp |
| Maven | Quản lý dependency và build dự án |
| Docker | Hỗ trợ triển khai môi trường |

## 4. Cấu trúc thư mục

```text
member-3/
├── TX2-BatQuan.md
├── TX2-Cau1.2/
│   ├── Cau1.2.pptx
│   └── Câu 1.2.docx
│
├── file-service/
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/meal/file/
│           │   ├── configuration/
│           │   │   ├── CustomJwtDecode.java
│           │   │   ├── JwtAuthenticationEntrypoint.java
│           │   │   ├── MinIOConfig.java
│           │   │   └── SecurityConfig.java
│           │   ├── controller/
│           │   │   └── FileController.java
│           │   ├── dto/
│           │   ├── entity/
│           │   │   └── FileMgmt.java
│           │   ├── exception/
│           │   ├── mapper/
│           │   ├── repository/
│           │   │   ├── FileMgmtRepository.java
│           │   │   └── FileRepository.java
│           │   ├── service/
│           │   │   └── FileService.java
│           │   └── FileServiceApplication.java
│           └── resources/application.yaml
│
├── product-service/
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/meal/product/
│           │   ├── configuration/
│           │   ├── controller/
│           │   │   ├── CategoryController.java
│           │   │   └── FoodController.java
│           │   ├── dto/
│           │   │   ├── request/
│           │   │   └── response/
│           │   ├── entity/
│           │   ├── exception/
│           │   ├── mapper/
│           │   ├── repository/
│           │   │   └── httpclient/
│           │   ├── service/
│           │   │   ├── CategoryService.java
│           │   │   └── FoodService.java
│           │   └── ProductServiceApplication.java
│           └── resources/application.yaml
│
└── search-service/
    ├── pom.xml
    └── src/
        └── main/
            ├── java/com/meal/search/
            │   ├── configuration/
            │   ├── controller/
            │   │   └── SearchController.java
            │   ├── document/
            │   │   ├── CategoryDocument.java
            │   │   └── ProductDocument.java
            │   ├── exception/
            │   ├── kafka/
            │   │   └── KafkaConsumer.java
            │   ├── repository/
            │   ├── service/
            │   │   ├── ProductQueryBuilder.java
            │   │   └── ProductSearchService.java
            │   └── SearchServiceApplication.java
            └── resources/
                ├── elasticsearch/
                └── application.yaml
```

## 5. File Service

### 5.1. Giới thiệu

File Service chịu trách nhiệm quản lý việc lưu trữ và truy xuất tệp tin trong hệ thống Shop Meal.

Service sử dụng MinIO để lưu trữ nội dung tệp và MongoDB để lưu thông tin quản lý tệp. Các dịch vụ khác như Profile, Product và Post có thể sử dụng File Service để tải hình ảnh lên và lấy URL phục vụ hiển thị.

- Tên service: `file-service`
- Port: `8088`
- Context Path: `/file`
- Database: MongoDB
- Object Storage: MinIO

### 5.2. Các chức năng chính

- Tải tệp lên hệ thống.
- Lưu nội dung tệp vào MinIO.
- Lưu metadata của tệp vào MongoDB.
- Tạo tên tệp duy nhất bằng UUID.
- Tính mã MD5 để lưu thông tin kiểm tra tệp.
- Tải tệp xuống thông qua mã định danh.
- Xác định người dùng sở hữu tệp thông qua Security Context.
- Trả về URL tải xuống để các dịch vụ khác sử dụng.

### 5.3. Các thành phần dữ liệu

Entity `FileMgmt` được sử dụng để lưu thông tin quản lý tệp trong MongoDB.

| Thuộc tính | Ý nghĩa |
|---|---|
| `id` | Mã định danh tệp |
| `ownerId` | ID người dùng sở hữu tệp |
| `contentType` | Loại nội dung của tệp |
| `md5Checksum` | Mã MD5 của tệp |
| `size` | Dung lượng tệp |
| `path` | Đường dẫn lưu trữ trong MinIO |

Dữ liệu nội dung thực tế được lưu trong MinIO, còn MongoDB lưu thông tin cần thiết để quản lý và truy xuất tệp.

### 5.4. Cơ chế lưu trữ với MinIO

File Service sử dụng `MinioClient` để kết nối đến MinIO.

Quy trình tải tệp:

1. Nhận tệp từ Client.
2. Lấy phần mở rộng của tệp.
3. Sinh tên tệp mới bằng UUID.
4. Tạo object key theo cấu trúc `products/{fileName}`.
5. Tính mã MD5 của nội dung tệp.
6. Gọi `putObject()` để lưu tệp vào bucket MinIO.
7. Tạo đối tượng `FileMgmt` và lưu vào MongoDB.
8. Trả về tên tệp gốc và URL tải xuống.

Khi tải xuống, service tìm metadata theo `fileId`, lấy `path` tương ứng và gọi `getObject()` để đọc dữ liệu từ MinIO.

### 5.5. Các API

Các endpoint được khai báo trong `FileController`:

| Phương thức | Endpoint | Chức năng |
|---|---|---|
| POST | `/media/upload` | Tải tệp lên hệ thống |
| GET | `/media/download/{fileId}` | Tải tệp xuống theo mã tệp |

**Tải tệp lên:**

```http
POST http://localhost:8888/api/v1/file/media/upload
Content-Type: multipart/form-data
```

Tham số:

| Tên | Kiểu | Mô tả |
|---|---|---|
| `file` | MultipartFile | Tệp cần tải lên |

**Tải tệp xuống:**

```http
GET http://localhost:8888/api/v1/file/media/download/{fileId}
```

API trả về nội dung tệp dưới dạng streaming và sử dụng `Content-Type` được lưu trong metadata.

### 5.6. Giới hạn tải tệp

Cấu hình trong `application.yaml`:

| Thuộc tính | Giá trị |
|---|---|
| `max-file-size` | 10MB |
| `max-request-size` | 25MB |

## 6. Product Service

### 6.1. Giới thiệu

Product Service quản lý thông tin món ăn và danh mục món ăn trong hệ thống Shop Meal.

Service sử dụng MySQL để lưu trữ dữ liệu, Spring Data JPA để thao tác với cơ sở dữ liệu và Kafka để phát sự kiện đồng bộ thông tin sản phẩm đến Search Service.

- Tên service: `product-service`
- Port: `8083`
- Context Path: `/product`
- Database: MySQL

### 6.2. Các chức năng chính

**Quản lý món ăn:**

- Tạo món ăn mới kèm hình ảnh.
- Lấy danh sách món ăn có phân trang.
- Lấy thông tin món ăn theo ID.
- Lấy thông tin cơ bản của món ăn.
- Lấy dữ liệu snapshot của món ăn.
- Cập nhật thông tin món ăn và hình ảnh.
- Xóa món ăn theo ID.

**Quản lý danh mục:**

- Tạo danh mục món ăn.
- Lấy danh sách danh mục.
- Xóa danh mục theo tên.

### 6.3. Các thành phần dữ liệu

| Entity | Chức năng |
|---|---|
| `Food` | Lưu thông tin món ăn |
| `Category` | Lưu thông tin danh mục món ăn |

Các DTO được sử dụng:

| DTO | Chức năng |
|---|---|
| `FoodRequest` | Dữ liệu tạo món ăn |
| `FoodUpdateRequest` | Dữ liệu cập nhật món ăn |
| `FoodResponse` | Thông tin món ăn trả về Client |
| `FoodInfoResponse` | Thông tin cơ bản của món ăn |
| `FoodSnapshotResponse` | Dữ liệu snapshot của món ăn |
| `CategoryRequest` | Dữ liệu tạo danh mục |
| `CategoryResponse` | Thông tin danh mục trả về Client |

### 6.4. Quy trình tạo món ăn

1. Client gửi thông tin món ăn và hình ảnh bằng `multipart/form-data`.
2. Product Service kiểm tra tên món ăn đã tồn tại hay chưa.
3. Chuyển đổi dữ liệu request thành entity `Food`.
4. Truy vấn danh mục theo danh sách ID được gửi lên.
5. Gọi File Service thông qua OpenFeign để tải hình ảnh.
6. Lấy URL hình ảnh và gắn vào món ăn.
7. Lưu thông tin món ăn vào MySQL.
8. Chuyển thông tin món ăn thành `ProductEvent`.
9. Gửi sự kiện `CREATED` lên Kafka topic `product-event`.
10. Trả về thông tin món ăn cho Client.

### 6.5. Quy trình cập nhật và xóa món ăn

**Cập nhật món ăn:**

- Tìm món ăn theo ID.
- Cập nhật thông tin theo `FoodUpdateRequest`.
- Tải hình ảnh mới thông qua File Service.
- Cập nhật danh mục.
- Lưu dữ liệu vào MySQL.
- Phát sự kiện `UPDATED` lên Kafka.

**Xóa món ăn:**

- Xóa món ăn theo ID trong MySQL.
- Gọi Post Service để xóa bài viết liên quan đến sản phẩm.
- Phát sự kiện `DELETED` lên Kafka để Search Service xóa dữ liệu tương ứng.

### 6.6. Các API quản lý món ăn

Các endpoint được khai báo trong `FoodController`:

| Phương thức | Endpoint | Chức năng |
|---|---|---|
| POST | `/food/create` | Tạo món ăn kèm hình ảnh |
| GET | `/food` | Lấy danh sách món ăn có phân trang |
| GET | `/food/{id}` | Lấy món ăn theo ID |
| GET | `/food/info/{id}` | Lấy thông tin cơ bản của món ăn |
| GET | `/food/snapshot/{Id}` | Lấy dữ liệu snapshot món ăn |
| PUT | `/food/update/{Id}` | Cập nhật món ăn |
| DELETE | `/food/delete/{Id}` | Xóa món ăn |

Khi tạo món ăn, request sử dụng `multipart/form-data` gồm:

- `food`: Thông tin món ăn.
- `file`: Hình ảnh món ăn.

Ví dụ:

```http
GET http://localhost:8888/api/v1/product/food?page=1&size=5
```

### 6.7. Các API quản lý danh mục

Các endpoint được khai báo trong `CategoryController`:

| Phương thức | Endpoint | Chức năng |
|---|---|---|
| POST | `/category/create` | Tạo danh mục |
| GET | `/category` | Lấy danh sách danh mục |
| DELETE | `/category/delete/{name}` | Xóa danh mục theo tên |

Ví dụ:

```http
GET http://localhost:8888/api/v1/product/category
```

### 6.8. Đồng bộ dữ liệu qua Kafka

Product Service sử dụng `KafkaTemplate<String, ProductEvent>` để phát sự kiện lên topic:

```text
product-event
```

Các loại sự kiện được sử dụng:

| Event Type | Ý nghĩa |
|---|---|
| `CREATED` | Sản phẩm được tạo mới |
| `UPDATED` | Sản phẩm được cập nhật |
| `DELETED` | Sản phẩm bị xóa |

Các sự kiện chứa thông tin cần thiết để Search Service cập nhật chỉ mục tìm kiếm.

### 6.9. Khởi tạo dữ liệu danh mục

Product Service có `ApplicationInitConfig` để khởi tạo một số danh mục mặc định khi cơ sở dữ liệu chưa có dữ liệu.

Các danh mục được khai báo:

- `CAFE`
- `NOODLE`
- `RICE`
- `MILK_TEA`

Việc khởi tạo được thực hiện thông qua `ApplicationRunner`.

## 7. Search Service

### 7.1. Giới thiệu

Search Service cung cấp chức năng tìm kiếm sản phẩm trong hệ thống Shop Meal.

Service sử dụng Elasticsearch để lập chỉ mục và truy vấn dữ liệu, Kafka để nhận sự kiện cập nhật sản phẩm từ Product Service và Redis để lưu kết quả tìm kiếm thường xuyên được truy cập.

- Tên service: `search-service`
- Port: `8084`
- Context Path: `/search`
- Search Engine: Elasticsearch
- Cache: Redis
- Message Broker: Kafka

### 7.2. Các chức năng chính

- Tìm kiếm sản phẩm theo từ khóa.
- Tìm kiếm theo danh mục.
- Lọc theo loại sản phẩm.
- Lọc theo khoảng giá tối thiểu và tối đa.
- Sắp xếp theo mức độ liên quan.
- Sắp xếp giá tăng dần.
- Sắp xếp giá giảm dần.
- Phân trang kết quả tìm kiếm.
- Đồng bộ dữ liệu sản phẩm từ Kafka.
- Lưu kết quả tìm kiếm vào Redis Cache.

### 7.3. Cấu trúc dữ liệu Elasticsearch

Search Service sử dụng hai document:

| Document | Chức năng |
|---|---|
| `ProductDocument` | Lưu dữ liệu sản phẩm phục vụ tìm kiếm |
| `CategoryDocument` | Lưu thông tin danh mục trong sản phẩm |

`ProductDocument` sử dụng Elasticsearch index:

```text
products
```

Một số trường dữ liệu:

| Trường | Kiểu dữ liệu | Chức năng |
|---|---|---|
| `id` | String | Mã sản phẩm |
| `name` | Text | Tên sản phẩm |
| `position` | Keyword | Vị trí |
| `timeWork` | Keyword | Thời gian hoạt động |
| `description` | Text | Mô tả sản phẩm |
| `size` | List | Danh sách kích thước |
| `price` | List | Danh sách giá |
| `images` | List | Danh sách hình ảnh |
| `type` | Keyword | Loại sản phẩm |
| `categories` | Object | Danh sách danh mục |

Trường `name` sử dụng cấu hình MultiField với analyzer `vi_accent` và trường phụ `folded` sử dụng analyzer `vi_folded`, hỗ trợ tìm kiếm tên sản phẩm theo cấu hình phân tích tiếng Việt của dự án.

### 7.4. Cơ chế xây dựng truy vấn

`ProductQueryBuilder` chịu trách nhiệm xây dựng truy vấn Elasticsearch.

Các trường được sử dụng để tìm kiếm từ khóa:

- `name`
- `name.folded`
- `categories.name`
- `description`

Truy vấn hỗ trợ:

**Tìm kiếm từ khóa:**

Sử dụng `multiMatch` với toán tử `AND` để tìm kiếm trên các trường được cấu hình.

**Lọc danh mục:**

Sử dụng `term query` trên trường `categories.name.raw`.

**Lọc loại sản phẩm:**

Sử dụng `term query` trên trường `type`.

**Lọc khoảng giá:**

Sử dụng `range query` trên trường `price`, hỗ trợ:

- `minPrice`: Giá tối thiểu.
- `maxPrice`: Giá tối đa.

Nếu không truyền từ khóa, truy vấn sử dụng `matchAll`.

### 7.5. API tìm kiếm sản phẩm

Endpoint được khai báo trong `SearchController`:

| Phương thức | Endpoint | Chức năng |
|---|---|---|
| GET | `/product` | Tìm kiếm sản phẩm theo các điều kiện |

Đường dẫn thông qua API Gateway:

```http
GET http://localhost:8888/api/v1/search/product
```

Các tham số:

| Tham số | Kiểu dữ liệu | Mặc định | Ý nghĩa |
|---|---|---|---|
| `keyword` | String | Không có | Từ khóa tìm kiếm |
| `category` | String | Không có | Danh mục sản phẩm |
| `type` | Type | Không có | Loại sản phẩm |
| `minPrice` | BigDecimal | Không có | Giá tối thiểu |
| `maxPrice` | BigDecimal | Không có | Giá tối đa |
| `sort` | SortOption | `RELEVANCE` | Kiểu sắp xếp |
| `page` | int | `0` | Trang hiện tại |
| `size` | int | `20` | Số lượng kết quả mỗi trang |

Kích thước trang được giới hạn tối đa 50 phần tử.

Ví dụ tìm kiếm:

```http
GET http://localhost:8888/api/v1/search/product?keyword=coffee&page=0&size=20
```

Ví dụ tìm kiếm kết hợp bộ lọc:

```http
GET http://localhost:8888/api/v1/search/product?keyword=milk&category=CAFE&minPrice=20000&maxPrice=50000&sort=PRICE_ASC&page=0&size=20
```

### 7.6. Đồng bộ dữ liệu qua Kafka

Search Service sử dụng `KafkaConsumer` để lắng nghe topic:

```text
product-event
```

Consumer Group:

```text
search-service
```

Quy trình xử lý:

| Event Type | Xử lý |
|---|---|
| `CREATED` | Chuyển ProductEvent thành ProductDocument và lưu vào Elasticsearch |
| `UPDATED` | Cập nhật ProductDocument trong Elasticsearch |
| `UPDATE_PRODUCT` | Cập nhật ProductDocument trong Elasticsearch |
| `DELETED` | Xóa ProductDocument theo ID |

Khi nhận sự kiện, Search Service chuyển đổi dữ liệu sản phẩm và danh mục thành các document tương ứng trước khi lưu vào Elasticsearch.

### 7.7. Redis Cache

Search Service sử dụng Spring Cache kết hợp Redis để lưu kết quả tìm kiếm.

Cấu hình:

| Thuộc tính | Giá trị |
|---|---|
| Cache Name | `search` |
| Redis Host | `localhost` |
| Redis Port | `6379` |
| Cache TTL | 10 phút |
| Cache Null Values | Không lưu |

Phương thức `searchProduct()` sử dụng annotation `@Cacheable`.

Cache Key được xây dựng từ các tham số tìm kiếm:

- Keyword
- Category
- Type
- Min Price
- Max Price
- Sort Option
- Page
- Size

Nhờ đó, những request tìm kiếm có cùng điều kiện có thể sử dụng lại kết quả đã được lưu trong Redis thay vì thực hiện truy vấn Elasticsearch nhiều lần.

## 8. Cấu hình môi trường

Các biến môi trường được sử dụng trong Member 3:

| Biến môi trường | Dịch vụ | Mục đích |
|---|---|---|
| `EUREKA` | Cả ba dịch vụ | Địa chỉ Eureka Server |
| `FILE_URL` | File Service | URI kết nối MongoDB |
| `ENDPOINT` | File Service | Địa chỉ MinIO |
| `ACCESS_KEY` | File Service | Tài khoản truy cập MinIO |
| `SECRET_KEY` | File Service | Mật khẩu truy cập MinIO |
| `BUCKET` | File Service | Tên bucket lưu trữ |
| `PRODUCT_URL` | Product Service | JDBC URL kết nối MySQL |
| `MYSQL_USERNAME` | Product Service | Tài khoản MySQL |
| `MYSQL_PASSWORD` | Product Service | Mật khẩu MySQL |
| `PASSWORD` | Search Service | Mật khẩu Elasticsearch |

Ví dụ cấu hình:

```env
EUREKA=http://localhost:8761/eureka/

FILE_URL=mongodb://root:<password>@localhost:27017/file_db?authSource=admin
ENDPOINT=http://localhost:9000
ACCESS_KEY=<minio-access-key>
SECRET_KEY=<minio-secret-key>
BUCKET=<bucket-name>

PRODUCT_URL=jdbc:mysql://localhost:3306/product_db
MYSQL_USERNAME=root
MYSQL_PASSWORD=<mysql-password>

PASSWORD=<elasticsearch-password>
```

Các giá trị trên là ví dụ minh họa. Cần sử dụng đúng database, bucket và thông tin xác thực trong môi trường triển khai thực tế.

## 9. Cổng và đường dẫn truy cập

| Dịch vụ | Port | Context Path | Gateway Prefix |
|---|---:|---|---|
| File Service | 8088 | `/file` | `/api/v1/file` |
| Product Service | 8083 | `/product` | `/api/v1/product` |
| Search Service | 8084 | `/search` | `/api/v1/search` |

Các dịch vụ đăng ký với Eureka để hỗ trợ khám phá dịch vụ và giao tiếp trong kiến trúc Microservices.

## 10. Hướng dẫn chạy dự án

### 10.1. Yêu cầu môi trường

- JDK 25.
- Maven.
- MySQL.
- MongoDB.
- MinIO.
- Apache Kafka.
- Elasticsearch.
- Redis.
- Eureka Discovery Service.

### 10.2. Khởi chạy File Service

Di chuyển vào thư mục:

```bash
cd member-3/file-service
```

Chạy ứng dụng:

```bash
./mvnw spring-boot:run
```

Trên Windows:

```cmd
mvnw.cmd spring-boot:run
```

### 10.3. Khởi chạy Product Service

Di chuyển vào thư mục:

```bash
cd member-3/product-service
```

Chạy ứng dụng:

```bash
./mvnw spring-boot:run
```

Trên Windows:

```cmd
mvnw.cmd spring-boot:run
```

### 10.4. Khởi chạy Search Service

Di chuyển vào thư mục:

```bash
cd member-3/search-service
```

Chạy ứng dụng:

```bash
./mvnw spring-boot:run
```

Trên Windows:

```cmd
mvnw.cmd spring-boot:run
```

Trước khi chạy, cần bảo đảm các dịch vụ phụ thuộc đã hoạt động và các biến môi trường được cấu hình đầy đủ.

## 11. Kiểm thử API

Có thể sử dụng Postman để kiểm thử các chức năng của Member 3.

**File Service:**

- Kiểm thử tải hình ảnh lên.
- Kiểm tra metadata được lưu trong MongoDB.
- Kiểm tra nội dung tệp được lưu trong MinIO.
- Kiểm thử tải tệp xuống theo ID.
- Kiểm tra trường hợp ID tệp không tồn tại.

**Product Service:**

- Tạo danh mục mới.
- Lấy danh sách danh mục.
- Xóa danh mục.
- Tạo món ăn kèm hình ảnh.
- Lấy danh sách món ăn có phân trang.
- Lấy món ăn theo ID.
- Lấy dữ liệu snapshot.
- Cập nhật món ăn.
- Xóa món ăn và kiểm tra sự kiện Kafka.

**Search Service:**

- Tìm kiếm sản phẩm theo từ khóa.
- Lọc theo danh mục.
- Lọc theo loại sản phẩm.
- Lọc theo khoảng giá.
- Kiểm tra sắp xếp giá tăng dần và giảm dần.
- Kiểm tra phân trang.
- Kiểm tra đồng bộ dữ liệu từ Kafka.
- Kiểm tra kết quả tìm kiếm được lưu trong Redis.

## 12. Tài liệu liên quan

| Tệp | Nội dung |
|---|---|
| `TX2-BatQuan.md` | Tài liệu về Service Registry và Service Discovery trong kiến trúc Microservices |
| `TX2-Cau1.2/Cau1.2.pptx` | Bài trình bày nội dung câu 1.2 |
| `TX2-Cau1.2/Câu 1.2.docx` | Tài liệu câu 1.2 |

## 13. Kết luận

Member 3 đã triển khai ba Microservices quan trọng trong hệ thống Shop Meal gồm File Service, Product Service và Search Service.

File Service cung cấp khả năng lưu trữ và truy xuất tệp thông qua MinIO và MongoDB. Product Service quản lý món ăn và danh mục, đồng thời phát sự kiện Kafka khi dữ liệu sản phẩm thay đổi. Search Service tiếp nhận các sự kiện này để đồng bộ dữ liệu vào Elasticsearch, cung cấp chức năng tìm kiếm và sử dụng Redis Cache nhằm cải thiện hiệu suất truy vấn.

Sự kết hợp giữa ba dịch vụ giúp hệ thống quản lý dữ liệu sản phẩm, lưu trữ hình ảnh và tìm kiếm món ăn hiệu quả, đồng thời thể hiện khả năng giao tiếp bất đồng bộ giữa các Microservices trong kiến trúc Shop Meal.