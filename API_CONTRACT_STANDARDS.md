# API 계약 표준 (API Contract Standards)

> 마이크로서비스 간 API 계약을 표준화하여 일관성 있는 통신을 보장합니다.
> 모든 서비스는 이 표준을 준수해야 합니다.

## 1. API 요청 구조 (API Request Structure)

### 1.1 기본 Envelope 패턴

```typescript
interface ApiRequest<TPayload = unknown> {
  // API 정보
  version: '1.0'
  service: string                    // 요청하는 서비스명 (web-main, web-portal)
  operation: string                  // 작업명 (getUser, createOrder)

  // 요청 컨텍스트
  context: RequestContext

  // 실제 데이터
  payload: TPayload

  // 선택적 메타데이터
  metadata?: Record<string, unknown>
}

interface RequestContext {
  requestId: string                  // req_v1_... (고유 요청 ID)
  traceId: string                    // W3C Trace Context (32-char hex)
  spanId: string                     // W3C Span ID (16-char hex)
  userId?: string                    // usr_v1_... (인증된 사용자, 선택)
  timestamp: number                  // Unix milliseconds
  source: string                     // 요청 출처 (web-main, api-client)
  correlationId?: string             // 연관 요청 ID (분산 추적)
}
```

### 1.2 요청 예시

**사용자 조회 요청**:
```typescript
{
  "version": "1.0",
  "service": "web-portal",
  "operation": "getUser",
  "context": {
    "requestId": "req_v1_a1b2c3d4_f6e5d4c3",
    "traceId": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01",
    "spanId": "00f067aa0ba902b7",
    "userId": "usr_v1_a1b2c3d4_f6e5d4c3",
    "timestamp": 1700000000000,
    "source": "web-main",
    "correlationId": "corr_v1_xyz789abc"
  },
  "payload": {
    "userId": "usr_v1_a1b2c3d4_f6e5d4c3"
  },
  "metadata": {
    "userAgent": "Mozilla/5.0...",
    "ipAddress": "192.168.1.100"
  }
}
```

**주문 생성 요청**:
```typescript
{
  "version": "1.0",
  "service": "web-main",
  "operation": "createOrder",
  "context": {
    "requestId": "req_v1_b2c3d4e5_g7h8i9j0",
    "traceId": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b8-01",
    "spanId": "00f067aa0ba902b8",
    "userId": "usr_v1_a1b2c3d4_f6e5d4c3",
    "timestamp": 1700000000000,
    "source": "web-main"
  },
  "payload": {
    "userId": "usr_v1_a1b2c3d4_f6e5d4c3",
    "items": [
      {
        "productId": "prd_v1_b2c3d4e5_g7h8i9j0",
        "quantity": 2,
        "price": 29999
      }
    ],
    "shippingAddress": {
      "street": "123 Main St",
      "city": "Seoul",
      "postalCode": "12345"
    }
  }
}
```

---

## 2. API 응답 구조 (API Response Structure)

### 2.1 기본 Envelope 패턴

```typescript
interface ApiResponse<TData = unknown> {
  // 응답 상태
  success: boolean                   // true/false
  code: string                       // SUCCESS, BAD_REQUEST, INTERNAL_ERROR 등
  message: string                    // 사용자 친화적 메시지

  // 응답 컨텍스트
  context: {
    requestId: string                // 원본 요청 ID
    responseId: string               // res_v1_... (응답 ID)
    timestamp: number                // 응답 시간
    processingTime: number           // 처리 시간 (ms)
  }

  // 응답 데이터 (성공 시)
  data?: TData

  // 에러 정보 (실패 시)
  errors?: ApiError[]

  // 경고 정보
  warnings?: ApiWarning[]

  // 페이징 정보 (목록 조회 시)
  pagination?: PaginationInfo
}

interface ApiError {
  code: string                       // 에러 코드
  message: string                    // 에러 메시지
  field?: string                     // 필드명 (검증 에러)
  value?: unknown                    // 실제 값
  context?: Record<string, unknown>  // 추가 컨텍스트
}

interface ApiWarning {
  code: string
  message: string
  context?: Record<string, unknown>
}

interface PaginationInfo {
  page: number                       // 현재 페이지 (1부터 시작)
  pageSize: number                   // 페이지 당 아이템 수
  total: number                      // 전체 아이템 수
  totalPages: number                 // 전체 페이지 수
  hasNextPage: boolean               // 다음 페이지 여부
  hasPreviousPage: boolean           // 이전 페이지 여부
}
```

### 2.2 응답 예시

**성공 응답 - 사용자 조회**:
```typescript
{
  "success": true,
  "code": "SUCCESS",
  "message": "User retrieved successfully",
  "context": {
    "requestId": "req_v1_a1b2c3d4_f6e5d4c3",
    "responseId": "res_v1_c3d4e5f6_h8i9j0k1",
    "timestamp": 1700000000000,
    "processingTime": 45
  },
  "data": {
    "id": "usr_v1_a1b2c3d4_f6e5d4c3",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "isActive": true,
    "createdAt": 1699999999000
  }
}
```

**성공 응답 - 목록 조회 (페이징)**:
```typescript
{
  "success": true,
  "code": "SUCCESS",
  "message": "Users retrieved successfully",
  "context": {
    "requestId": "req_v1_a1b2c3d4_f6e5d4c3",
    "responseId": "res_v1_c3d4e5f6_h8i9j0k1",
    "timestamp": 1700000000000,
    "processingTime": 78
  },
  "data": [
    {
      "id": "usr_v1_a1b2c3d4_f6e5d4c3",
      "email": "user1@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "createdAt": 1699999999000
    },
    {
      "id": "usr_v1_b2c3d4e5_g7h8i9j0",
      "email": "user2@example.com",
      "firstName": "Jane",
      "lastName": "Smith",
      "createdAt": 1699999998000
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 100,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

**실패 응답 - 검증 에러**:
```typescript
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Input validation failed",
  "context": {
    "requestId": "req_v1_a1b2c3d4_f6e5d4c3",
    "responseId": "res_v1_c3d4e5f6_h8i9j0k1",
    "timestamp": 1700000000000,
    "processingTime": 12
  },
  "errors": [
    {
      "code": "INVALID_EMAIL",
      "message": "Email format is invalid",
      "field": "email",
      "value": "invalid-email"
    },
    {
      "code": "INVALID_PASSWORD",
      "message": "Password must be at least 8 characters",
      "field": "password",
      "value": "short"
    }
  ]
}
```

**실패 응답 - 서버 에러**:
```typescript
{
  "success": false,
  "code": "INTERNAL_ERROR",
  "message": "An unexpected error occurred",
  "context": {
    "requestId": "req_v1_a1b2c3d4_f6e5d4c3",
    "responseId": "res_v1_c3d4e5f6_h8i9j0k1",
    "timestamp": 1700000000000,
    "processingTime": 234
  },
  "errors": [
    {
      "code": "DATABASE_ERROR",
      "message": "Failed to query database",
      "context": {
        "query": "SELECT * FROM users WHERE id = ?",
        "dbError": "Connection timeout"
      }
    }
  ]
}
```

---

## 3. HTTP 상태 코드 매핑 (HTTP Status Code Mapping)

### 3.1 성공 (2xx)

```
200 OK
├─ SUCCESS
├─ GET /api/v1/users/{id}
└─ 정상적인 성공 응답

201 CREATED
├─ CREATED
├─ POST /api/v1/users
└─ 새로운 리소스 생성 성공
```

### 3.2 클라이언트 에러 (4xx)

```
400 Bad Request
├─ BAD_REQUEST
├─ VALIDATION_ERROR
└─ 잘못된 요청 형식 또는 데이터

401 Unauthorized
├─ UNAUTHORIZED
├─ AUTH_FAILED
└─ 인증 실패

403 Forbidden
├─ FORBIDDEN
├─ PERMISSION_DENIED
└─ 권한 없음

404 Not Found
├─ NOT_FOUND
├─ RESOURCE_NOT_FOUND
└─ 리소스 없음

409 Conflict
├─ CONFLICT
├─ DUPLICATE_RESOURCE
└─ 리소스 충돌 (이미 존재 등)

422 Unprocessable Entity
├─ VALIDATION_ERROR
├─ INVALID_STATE_TRANSITION
└─ 비즈니스 로직 검증 실패
```

### 3.3 서버 에러 (5xx)

```
500 Internal Server Error
├─ INTERNAL_ERROR
├─ DATABASE_ERROR
├─ EXTERNAL_SERVICE_ERROR
└─ 예기치 않은 서버 에러

503 Service Unavailable
├─ SERVICE_UNAVAILABLE
├─ CIRCUIT_BREAKER_OPEN
└─ 서비스 이용 불가

504 Gateway Timeout
├─ TIMEOUT
├─ REQUEST_TIMEOUT
└─ 요청 시간 초과
```

---

## 4. 에러 코드 표준 (Error Code Standards)

### 4.1 에러 코드 목록

| 코드 | HTTP 상태 | 설명 | 예시 |
|------|----------|------|------|
| `SUCCESS` | 200 | 성공 | 정상 응답 |
| `CREATED` | 201 | 생성됨 | 리소스 생성 |
| `BAD_REQUEST` | 400 | 잘못된 요청 | 형식 오류 |
| `UNAUTHORIZED` | 401 | 인증 필요 | 토큰 없음 |
| `FORBIDDEN` | 403 | 접근 불가 | 권한 없음 |
| `NOT_FOUND` | 404 | 찾지 못함 | 리소스 없음 |
| `CONFLICT` | 409 | 충돌 | 중복된 이메일 |
| `VALIDATION_ERROR` | 422 | 검증 실패 | 필드 검증 오류 |
| `INTERNAL_ERROR` | 500 | 서버 에러 | 예외 발생 |
| `SERVICE_UNAVAILABLE` | 503 | 서비스 불가 | 다운됨 |
| `TIMEOUT` | 504 | 시간 초과 | 응답 없음 |

### 4.2 비즈니스 에러 코드

```typescript
// 사용자 관련
USER_NOT_FOUND = 'USER_NOT_FOUND'
INVALID_EMAIL = 'INVALID_EMAIL'
INVALID_PASSWORD = 'INVALID_PASSWORD'
USER_ALREADY_EXISTS = 'USER_ALREADY_EXISTS'
EMAIL_NOT_VERIFIED = 'EMAIL_NOT_VERIFIED'

// 주문 관련
ORDER_NOT_FOUND = 'ORDER_NOT_FOUND'
INSUFFICIENT_FUNDS = 'INSUFFICIENT_FUNDS'
INVENTORY_SHORTAGE = 'INVENTORY_SHORTAGE'
INVALID_ORDER_STATUS = 'INVALID_ORDER_STATUS'
CANNOT_CANCEL_ORDER = 'CANNOT_CANCEL_ORDER'

// 인증 관련
TOKEN_INVALID = 'TOKEN_INVALID'
TOKEN_EXPIRED = 'TOKEN_EXPIRED'
REFRESH_TOKEN_EXPIRED = 'REFRESH_TOKEN_EXPIRED'
INSUFFICIENT_PERMISSION = 'INSUFFICIENT_PERMISSION'

// 상품 관련
PRODUCT_NOT_FOUND = 'PRODUCT_NOT_FOUND'
PRODUCT_INACTIVE = 'PRODUCT_INACTIVE'
PRICE_MISMATCH = 'PRICE_MISMATCH'

// 서비스 관련
EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR'
CIRCUIT_BREAKER_OPEN = 'CIRCUIT_BREAKER_OPEN'
REQUEST_TIMEOUT = 'REQUEST_TIMEOUT'
RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED'
```

---

## 5. 계약 정의 (Contract Definition)

### 5.1 Zod 기반 스키마

```typescript
import { z } from 'zod'

// ============ User Service ============

// 요청 스키마
export const CreateUserRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
})

export const UpdateUserRequestSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional(),
})

// 응답 스키마
export const UserResponseSchema = z.object({
  id: z.string().startsWith('usr_'),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  isActive: z.boolean(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export const UserListResponseSchema = z.object({
  success: z.boolean(),
  code: z.literal('SUCCESS'),
  data: z.array(UserResponseSchema),
  pagination: z.object({
    page: z.number(),
    pageSize: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
})

// 타입 추론
export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>
export type UpdateUserRequest = z.infer<typeof UpdateUserRequestSchema>
export type UserResponse = z.infer<typeof UserResponseSchema>

// ============ Product Service ============

export const ProductRequestSchema = z.object({
  name: z.string().min(1).max(255),
  price: z.number().positive(),
  description: z.string().optional(),
  categoryId: z.string().startsWith('cat_').optional(),
  stockCount: z.number().nonnegative(),
})

export const ProductResponseSchema = z.object({
  id: z.string().startsWith('prd_'),
  name: z.string(),
  price: z.number(),
  description: z.string().optional(),
  categoryId: z.string().optional(),
  stockCount: z.number(),
  isPublished: z.boolean(),
  createdAt: z.number(),
})

export type ProductRequest = z.infer<typeof ProductRequestSchema>
export type ProductResponse = z.infer<typeof ProductResponseSchema>

// ============ Order Service ============

export const CreateOrderRequestSchema = z.object({
  userId: z.string().startsWith('usr_'),
  items: z.array(
    z.object({
      productId: z.string().startsWith('prd_'),
      quantity: z.number().positive().int(),
      price: z.number().positive(),
    })
  ),
  shippingAddress: z.object({
    street: z.string(),
    city: z.string(),
    postalCode: z.string(),
    country: z.string().default('KR'),
  }),
  paymentMethod: z.enum(['CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER']),
})

export const OrderResponseSchema = z.object({
  id: z.string().startsWith('ord_'),
  userId: z.string().startsWith('usr_'),
  orderNumber: z.string(),
  totalAmount: z.number(),
  status: z.enum(['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  items: z.array(
    z.object({
      productId: z.string().startsWith('prd_'),
      quantity: z.number(),
      price: z.number(),
    })
  ),
  shippingAddress: z.object({
    street: z.string(),
    city: z.string(),
    postalCode: z.string(),
    country: z.string(),
  }),
  createdAt: z.number(),
  updatedAt: z.number(),
})

export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>
export type OrderResponse = z.infer<typeof OrderResponseSchema>
```

### 5.2 서비스 계약 정의

```typescript
// packages/shared-types/src/service-contracts.ts

export namespace UserServiceContract {
  // Endpoints 메타데이터
  export const endpoints = {
    getUser: {
      method: 'GET',
      path: '/api/v1/users/:userId',
      timeout: 5000,
      retries: 3,
      circuit_breaker_threshold: 5,
    },
    listUsers: {
      method: 'GET',
      path: '/api/v1/users',
      timeout: 10000,
      retries: 2,
    },
    createUser: {
      method: 'POST',
      path: '/api/v1/users',
      timeout: 5000,
      retries: 1,
    },
    updateUser: {
      method: 'PATCH',
      path: '/api/v1/users/:userId',
      timeout: 5000,
      retries: 1,
    },
    deleteUser: {
      method: 'DELETE',
      path: '/api/v1/users/:userId',
      timeout: 5000,
      retries: 0,
    },
  }

  // 요청/응답 스키마
  export const schemas = {
    getUserRequest: z.object({
      userId: z.string().startsWith('usr_'),
    }),
    getUserResponse: UserResponseSchema,
    listUsersRequest: z.object({
      page: z.number().default(1),
      pageSize: z.number().default(20),
      sort: z.string().optional(),
      filter: z.record(z.string()).optional(),
    }),
    createUserRequest: CreateUserRequestSchema,
    updateUserRequest: UpdateUserRequestSchema,
  }
}

export namespace OrderServiceContract {
  export const endpoints = {
    createOrder: {
      method: 'POST',
      path: '/api/v1/orders',
      timeout: 10000,
      retries: 2,
    },
    getOrder: {
      method: 'GET',
      path: '/api/v1/orders/:orderId',
      timeout: 5000,
      retries: 3,
    },
    listOrders: {
      method: 'GET',
      path: '/api/v1/orders',
      timeout: 10000,
      retries: 2,
    },
    cancelOrder: {
      method: 'POST',
      path: '/api/v1/orders/:orderId/cancel',
      timeout: 5000,
      retries: 1,
    },
  }

  export const schemas = {
    createOrderRequest: CreateOrderRequestSchema,
    createOrderResponse: OrderResponseSchema,
    getOrderRequest: z.object({
      orderId: z.string().startsWith('ord_'),
    }),
    listOrdersRequest: z.object({
      userId: z.string().startsWith('usr_').optional(),
      status: z.string().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(20),
    }),
  }
}
```

---

## 6. 페이징 표준 (Pagination Standard)

### 6.1 요청 파라미터

```typescript
interface PaginationRequest {
  page?: number              // 페이지 번호 (1부터 시작, 기본값: 1)
  pageSize?: number          // 페이지 당 아이템 수 (기본값: 20, 최대: 100)
  sort?: string              // 정렬 필드 (format: "field" 또는 "-field" for desc)
  search?: string            // 검색어 (전체 텍스트 검색)
  [key: string]: any         // 필터 필드들
}
```

### 6.2 응답 구조

```typescript
interface PaginatedResponse<T> {
  success: true
  data: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
  context: ResponseContext
}
```

### 6.3 사용 예시

**요청**:
```
GET /api/v1/users?page=2&pageSize=10&sort=-createdAt&status=active
```

**응답**:
```typescript
{
  "success": true,
  "code": "SUCCESS",
  "data": [
    { "id": "usr_v1_...", "name": "John", "status": "active", "createdAt": 1700000000000 },
    { "id": "usr_v1_...", "name": "Jane", "status": "active", "createdAt": 1699999999000 }
  ],
  "pagination": {
    "page": 2,
    "pageSize": 10,
    "total": 150,
    "totalPages": 15,
    "hasNextPage": true,
    "hasPreviousPage": true
  }
}
```

---

## 7. 필터링 표준 (Filtering Standard)

### 7.1 필터 문법

```
// 동등 필터
GET /api/v1/users?status=active
GET /api/v1/orders?orderType=online

// 범위 필터
GET /api/v1/products?priceMin=100&priceMax=1000
GET /api/v1/orders?createdAtMin=2024-01-01&createdAtMax=2024-12-31

// 목록 필터
GET /api/v1/orders?status=pending,confirmed,shipped

// 부분 일치 필터
GET /api/v1/users?emailLike=%gmail%
GET /api/v1/products?nameLike=%laptop%

// 존재 여부 필터
GET /api/v1/users?hasVerifiedEmail=true

// NOT 필터
GET /api/v1/users?status!=inactive
```

### 7.2 필터 구현 (TypeScript)

```typescript
interface FilterOptions {
  // 동등
  [key: string]: string | number | boolean

  // 범위
  [key + 'Min']: number | Date
  [key + 'Max']: number | Date

  // 목록
  [key]: string[]  // "value1,value2"로 전달받음

  // 부분 일치
  [key + 'Like']: string

  // 존재 여부
  [key + 'Exists']: boolean

  // NOT
  [key + '!=']: string | number
}

// 필터 파싱 함수
function parseFilters(query: Record<string, any>): FilterOptions {
  const filters: FilterOptions = {}

  Object.entries(query).forEach(([key, value]) => {
    if (key === 'page' || key === 'pageSize' || key === 'sort' || key === 'search') {
      return // 페이징/정렬 파라미터 제외
    }

    // 필터 파싱 로직
    if (value && typeof value === 'string') {
      if (key.endsWith('Min') || key.endsWith('Max')) {
        filters[key] = Number(value) || new Date(value)
      } else if (key.includes('Like')) {
        filters[key] = value // LIKE 패턴
      } else if (value.includes(',')) {
        filters[key] = value.split(',') // IN 필터
      } else {
        filters[key] = value
      }
    }
  })

  return filters
}
```

---

## 8. 정렬 표준 (Sorting Standard)

### 8.1 정렬 문법

```
// 단일 필드 정렬
GET /api/v1/users?sort=name              // 오름차순
GET /api/v1/users?sort=-name             // 내림차순

// 다중 필드 정렬
GET /api/v1/users?sort=createdAt,-name   // createdAt 오름차순, name 내림차순

// 기본 정렬
GET /api/v1/users                        // 기본 정렬 (보통 -createdAt)
```

### 8.2 정렬 구현

```typescript
interface SortOption {
  field: string
  direction: 'ASC' | 'DESC'
}

function parseSortOptions(sortParam?: string): SortOption[] {
  if (!sortParam) {
    return [{ field: 'createdAt', direction: 'DESC' }] // 기본값
  }

  return sortParam.split(',').map((field) => {
    const isDesc = field.startsWith('-')
    const fieldName = isDesc ? field.substring(1) : field

    return {
      field: fieldName,
      direction: isDesc ? 'DESC' : 'ASC',
    }
  })
}

// 사용 예
const sortOptions = parseSortOptions('createdAt,-name')
// [
//   { field: 'createdAt', direction: 'ASC' },
//   { field: 'name', direction: 'DESC' }
// ]
```

---

## 9. API 클라이언트 구현 (API Client Implementation)

### 9.1 타입 안전 클라이언트

```typescript
// packages/shared-types/src/api-client.ts

export class ApiClient {
  constructor(
    private baseUrl: string,
    private serviceName: string,
    private defaultTimeout: number = 5000
  ) {}

  async request<TResponse>(
    operation: string,
    method: string,
    path: string,
    payload?: unknown,
    context?: Partial<RequestContext>
  ): Promise<ApiResponse<TResponse>> {
    // 요청 컨텍스트 생성
    const requestContext = createRequestContext(this.serviceName, undefined, context)

    // 요청 Envelope 생성
    const request: ApiRequest = {
      version: '1.0',
      service: this.serviceName,
      operation,
      context: requestContext,
      payload: payload || {},
    }

    try {
      // HTTP 요청
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...contextToHeaders(requestContext),
        },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(this.defaultTimeout),
      })

      const data = await response.json() as ApiResponse<TResponse>

      if (!response.ok) {
        throw new ApiError(data.code, data.message, data.errors)
      }

      return data
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }

      throw new ApiError('INTERNAL_ERROR', 'Failed to complete request')
    }
  }

  // CRUD 헬퍼 메서드
  async get<T>(operation: string, path: string): Promise<ApiResponse<T>> {
    return this.request<T>(operation, 'GET', path)
  }

  async post<T>(operation: string, path: string, payload: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(operation, 'POST', path, payload)
  }

  async put<T>(operation: string, path: string, payload: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(operation, 'PUT', path, payload)
  }

  async patch<T>(operation: string, path: string, payload: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(operation, 'PATCH', path, payload)
  }

  async delete<T>(operation: string, path: string): Promise<ApiResponse<T>> {
    return this.request<T>(operation, 'DELETE', path)
  }
}

// 에러 클래스
export class ApiError extends Error {
  constructor(
    public code: string,
    public message: string,
    public errors?: ApiError[]
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
```

### 9.2 클라이언트 사용 예

```typescript
// 클라이언트 초기화
const userServiceClient = new ApiClient(
  'http://localhost:8081',
  'web-main'
)

// 사용자 조회
const userResponse = await userServiceClient.get<UserResponse>(
  'getUser',
  '/api/v1/users/usr_v1_a1b2c3d4_f6e5d4c3'
)

if (userResponse.success) {
  console.log(userResponse.data)
} else {
  console.error(userResponse.errors)
}

// 사용자 생성
const createResponse = await userServiceClient.post<UserResponse>(
  'createUser',
  '/api/v1/users',
  {
    email: 'user@example.com',
    password: 'password123',
    firstName: 'John',
    lastName: 'Doe',
  }
)

// 사용자 수정
const updateResponse = await userServiceClient.patch<UserResponse>(
  'updateUser',
  '/api/v1/users/usr_v1_a1b2c3d4_f6e5d4c3',
  {
    firstName: 'Johnny',
  }
)

// 사용자 삭제
await userServiceClient.delete(
  'deleteUser',
  '/api/v1/users/usr_v1_a1b2c3d4_f6e5d4c3'
)
```

---

## 10. 체크리스트 (Checklist)

새로운 API 엔드포인트 추가 시:

- [ ] Envelope 패턴 준수 (version, service, operation, context, payload)
- [ ] Zod 스키마 정의 (요청, 응답)
- [ ] 에러 코드 정의 (SERVICE_STANDARDS.md에서 선택 또는 신규 추가)
- [ ] HTTP 상태 코드 매핑 확인
- [ ] API 문서 작성 (위의 구조 참고)
- [ ] 테스트 케이스 작성 (성공, 실패, 검증 에러 등)
- [ ] Circuit Breaker 설정 (timeout, retries, threshold)
- [ ] 페이징/필터링 지원 (해당하는 경우)
- [ ] 서비스 계약 등록 (ServiceContract 정의)

---

## 참고 자료

- [SERVICE_STANDARDS.md](./SERVICE_STANDARDS.md) - 서비스 표준
- [NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md) - 명명 규칙
- [ARCHITECTURE.md](./ARCHITECTURE.md) - 아키텍처
- [README.md](./README.md) - 프로젝트 개요
