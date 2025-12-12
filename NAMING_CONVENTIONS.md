# 명명 규칙 (Naming Conventions)

> 마이크로서비스 아키텍처에서 일관된 명명 규칙을 통해 코드 가독성, 유지보수성, 확장성을 향상시킵니다.

## 1. 서비스 명명 규칙 (Service Naming)

### 1.1 서비스 디렉토리명

```
packages/web-{domain}-{framework}
```

**규칙**:
- `web-` 접두사 (프론트엔드 서비스 표시)
- `{domain}`: 도메인/기능 (kebab-case)
- `{framework}`: 사용 프레임워크 (kebab-case)
- 전체 소문자 (lowercase)
- 단어 구분은 하이픈 (-)

**예시**:
```
packages/web-main              # 메인 대시보드 (React)
packages/web-portal            # 사용자 관리 (React)
packages/web-integration-astro # 상품/판매 관리 (Astro)
packages/web-analytics-vue     # 분석 (Vue)
packages/web-reports-svelte    # 리포트 (Svelte)
```

### 1.2 패키지명 (package.json name)

```
@sample/{service-name}
```

**규칙**:
- 스코프: `@sample`
- 서비스명: 디렉토리명과 동일 (kebab-case)

**예시**:
```json
{
  "name": "@sample/web-main",
  "version": "1.0.0"
}
```

### 1.3 포트 할당 규칙

```
8080: web-main (메인/통합)
8081: web-portal (포탈/관리)
8082: web-integration-astro (통합/외부)
8083+: 새로운 서비스 순차 할당
```

**추가 서비스 포트**:
- 8083: web-analytics
- 8084: web-reports
- 8085: web-settings
- ...808X: 필요에 따라 순차 할당

---

## 2. 엔티티 ID 명명 규칙 (Entity ID Naming)

### 2.1 엔티티 타입 프리픽스

```
Format: {prefix}_{version}_{timestamp}_{uuid}
Example: usr_v1_a1b2c3d4_f6e5d4c3
```

**엔티티 타입별 프리픽스**:

| 프리픽스 | 엔티티 타입 | 설명 | 예시 |
|---------|-----------|------|-----|
| `usr` | User | 사용자 | `usr_v1_a1b2c3d4_f6e5d4c3` |
| `prd` | Product | 상품 | `prd_v1_b2c3d4e5_g7h8i9j0` |
| `ord` | Order | 주문 | `ord_v1_c3d4e5f6_h8i9j0k1` |
| `ana` | Analytics | 분석 | `ana_v1_d4e5f6g7_i9j0k1l2` |
| `evt` | Event | 이벤트 | `evt_v1_e5f6g7h8_j0k1l2m3` |
| `mtr` | Metric | 지표 | `mtr_v1_f6g7h8i9_k1l2m3n4` |
| `req` | Request | 요청 | `req_v1_g7h8i9j0_l2m3n4o5` |
| `res` | Response | 응답 | `res_v1_h8i9j0k1_m3n4o5p6` |
| `ses` | Session | 세션 | `ses_v1_i9j0k1l2_n4o5p6q7` |
| `btc` | Batch | 배치 | `btc_v1_j0k1l2m3_o5p6q7r8` |
| `rol` | Role | 역할 | `rol_v1_k1l2m3n4_p6q7r8s9` |
| `perm` | Permission | 권한 | `perm_v1_l2m3n4o5_q7r8s9t0` |
| `cat` | Category | 카테고리 | `cat_v1_m3n4o5p6_r8s9t0u1` |
| `inv` | Inventory | 인벤토리 | `inv_v1_n4o5p6q7_s9t0u1v2` |

### 2.2 ID 생성 구조

```
{prefix}_{version}_{timestamp}_{uuid}
├─ prefix: 엔티티 타입 (2-4 글자)
├─ version: 스키마 버전 (v1, v2, ...)
├─ timestamp: 생성 시간 (36진법 인코딩)
└─ uuid: 유니크 ID (8글자, UUID 일부)
```

**예시**:
```typescript
// User 생성
const userId = generateId('user'); // usr_v1_a1b2c3d4_f6e5d4c3

// Product 생성
const productId = generateId('product'); // prd_v1_b2c3d4e5_g7h8i9j0

// Order 생성
const orderId = generateId('order'); // ord_v1_c3d4e5f6_h8i9j0k1
```

---

## 3. API 엔드포인트 명명 규칙 (API Endpoint Naming)

### 3.1 기본 구조

```
/{api-version}/{resource-plural}/{id}/{sub-resource}
```

**규칙**:
- 버전: `/api/v1`, `/api/v2` (선택적, 권장)
- 리소스: 복수형 (plural)
- 메서드: HTTP 표준 (GET, POST, PUT, DELETE, PATCH)
- 경로: 소문자 + 하이픈 (kebab-case)

### 3.2 CRUD 엔드포인트

```typescript
// CREATE
POST   /api/v1/users
POST   /api/v1/products
POST   /api/v1/orders

// READ
GET    /api/v1/users           (목록)
GET    /api/v1/users/{id}      (상세)
GET    /api/v1/products?page=1&pageSize=10 (페이징)
GET    /api/v1/orders?status=pending       (필터링)

// UPDATE
PUT    /api/v1/users/{id}      (전체 업데이트)
PATCH  /api/v1/users/{id}      (부분 업데이트)

// DELETE
DELETE /api/v1/users/{id}
```

### 3.3 관계형 리소스 (Nested Resources)

```typescript
// User의 Orders 조회
GET    /api/v1/users/{userId}/orders

// Product의 Reviews 조회
GET    /api/v1/products/{productId}/reviews

// Order의 Items 조회
GET    /api/v1/orders/{orderId}/items
```

### 3.4 액션 기반 엔드포인트

```typescript
// 특수 작업은 /{id}/action 형식
POST   /api/v1/orders/{orderId}/cancel
POST   /api/v1/orders/{orderId}/confirm
POST   /api/v1/users/{userId}/reset-password
POST   /api/v1/products/{productId}/publish
```

### 3.5 쿼리 파라미터 명명

```typescript
// 페이징
GET /api/v1/users?page=1&pageSize=20&sort=-createdAt

// 필터링 (동등)
GET /api/v1/orders?status=pending&type=online

// 필터링 (범위)
GET /api/v1/products?priceMin=100&priceMax=1000

// 검색
GET /api/v1/products?search=laptop&category=electronics

// 정렬
GET /api/v1/users?sort=name,-createdAt  (+ 오름차순, - 내림차순)
```

---

## 4. 데이터베이스 필드 명명 규칙 (Database Field Naming)

### 4.1 테이블명

```
{domain}_{entity}
예: user_profile, product_inventory, order_item
```

**규칙**:
- 소문자 (lowercase)
- 단어 구분: 언더스코어 (_)
- 단수형 (singular)

**예시**:
```sql
user_profile      -- User 정보
product_info      -- Product 정보
order_item        -- Order Item
product_review    -- Review
order_history     -- Order 히스토리
```

### 4.2 컬럼명

```
{attribute_name}   -- 소문자 언더스코어
created_at        -- 생성 시간
updated_at        -- 수정 시간
deleted_at        -- 삭제 시간 (soft delete)
is_active         -- 불린 (is_ 접두사)
user_id           -- 외래키 (entity_id)
```

**규칙**:
- 소문자 (lowercase)
- 단어 구분: 언더스코어 (_)
- 불린 필드: `is_`, `has_` 접두사
- 시간 필드: `_at` 접미사
- 카운트: `_count` 접미사
- 외래키: `{entity}_id`

**예시**:
```sql
-- Users table
CREATE TABLE users (
  id VARCHAR(50) PRIMARY KEY,          -- usr_v1_...
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  has_verified_email BOOLEAN DEFAULT false,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  deleted_at TIMESTAMP NULL
);

-- Products table
CREATE TABLE products (
  id VARCHAR(50) PRIMARY KEY,          -- prd_v1_...
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2),
  description TEXT,
  category_id VARCHAR(50),             -- Foreign key
  stock_count INT DEFAULT 0,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Orders table
CREATE TABLE orders (
  id VARCHAR(50) PRIMARY KEY,          -- ord_v1_...
  user_id VARCHAR(50) NOT NULL,        -- Foreign key
  order_number VARCHAR(50) UNIQUE,
  total_amount DECIMAL(10, 2),
  status VARCHAR(50),                  -- pending, confirmed, shipped, delivered
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

---

## 5. TypeScript 타입 명명 규칙 (TypeScript Type Naming)

### 5.1 인터페이스명

```
I{Entity}{Purpose}
예: IUserProfile, IProductResponse, IOrderRequest
```

**또는 (더 간결)**:
```
{Entity}{Purpose}
예: UserProfile, ProductResponse, OrderRequest
```

**규칙**:
- 파스칼 케이스 (PascalCase)
- 엔티티 + 목적
- 불린 타입: `Is{Property}` 또는 `Has{Property}`

**예시**:
```typescript
// 엔티티 인터페이스
interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  isActive: boolean
  hasVerifiedEmail: boolean
}

// API 요청
interface CreateUserRequest {
  email: string
  password: string
  firstName: string
  lastName: string
}

// API 응답
interface UserResponse {
  id: string
  email: string
  firstName: string
  lastName: string
  createdAt: number
}

// Zod 스키마
const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
})
```

### 5.2 열거형명 (Enum)

```
{Entity}Status, {Entity}Type, {Entity}Role
예: OrderStatus, UserRole, ProductType
```

**값은 대문자**:
```typescript
enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  USER = 'USER',
  GUEST = 'GUEST',
}

enum ProductType {
  PHYSICAL = 'PHYSICAL',
  DIGITAL = 'DIGITAL',
  SERVICE = 'SERVICE',
}
```

### 5.3 함수명

```
get{Entity}        -- 조회
create{Entity}     -- 생성
update{Entity}     -- 수정
delete{Entity}     -- 삭제
is{Condition}      -- 불린 확인
has{Property}      -- 소유 여부
```

**규칙**:
- 카멜 케이스 (camelCase)
- 동사 + 명사 순서
- 불린 반환: `is`, `has`, `can` 접두사

**예시**:
```typescript
// 조회
async function getUserById(userId: string): Promise<User> {}
async function getUsers(page: number, pageSize: number): Promise<User[]> {}
async function getUserByEmail(email: string): Promise<User | null> {}

// 생성
async function createUser(data: CreateUserRequest): Promise<User> {}
async function createOrder(data: CreateOrderRequest): Promise<Order> {}

// 수정
async function updateUser(userId: string, data: UpdateUserRequest): Promise<User> {}
async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {}

// 삭제
async function deleteUser(userId: string): Promise<void> {}
async function softDeleteUser(userId: string): Promise<void> {}

// 불린
function isValidEmail(email: string): boolean {}
function hasPermission(userId: string, permission: string): boolean {}
function canCreateOrder(userId: string): boolean {}
function isExpired(date: Date): boolean {}
```

---

## 6. 클래스 및 모듈 명명 규칙 (Class & Module Naming)

### 6.1 클래스명

```
{Entity}{Purpose}
예: UserService, OrderRepository, ProductValidator
```

**규칙**:
- 파스칼 케이스 (PascalCase)
- 서비스: `{Entity}Service`
- 저장소: `{Entity}Repository`
- 검증: `{Entity}Validator`
- 매퍼: `{Entity}Mapper`

**예시**:
```typescript
class UserService {
  async getUser(id: string): Promise<User> {}
  async createUser(data: CreateUserRequest): Promise<User> {}
  async updateUser(id: string, data: UpdateUserRequest): Promise<User> {}
  async deleteUser(id: string): Promise<void> {}
}

class UserRepository {
  async find(id: string): Promise<User | null> {}
  async findAll(query: QueryOptions): Promise<User[]> {}
  async save(user: User): Promise<User> {}
  async delete(id: string): Promise<void> {}
}

class UserValidator {
  validateEmail(email: string): boolean {}
  validatePassword(password: string): boolean {}
  validate(data: Partial<User>): ValidationError[] {}
}

class UserMapper {
  toDomain(raw: RawUser): User {}
  toPersistence(user: User): RawUser {}
  toDTO(user: User): UserResponse {}
}
```

### 6.2 파일명

```
{entity}.service.ts
{entity}.repository.ts
{entity}.validator.ts
{entity}.mapper.ts
{entity}.routes.ts
{entity}.handler.ts
```

**규칙**:
- 소문자 + 하이픈 (kebab-case)
- 파일 종류를 명확히 표시하는 접미사

**예시**:
```
src/
├── services/
│   ├── user.service.ts
│   ├── product.service.ts
│   └── order.service.ts
├── repositories/
│   ├── user.repository.ts
│   └── product.repository.ts
├── validators/
│   ├── user.validator.ts
│   └── order.validator.ts
├── mappers/
│   ├── user.mapper.ts
│   └── product.mapper.ts
├── routes/
│   ├── user.routes.ts
│   └── product.routes.ts
└── handlers/
    ├── user.handler.ts
    └── product.handler.ts
```

### 6.3 모듈 조직

```
packages/{service}/src/
├── api/
│   ├── controllers/
│   ├── routes/
│   └── middleware/
├── domain/
│   ├── entities/
│   ├── types/
│   └── enums/
├── application/
│   ├── services/
│   ├── use-cases/
│   └── dtos/
├── infrastructure/
│   ├── repositories/
│   ├── clients/
│   └── mappers/
└── shared/
    ├── utils/
    ├── validators/
    └── constants/
```

---

## 7. 환경 변수 명명 규칙 (Environment Variables)

```
{SERVICE}_{MODULE}_{PROPERTY}
예: USER_SERVICE_DB_HOST, PRODUCT_API_KEY
```

**규칙**:
- 대문자 (UPPERCASE)
- 단어 구분: 언더스코어 (_)
- 서비스명 접두사 (필요시)

**예시**:
```env
# General
NODE_ENV=development
LOG_LEVEL=debug
PORT=8080

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=msa_template
DB_USER=postgres
DB_PASSWORD=password

# API Keys
GITHUB_API_KEY=xxx
STRIPE_API_KEY=xxx
SENDGRID_API_KEY=xxx

# Service URLs
USER_SERVICE_URL=http://localhost:8081
PRODUCT_SERVICE_URL=http://localhost:8082
ORDER_SERVICE_URL=http://localhost:8083

# Features
ENABLE_ANALYTICS=true
FEATURE_DARK_MODE=false
```

---

## 8. 깃 커밋 메시지 규칙 (Git Commit Message)

### 8.1 커밋 타입

```
{type}({scope}): {subject}

{body}

{footer}
```

**타입**:
- `feat`: 새로운 기능
- `fix`: 버그 수정
- `docs`: 문서 수정
- `style`: 코드 포매팅 (로직 변경 없음)
- `refactor`: 코드 재구조화
- `perf`: 성능 개선
- `test`: 테스트 추가/수정
- `chore`: 빌드, 의존성, 설정 변경

**규칙**:
- 타입 + 스코프는 소문자
- 주어는 명령형 (Imperative mood)
- 마침표 없음
- 한글/영문 혼용 가능

**예시**:
```
feat(user-service): Add email verification feature

Implement email verification during user registration.
- Send verification email with token
- Validate token on user confirmation
- Mark user as verified upon confirmation

Closes #123

---

fix(product-api): Fix price calculation bug

Handle edge case where discount exceeds original price.

Fixes #456

---

docs(README): Update service setup instructions

---

refactor(order-service): Extract payment logic to separate class

---

test(user-service): Add tests for password reset flow
```

---

## 9. 브랜치 명명 규칙 (Branch Naming)

```
{type}/{description}
예: feature/user-authentication, fix/product-price-bug
```

**타입**:
- `feature/`: 새로운 기능
- `fix/`: 버그 수정
- `refactor/`: 코드 재구조화
- `docs/`: 문서 작성
- `test/`: 테스트 추가
- `chore/`: 유지보수 작업

**규칙**:
- 소문자 (lowercase)
- 단어 구분: 하이픈 (-)
- 명확하고 간결한 설명

**예시**:
```
feature/user-authentication
feature/product-search-filter
feature/order-payment-integration
fix/product-price-calculation
fix/session-timeout-issue
refactor/api-client-structure
docs/service-api-documentation
test/user-service-integration
```

---

## 10. 체크리스트 (Checklist)

새로운 엔티티 추가 시 다음을 확인하세요:

- [ ] 서비스명: `web-{domain}-{framework}` 형식
- [ ] 패키지명: `@sample/web-{domain}-{framework}` 형식
- [ ] 포트: 808X 규칙 준수
- [ ] 엔티티 프리픽스: SERVICE_STANDARDS.md의 ENTITY_PREFIXES 등록
- [ ] API 엔드포인트: `/api/v1/{resource-plural}` 형식
- [ ] 데이터베이스 테이블: `{domain}_{entity}` 형식
- [ ] TypeScript 타입: PascalCase 사용
- [ ] 환경 변수: UPPERCASE + 언더스코어
- [ ] 깃 커밋: `{type}({scope}): {subject}` 형식
- [ ] 깃 브랜치: `{type}/{description}` 형식

---

## 참고 자료

- [SERVICE_STANDARDS.md](./SERVICE_STANDARDS.md) - 서비스 간 통신 표준
- [ARCHITECTURE.md](./ARCHITECTURE.md) - 아키텍처 문서
- [README.md](./README.md) - 프로젝트 개요
