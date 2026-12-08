# Câu 2.5. Vận hành, giám sát và kiểm thử sự cố – Shop Meal

> Các mục có ký hiệu **[ĐIỀN]** là kết quả thực tế phải lấy từ máy của bạn sau khi chạy lệnh. Không nộp bản này khi chưa điền.

## 1. Cấu hình Spring Boot Actuator

### 1.1. Hiện trạng ban đầu của repo

| Dịch vụ | Cổng | Có Actuator ban đầu | Cho phép `/actuator/health` không cần JWT |
|---|---:|---|---|
| discovery-service | 8761 | Không | Không có Spring Security |
| api-gateway | 8888 | Không | Không có Spring Security |
| identity-service | 8080 | Không | Không |
| profile-service | 8081 | Không | Không |
| notification-service | 8082 | Không | Không |
| product-service | 8083 | Có | **Không** (bị chặn 401) |
| search-service | 8084 | Không | Không |
| cart-service | 8085 | Không | Không |
| order-service | 8086 | Có | Có |
| payment-service | 8087 | Không | Không |
| file-service | 8088 | Không | Không |
| post-service | 8089 | Có | Có |

### 1.2. Thay đổi đã thực hiện (đã có trong file zip kèm theo)

1. Thêm `spring-boot-starter-actuator` vào `pom.xml` của 9 dịch vụ còn thiếu.
2. Thêm cấu hình vào `application.yaml` của 9 dịch vụ đó (giống cấu hình có sẵn ở product/order/post):
   ```yaml
   management:
     endpoints:
       web:
         exposure:
           include: health,info,metrics
     endpoint:
       health:
         show-details: always
         probes:
           enabled: true
   ```
3. Thêm vào `SecurityConfig` của 8 dịch vụ có Spring Security (identity, profile, notification, product, search, cart, payment, file):
   ```java
   .requestMatchers("/actuator/health", "/actuator/health/**").permitAll()
   ```
4. Sửa `docker-compose.yaml`: `member-5/search-service` → `member-3/search-service` và `member-5/payment-service` → `member-4/payment-service`. Thư mục `member-5` không tồn tại nên bản gốc không build được hai dịch vụ này.
5. Thêm `scripts/ops/check-health.sh` để gọi health của từng container. Image JRE không có `curl`, nên script dùng `/dev/tcp` của bash.

> Lưu ý bảo mật: `show-details: always` làm lộ chi tiết hạ tầng cho người không đăng nhập. Khi triển khai thật nên đổi thành `when-authorized`.

### 1.3. Cách kiểm tra

```bash
docker compose up -d --build
docker compose ps
mkdir -p evidence
bash scripts/ops/check-health.sh | tee evidence/health.txt

# Qua gateway (cổng duy nhất mở ra ngoài) và Eureka
curl -s http://localhost:8888/actuator/health | tee evidence/gateway-health.json
# Mở http://localhost:8761 và chụp màn hình các instance ở trạng thái UP
```

**Sản phẩm 1 – Kết quả gọi `/actuator/health`:** nộp `evidence/health.txt`, `evidence/gateway-health.json` và ảnh chụp Eureka. **[ĐIỀN]**

## 2. Theo dõi và đọc log ít nhất hai dịch vụ

Gợi ý chọn `order-service` (ghi thêm file `logs/order-service.log`) và `product-service`.

```bash
docker compose logs --tail=200 order-service   > evidence/log-order-service.txt
docker compose logs --tail=200 product-service > evidence/log-product-service.txt
docker compose logs -f --tail=50 order-service      # theo dõi trực tiếp
docker compose logs --since=10m | grep -iE "ERROR|WARN|Exception"
```

Khi đọc log, ghi nhận: thời điểm khởi động xong (`Started ...Application`), việc đăng ký Eureka (`registration status: 204`), kết nối MySQL/Kafka, và dòng `ERROR`/`WARN` nếu có. **[ĐIỀN: nhận xét 3–5 dòng cho mỗi dịch vụ]**

## 3. Kiểm thử dừng và khởi động lại một dịch vụ

Ví dụ với `product-service`:

```bash
docker compose stop product-service
sleep 10
curl -i http://localhost:8888/api/v1/product/food      # kỳ vọng: lỗi 503 từ gateway
docker compose ps product-service
docker compose start product-service
# chờ khoảng 30–60 giây
curl -i http://localhost:8888/api/v1/product/food      # kỳ vọng: 200
docker compose logs --tail=50 product-service > evidence/log-restart-product.txt
```

Ghi lại: mã lỗi khi dịch vụ dừng, thời gian dịch vụ hoạt động trở lại, các dịch vụ khác (identity, cart,…) có bị ảnh hưởng không. **[ĐIỀN]**

## 4. Kiểm tra dữ liệu còn sau khi khởi động lại container

Compose đã khai báo volume `mysql_data`, `mongodb_data`, `redis_data`, `minio_data`, `elasticsearch_data`, `kafka_data`, nên dữ liệu được giữ khi container bị tạo lại.

```bash
# 1. Tạo dữ liệu kiểm thử trong MySQL
docker compose exec mysql mysql -uroot -p123456 -e "
  CREATE DATABASE IF NOT EXISTS ops_test;
  CREATE TABLE IF NOT EXISTS ops_test.t (id INT PRIMARY KEY, note VARCHAR(50));
  INSERT INTO ops_test.t VALUES (1,'truoc-khi-restart') ON DUPLICATE KEY UPDATE note=VALUES(note);
  SELECT * FROM ops_test.t;"

# 2. Khởi động lại container
docker compose restart mysql

# 3. Kiểm tra dữ liệu (chờ MySQL healthy)
docker compose exec mysql mysql -uroot -p123456 -e "SELECT * FROM ops_test.t;"
```

Có thể kiểm tra thêm bằng dữ liệu thật: tạo một tài khoản hoặc món ăn qua web, chạy `docker compose restart`, rồi xác nhận dữ liệu vẫn còn.

> Không dùng `docker compose down -v`, vì lệnh này xoá volume và mất dữ liệu. `docker compose down` (không có `-v`) vẫn giữ dữ liệu.

**[ĐIỀN: dán kết quả SELECT trước và sau khi restart]**

## 5. Bảng test case và kết quả kiểm thử (Sản phẩm 3)

| STT | Test case | Các bước | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|---|
| TC01 | Health của gateway | `curl localhost:8888/actuator/health` | 200, `status: UP` | [ĐIỀN] | |
| TC02 | Health của 12 dịch vụ | `bash scripts/ops/check-health.sh` | Tất cả HTTP 200, `UP` | [ĐIỀN] | |
| TC03 | Eureka nhận đủ dịch vụ | Mở `localhost:8761` | 10 dịch vụ nghiệp vụ + gateway đăng ký | [ĐIỀN] | |
| TC04 | Health không cần JWT | Gọi health không có Authorization | 200, không bị 401 | [ĐIỀN] | |
| TC05 | Đọc log 2 dịch vụ | `docker compose logs` order và product | Thấy log khởi động, không có lỗi nghiêm trọng | [ĐIỀN] | |
| TC06 | Dừng product-service | `docker compose stop product-service` | API product lỗi 503; các dịch vụ khác vẫn UP | [ĐIỀN] | |
| TC07 | Khởi động lại product-service | `docker compose start product-service` | API product trở lại 200 | [ĐIỀN] | |
| TC08 | Dữ liệu sau restart MySQL | Xem mục 4 | Bản ghi vẫn còn | [ĐIỀN] | |
| TC09 | Dừng MySQL | `docker compose stop mysql` | Health các dịch vụ dùng MySQL chuyển `DOWN` | [ĐIỀN] | |
| TC10 | Khôi phục MySQL | `docker compose start mysql` | Health trở lại `UP`, API hoạt động | [ĐIỀN] | |

## 6. Phân tích sự cố (Sản phẩm 4)

**Tình huống chọn:** container `mysql` (`shop-mysql`) bị dừng đột ngột.

```bash
docker compose stop mysql
bash scripts/ops/check-health.sh | tee evidence/incident-health.txt
docker compose logs --tail=100 identity-service > evidence/incident-identity.txt
```

**Nguyên nhân:** MySQL dừng do lỗi tiến trình, hết bộ nhớ hoặc thao tác nhầm. Sáu dịch vụ dùng chung MySQL: identity, profile, product, cart, order, payment (`identity_db`, `profile_db`, `food_db`, `cart_db`, `order_db`, `payment_db`).

**Biểu hiện dự kiến (cần xác nhận bằng test):**
- `/actuator/health` của các dịch vụ trên trả `503`, `status: DOWN`, thành phần `db` báo lỗi.
- API cần đọc/ghi DB (đăng nhập, xem menu, đặt hàng, thanh toán) trả lỗi 5xx.
- Log có `Connection refused`, `CommunicationsException` hoặc `HikariPool ... Connection is not available`.
- Search, notification, post, file và gateway vẫn chạy vì dùng Elasticsearch, MongoDB, Redis; nhưng các tính năng gọi sang dịch vụ DB lỗi.

**Ảnh hưởng:** người dùng không đăng nhập, không xem được sản phẩm từ DB, không đặt hàng và thanh toán. Đây là điểm lỗi đơn (single point of failure) vì dùng một MySQL cho nhiều dịch vụ.

**Cách xử lý:**
1. `docker compose ps` và `docker compose logs --tail=100 mysql` để xác định MySQL đã dừng và lý do.
2. `docker compose start mysql`, chờ healthcheck chuyển `healthy`.
3. Chạy lại `check-health.sh`; nếu dịch vụ nào vẫn `DOWN` thì `docker compose restart <dịch vụ>`.
4. Kiểm tra dữ liệu còn nguyên (mục 4) và thử đặt một đơn hàng.

**Phòng ngừa:**
- Giữ `restart: unless-stopped` (đã có) và volume `mysql_data` (đã có).
- Giám sát `/actuator/health` định kỳ và đặt cảnh báo.
- Sao lưu định kỳ (`mysqldump`).
- Về lâu dài, tách DB theo dịch vụ hoặc dùng replica để tránh điểm lỗi đơn.
- Lưu ý `depends_on: service_healthy` chỉ đảm bảo thứ tự lúc khởi động, không tự phục hồi dịch vụ khi MySQL rơi giữa chừng.

**[ĐIỀN: thay phần "dự kiến" bằng kết quả bạn quan sát được, kèm ảnh chụp/log]**

## 7. Danh mục sản phẩm cần nộp

| Sản phẩm | File |
|---|---|
| Kết quả gọi `/actuator/health` | `evidence/health.txt`, `evidence/gateway-health.json`, ảnh Eureka |
| Log của các dịch vụ | `evidence/log-order-service.txt`, `evidence/log-product-service.txt`, `evidence/log-restart-product.txt` |
| Bảng test case và kết quả | Mục 5 của tài liệu này |
| Phân tích sự cố và cách khắc phục | Mục 6 của tài liệu này, kèm `evidence/incident-*.txt` |