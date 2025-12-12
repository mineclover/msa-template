# 데이터베이스 스키마 표준 (Database Schema Standards)

> 마이크로서비스 아키텍처에서 일관된 데이터베이스 스키마를 정의하고 관리합니다.

## 1. 테이블 설계 원칙 (Table Design Principles)

### 1.1 기본 원칙

1. **명확성**: 테이블과 컬럼의 목적이 명확해야 함
2. **일관성**: 모든 서비스에서 동일한 규칙 준수
3. **확장성**: 새로운 요구사항에 대응 가능한 구조
4. **성능**: 인덱싱과 쿼리 최적화 고려
5. **감사성**: 생성/수정/삭제 시간 기록

### 1.2 테이블 명명 규칙

```
{domain}_{entity}
```

**규칙**:
- 소문자 (lowercase)
- 단어 구분: 언더스코어 (_)
- 단수형 (singular)
- 최대 64자

**예시**:
```sql
-- 올바른 예
user_profile      -- 사용자 프로필
product_info      -- 상품 정보
order_item        -- 주문 항목
product_category  -- 상품 카테고리
order_history     -- 주문 히스토리
user_role         -- 사용자 역할

-- 잘못된 예
Users             -- PascalCase 사용 금지
PRODUCTS          -- 모두 대문자 사용 금지
users_list        -- 복수형 사용 금지
```

---

## 2. 컬럼 설계 (Column Design)

### 2.1 컬럼 명명 규칙

```
{attribute_name} {type} {constraints}
```

**규칙**:
- 소문자 (lowercase)
- 단어 구분: 언더스코어 (_)
- 명확한 이름 (약어 피하기)
- 최대 64자

**예시**:
```sql
-- 올바른 예
id
email
user_id
created_at
updated_at
is_active
has_verified_email
payment_amount
product_count

-- 잘못된 예
ID          -- 대문자 사용 금지
usr_email   -- 도메인 프리픅 사용 금지 (FK 제외)
createdAt   -- camelCase 사용 금지
create_date -- _at 사용 (date는 불명확)
prod_amt    -- 약어 사용 금지
```

### 2.2 자주 사용되는 컬럼

#### Primary Key

```sql
id VARCHAR(50) PRIMARY KEY
-- 형식: {prefix}_v1_{timestamp}_{uuid}
-- 예: usr_v1_a1b2c3d4_f6e5d4c3
-- 특징: 분산 환경에서 고유성 보장
```

#### 시간 관련 컬럼

```sql
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
-- 레코드 생성 시간 (변경 불가)

updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- 레코드 마지막 수정 시간

deleted_at TIMESTAMP NULL DEFAULT NULL
-- Soft delete 시 설정 (물리 삭제 대신 사용)

started_at TIMESTAMP NULL
-- 작업 시작 시간

ended_at TIMESTAMP NULL
-- 작업 종료 시간

scheduled_at TIMESTAMP NULL
-- 예약된 시간
```

#### 불린 컬럼

```sql
is_active BOOLEAN NOT NULL DEFAULT true
-- 활성 상태

is_deleted BOOLEAN NOT NULL DEFAULT false
-- 삭제 여부 (deleted_at와 함께 사용 가능)

has_verified_email BOOLEAN NOT NULL DEFAULT false
-- 이메일 인증 여부

can_edit BOOLEAN NOT NULL DEFAULT false
-- 권한 여부

is_published BOOLEAN NOT NULL DEFAULT false
-- 게시 여부
```

#### 카운트 컬럼

```sql
view_count INT NOT NULL DEFAULT 0
login_count INT NOT NULL DEFAULT 0
order_count INT NOT NULL DEFAULT 0
retry_count INT NOT NULL DEFAULT 0
fail_count INT NOT NULL DEFAULT 0
```

#### 금액/수량 컬럼

```sql
-- 금액 (소수점 관리 중요)
price DECIMAL(10, 2) NOT NULL
discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0
total_amount DECIMAL(12, 2) NOT NULL

-- 수량/비율
quantity INT NOT NULL
stock_count INT NOT NULL DEFAULT 0
success_rate DECIMAL(5, 2)
percentage INT
```

#### 상태 컬럼

```sql
-- ENUM 또는 VARCHAR 사용
status VARCHAR(50) NOT NULL DEFAULT 'PENDING'
-- 가능한 값: PENDING, CONFIRMED, SHIPPED, DELIVERED

type VARCHAR(50) NOT NULL
-- 가능한 값을 DB 문서에 명시

payment_method VARCHAR(50)
-- CREDIT_CARD, DEBIT_CARD, BANK_TRANSFER 등
```

---

## 3. 테이블 구조 예시 (Table Structure Examples)

### 3.1 사용자 테이블

```sql
CREATE TABLE user_profile (
  -- Primary Key
  id VARCHAR(50) PRIMARY KEY,
  -- 실제 구분을 위한 자동 증가 ID (선택)
  auto_id INT NOT NULL AUTO_INCREMENT UNIQUE,

  -- 기본 정보
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone_number VARCHAR(20),
  avatar_url VARCHAR(500),

  -- 상태
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  has_verified_email BOOLEAN NOT NULL DEFAULT false,

  -- 통계
  login_count INT NOT NULL DEFAULT 0,
  last_login_at TIMESTAMP NULL,

  -- 감시
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL DEFAULT NULL,

  -- 인덱스
  KEY idx_email (email),
  KEY idx_created_at (created_at),
  KEY idx_deleted_at (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 3.2 상품 테이블

```sql
CREATE TABLE product_info (
  -- Primary Key
  id VARCHAR(50) PRIMARY KEY,

  -- 기본 정보
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_id VARCHAR(50) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  cost DECIMAL(10, 2),

  -- 재고 및 상태
  stock_count INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_published BOOLEAN NOT NULL DEFAULT false,

  -- 매출 정보
  sale_count INT NOT NULL DEFAULT 0,
  view_count INT NOT NULL DEFAULT 0,
  rating DECIMAL(3, 2),

  -- 감시
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL DEFAULT NULL,

  -- 인덱스
  KEY idx_category_id (category_id),
  KEY idx_is_published (is_published),
  KEY idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 3.3 주문 테이블

```sql
CREATE TABLE order_header (
  -- Primary Key
  id VARCHAR(50) PRIMARY KEY,

  -- 관계
  user_id VARCHAR(50) NOT NULL,

  -- 주문 정보
  order_number VARCHAR(50) NOT NULL UNIQUE,
  order_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- 상태
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  -- PENDING -> CONFIRMED -> SHIPPED -> DELIVERED / CANCELLED

  -- 가격
  subtotal DECIMAL(12, 2) NOT NULL,
  discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(12, 2) NOT NULL,

  -- 배송
  shipping_address_id VARCHAR(50),
  shipping_method VARCHAR(50),
  shipping_date TIMESTAMP NULL,
  estimated_delivery_date TIMESTAMP NULL,
  actual_delivery_date TIMESTAMP NULL,

  -- 결제
  payment_method VARCHAR(50) NOT NULL,
  payment_date TIMESTAMP NULL,
  payment_confirmed BOOLEAN NOT NULL DEFAULT false,

  -- 감시
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- 외래키
  CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES user_profile(id),

  -- 인덱스
  KEY idx_user_id (user_id),
  KEY idx_order_number (order_number),
  KEY idx_status (status),
  KEY idx_order_date (order_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 3.4 주문 항목 테이블

```sql
CREATE TABLE order_item (
  -- Primary Key
  id VARCHAR(50) PRIMARY KEY,

  -- 관계
  order_id VARCHAR(50) NOT NULL,
  product_id VARCHAR(50) NOT NULL,

  -- 상품 정보 (snapshot)
  product_name VARCHAR(255) NOT NULL,
  product_price DECIMAL(10, 2) NOT NULL,

  -- 구매 정보
  quantity INT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  line_total DECIMAL(12, 2) NOT NULL,
  discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,

  -- 감시
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- 외래키
  CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES order_header(id),

  -- 인덱스
  KEY idx_order_id (order_id),
  KEY idx_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 4. 데이터 타입 가이드 (Data Type Guide)

### 4.1 문자열 (String)

```sql
-- 고정 길이 (거의 사용하지 않음)
CHAR(50)
-- 예: 국가 코드 (KR, US, JP)

-- 가변 길이 (권장)
VARCHAR(100)      -- 최대 100자
VARCHAR(255)      -- 대부분의 텍스트
VARCHAR(500)      -- URL
VARCHAR(2000)     -- 긴 텍스트
VARCHAR(5000)     -- 매우 긴 텍스트

-- 매우 긴 텍스트
TEXT              -- ~64KB
LONGTEXT          -- ~4GB
```

**선택 가이드**:
- 이메일: `VARCHAR(255)`
- URL: `VARCHAR(500)`
- 설명: `TEXT`
- ID: `VARCHAR(50)`

### 4.2 숫자 (Numeric)

```sql
-- 정수
INT               -- -2^31 ~ 2^31-1
BIGINT            -- -2^63 ~ 2^63-1
TINYINT           -- -128 ~ 127
SMALLINT          -- -32768 ~ 32767

-- 소수
DECIMAL(10, 2)    -- 10자리, 소수점 2자리 (권장, 재무)
FLOAT             -- 부동소수점 (과학 계산)
DOUBLE            -- 부동소수점 (과학 계산)
```

**선택 가이드**:
- 카운트: `INT`
- 금액: `DECIMAL(12, 2)` (필수: 재무 정확성)
- 가격: `DECIMAL(10, 2)`
- 비율: `DECIMAL(5, 2)`
- 큰 번호: `BIGINT`

### 4.3 날짜/시간 (Date/Time)

```sql
-- 날짜만
DATE              -- 'YYYY-MM-DD'

-- 시간만
TIME              -- 'HH:MM:SS'

-- 날짜 + 시간 (권장)
DATETIME          -- 'YYYY-MM-DD HH:MM:SS' (타임존 미포함)
TIMESTAMP         -- 'YYYY-MM-DD HH:MM:SS' (타임존 포함, UTC 저장)
```

**선택 가이드**:
- 대부분: `TIMESTAMP` (권장)
- 날짜만 필요: `DATE`
- 예약 시간: `TIMESTAMP`

### 4.4 불린 (Boolean)

```sql
-- MySQL의 불린 = TINYINT(1)
BOOLEAN           -- 0 (false) 또는 1 (true)

-- 예
is_active BOOLEAN NOT NULL DEFAULT true
has_verified BOOLEAN NOT NULL DEFAULT false
```

### 4.5 JSON

```sql
-- JSON 저장 (MySQL 5.7+)
JSON
-- 예: 메타데이터, 동적 필드

attributes JSON
-- 저장: {"color": "red", "size": "L"}
```

---

## 5. 인덱스 전략 (Indexing Strategy)

### 5.1 인덱스 타입

```sql
-- Primary Key (자동 생성)
PRIMARY KEY (id)

-- 고유 인덱스
UNIQUE KEY (email)

-- 일반 인덱스
KEY idx_status (status)

-- 복합 인덱스
KEY idx_user_date (user_id, created_at)

-- Full-text 인덱스
FULLTEXT KEY ft_description (description)
```

### 5.2 인덱스 전략

```sql
-- 자주 필터링되는 필드
KEY idx_status (status)
KEY idx_user_id (user_id)

-- 정렬에 사용되는 필드
KEY idx_created_at (created_at)
KEY idx_price (price)

-- 범위 검색
KEY idx_date_range (created_at, updated_at)

-- 복합 쿼리
KEY idx_user_status (user_id, status)
KEY idx_category_active (category_id, is_active)
```

### 5.3 soft delete 인덱스

```sql
-- soft delete가 있는 테이블은 deleted_at 인덱싱
KEY idx_deleted_at (deleted_at)

-- 또는 복합 인덱스
KEY idx_active_records (is_active, created_at)
```

---

## 6. 관계 설계 (Relationship Design)

### 6.1 외래키 (Foreign Key)

```sql
-- 한 대 다 관계
CREATE TABLE order_header (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,

  CONSTRAINT fk_order_user
    FOREIGN KEY (user_id) REFERENCES user_profile(id)
);

-- 다 대 다 관계 (중간 테이블)
CREATE TABLE user_role (
  user_id VARCHAR(50) NOT NULL,
  role_id VARCHAR(50) NOT NULL,

  PRIMARY KEY (user_id, role_id),
  CONSTRAINT fk_user_role_user FOREIGN KEY (user_id) REFERENCES user_profile(id),
  CONSTRAINT fk_user_role_role FOREIGN KEY (role_id) REFERENCES role_master(id)
);
```

### 6.2 정규화 수준

```sql
-- 정규화된 설계
user_profile (id, email, ...)
user_role (user_id, role_id)  -- 중간 테이블

-- vs 비정규화 (성능 최적화)
user_profile (id, email, role_ids[], ...)  -- JSON 배열 사용
```

---

## 7. 마이그레이션 관리 (Migration Management)

### 7.1 마이그레이션 파일 구조

```
packages/{service}/db/migrations/
├── 001_create_users_table.sql
├── 002_add_email_verification.sql
├── 003_create_orders_table.sql
└── 004_add_order_status_index.sql
```

### 7.2 마이그레이션 명명 규칙

```
{timestamp}_{action}_{entity}.sql
예: 20240101_create_user_profile.sql
예: 20240102_add_email_verified_column.sql
예: 20240103_create_order_index.sql
```

### 7.3 마이그레이션 버전 관리

```sql
-- _migrations 테이블로 추적
CREATE TABLE _migrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  filename VARCHAR(255) NOT NULL UNIQUE,
  executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) DEFAULT 'SUCCESS',
  error_message TEXT
);

-- 예
INSERT INTO _migrations (filename, status)
VALUES ('001_create_users_table.sql', 'SUCCESS');
```

---

## 8. 성능 최적화 (Performance Optimization)

### 8.1 쿼리 최적화 팁

```sql
-- 1. 불필요한 컬럼 선택 피하기
-- 나쁜 예
SELECT * FROM user_profile WHERE id = ?;

-- 좋은 예
SELECT id, email, first_name, last_name FROM user_profile WHERE id = ?;

-- 2. WHERE 절에 인덱스 활용
SELECT * FROM user_profile
WHERE is_active = true  -- 인덱스 있음
AND created_at > '2024-01-01';  -- 인덱스 있음

-- 3. LIMIT 사용으로 불필요한 데이터 제외
SELECT * FROM order_header
WHERE user_id = ?
LIMIT 100;

-- 4. JOIN 최적화
SELECT o.*, u.first_name
FROM order_header o
JOIN user_profile u ON o.user_id = u.id
WHERE o.status = 'PENDING';

-- 5. COUNT 최적화
-- 정확한 카운트 필요
SELECT COUNT(*) FROM user_profile WHERE is_active = true;

-- 근사치 가능 (매우 빠름)
SELECT TABLE_ROWS FROM information_schema.TABLES
WHERE TABLE_NAME='user_profile';
```

### 8.2 파티셔닝 고려

```sql
-- 대용량 테이블은 시간 기반 파티셔닝 고려
CREATE TABLE order_header (
  id VARCHAR(50) PRIMARY KEY,
  order_date TIMESTAMP NOT NULL,
  ...
) PARTITION BY RANGE (YEAR(order_date)) (
  PARTITION p2022 VALUES LESS THAN (2023),
  PARTITION p2023 VALUES LESS THAN (2024),
  PARTITION p2024 VALUES LESS THAN (2025),
  PARTITION pmax VALUES LESS THAN MAXVALUE
);
```

---

## 9. 백업 및 복구 (Backup & Recovery)

### 9.1 정기 백업

```bash
# 일일 백업
mysqldump -u user -p database_name > backup_$(date +%Y%m%d).sql

# 특정 테이블만 백업
mysqldump -u user -p database_name user_profile > user_backup.sql

# 증분 백업 (바이너리 로그 활용)
```

### 9.2 복구

```bash
# 전체 데이터베이스 복구
mysql -u user -p database_name < backup_20240101.sql

# 특정 테이블 복구
mysql -u user -p database_name < user_backup.sql
```

---

## 10. 모니터링 쿼리 (Monitoring Queries)

### 10.1 테이블 크기 확인

```sql
-- 데이터베이스 크기
SELECT
  table_schema,
  ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS size_mb
FROM information_schema.tables
WHERE table_schema = 'msa_template'
GROUP BY table_schema;

-- 테이블별 크기
SELECT
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb
FROM information_schema.tables
WHERE table_schema = 'msa_template'
ORDER BY size_mb DESC;
```

### 10.2 인덱스 효율성

```sql
-- 사용되지 않는 인덱스 찾기
SELECT * FROM sys.schema_unused_indexes
WHERE object_schema != 'mysql'
ORDER BY object_schema, object_name;

-- 느린 쿼리 로그 확인
SELECT * FROM mysql.slow_log
ORDER BY start_time DESC
LIMIT 10;
```

### 10.3 테이블 통계

```sql
-- 행 수 확인
SELECT
  table_name,
  table_rows
FROM information_schema.tables
WHERE table_schema = 'msa_template'
ORDER BY table_rows DESC;

-- 마지막 수정 시간
SELECT
  table_name,
  update_time
FROM information_schema.tables
WHERE table_schema = 'msa_template'
ORDER BY update_time DESC;
```

---

## 11. 체크리스트 (Checklist)

새로운 테이블 생성 시:

- [ ] 테이블명: `{domain}_{entity}` 형식
- [ ] ID 컬럼: VARCHAR(50) PRIMARY KEY 형식
- [ ] 시간 컬럼: created_at, updated_at, deleted_at
- [ ] 상태 컬럼: is_active, is_deleted 등
- [ ] 외래키: 적절한 CONSTRAINT 설정
- [ ] 인덱스: 자주 검색되는 필드에 설정
- [ ] Charset: utf8mb4_unicode_ci
- [ ] 데이터 타입: 적절한 크기 선택
- [ ] DEFAULT 값: NULL 여부 명시
- [ ] 문서화: DB 다이어그램 및 설명

---

## 참고 자료

- [NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md) - 명명 규칙
- [API_CONTRACT_STANDARDS.md](./API_CONTRACT_STANDARDS.md) - API 계약
- [SERVICE_STANDARDS.md](./SERVICE_STANDARDS.md) - 서비스 표준
- [ARCHITECTURE.md](./ARCHITECTURE.md) - 아키텍처
