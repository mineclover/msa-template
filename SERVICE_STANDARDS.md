# 서비스 간 통신 표준 (Service Communication Standards)

## 목차

1. [식별자 정의](#식별자-정의)
2. [요청/응답 구조](#요청응답-구조)
3. [API 계약 (Contract)](#api-계약-contract)
4. [메타데이터 관리](#메타데이터-관리)
5. [에러 처리](#에러-처리)
6. [보안 및 인증](#보안-및-인증)
7. [성능 및 타임아웃](#성능-및-타임아웃)
8. [추적 및 로깅](#추적-및-로깅)

---

## 식별자 정의

### 1. 엔티티 ID 규칙

모든 엔티티는 **프리픽스_UUID** 형식을 사용합니다.

```typescript
// packages/shared-types/src/identifiers.ts
import { randomUUID } from 'crypto'

/**
 * 서비스별 엔티티 타입과 프리픽스
 */
export const ENTITY_PREFIXES = {
  // User 서비스 (web-portal)
  user: 'usr',           // 사용자
  role: 'rol',           // 역할
  permission: 'perm',    // 권한

  // Product 서비스 (web-integration-astro)
  product: 'prd',        // 상품
  category: 'cat',       // 카테고리
  inventory: 'inv',      // 재고

  // Order 서비스 (future)
  order: 'ord',          // 주문
  orderItem: 'oit',      // 주문 항목
  payment: 'pmt',        // 결제

  // Analytics 서비스 (future)
  analytics: 'ana',      // 분석
  event: 'evt',          // 이벤트
  metric: 'mtr',         // 메트릭

  // System
  request: 'req',        // 요청 (추적용)
  session: 'ses',        // 세션
  batch: 'btc',          // 배치 작업
} as const

export type EntityType = keyof typeof ENTITY_PREFIXES

/**
 * ID 생성 함수
 * @param type 엔티티 타입
 * @param version ID 버전 (선택사항, 기본값: 1)
 */
export function generateId(type: EntityType, version: 'v1' = 'v1'): string {
  const prefix = ENTITY_PREFIXES[type]
  const timestamp = Date.now().toString(36)  // Base36 인코딩
  const uuid = randomUUID().replace(/-/g, '').slice(0, 8)
  return `${prefix}_${version}_${timestamp}_${uuid}`
}

/**
 * 예시
 * usr_v1_abcd1234_a1b2c3d4
 * prd_v1_abcd1234_f6e5d4c3
 * req_v1_abcd1234_12345678
 */

/**
 * ID 파싱
 */
export interface ParsedId {
  prefix: string
  version: string
  timestamp: number
  uuid: string
}

export function parseId(id: string): ParsedId | null {
  const match = id.match(/^([a-z]+)_([v\d]+)_([a-z0-9]+)_([a-z0-9]+)$/)
  if (!match) return null

  return {
    prefix: match[1],
    version: match[2],
    timestamp: parseInt(match[3], 36),
    uuid: match[4],
  }
}

/**
 * ID 검증
 */
export function isValidId(id: string, expectedType: EntityType): boolean {
  const parsed = parseId(id)
  if (!parsed) return false
  return parsed.prefix === ENTITY_PREFIXES[expectedType]
}
```

### 2. 요청 ID (Request Tracing)

모든 요청은 고유한 Request ID를 가져야 합니다.

```typescript
// packages/shared-types/src/request-tracking.ts

/**
 * 요청 추적 컨텍스트
 */
export interface RequestContext {
  requestId: string          // req_v1_... 형식
  traceId: string            // 분산 추적 ID (OpenTelemetry)
  spanId: string             // 현재 스팬 ID
  parentSpanId?: string      // 부모 스팬 ID
  userId?: string            // 요청 사용자 ID
  timestamp: number          // 요청 시작 시간 (ms)
  source: string             // 요청 발신처 (web-main, web-portal, ...)
  correlationId?: string     // 비즈니스 상관관계 ID
}

/**
 * 요청 컨텍스트 생성
 */
export function createRequestContext(
  source: string,
  userId?: string,
  parentContext?: RequestContext
): RequestContext {
  const timestamp = Date.now()

  return {
    requestId: generateId('request'),
    traceId: parentContext?.traceId || generateTraceId(),
    spanId: generateSpanId(),
    parentSpanId: parentContext?.spanId,
    userId,
    timestamp,
    source,
  }
}

/**
 * W3C Trace Context 기반 ID 생성
 */
function generateTraceId(): string {
  return randomUUID().replace(/-/g, '')
}

function generateSpanId(): string {
  return Math.random().toString(16).slice(2, 18)
}

/**
 * Baggage - 요청 컨텍스트를 헤더로 전달
 */
export function contextToHeaders(context: RequestContext): Record<string, string> {
  return {
    'x-request-id': context.requestId,
    'x-trace-id': context.traceId,
    'x-span-id': context.spanId,
    ...(context.parentSpanId && { 'x-parent-span-id': context.parentSpanId }),
    ...(context.userId && { 'x-user-id': context.userId }),
    'x-source': context.source,
    'traceparent': `00-${context.traceId}-${context.spanId}-01`,
    ...(context.correlationId && { 'x-correlation-id': context.correlationId }),
  }
}

/**
 * 헤더에서 컨텍스트 복원
 */
export function headersToContext(
  headers: Record<string, string>,
  source: string
): RequestContext {
  return {
    requestId: headers['x-request-id'] || generateId('request'),
    traceId: headers['x-trace-id'] || generateTraceId(),
    spanId: headers['x-span-id'] || generateSpanId(),
    parentSpanId: headers['x-parent-span-id'],
    userId: headers['x-user-id'],
    timestamp: Date.now(),
    source,
    correlationId: headers['x-correlation-id'],
  }
}
```

---

## 요청/응답 구조

### 1. HTTP API 요청 형식

```typescript
// packages/shared-types/src/api-contract.ts

/**
 * 모든 API 요청의 표준 Envelope
 */
export interface ApiRequest<TPayload = unknown> {
  // 메타데이터
  version: '1.0'              // API 버전
  service: string             // 발신 서비스 (web-main, web-portal, ...)
  operation: string           // 작업명 (getUserById, createProduct, ...)
  context: RequestContext     // 추적 정보

  // 페이로드
  payload: TPayload           // 실제 데이터

  // 선택사항
  metadata?: Record<string, unknown>  // 추가 메타데이터
  timeout?: number            // 요청 타임아웃 (ms)
}

/**
 * 예시
 */
const exampleRequest: ApiRequest<{ userId: string }> = {
  version: '1.0',
  service: 'web-main',
  operation: 'getUserById',
  context: {
    requestId: 'req_v1_abcd1234_a1b2c3d4',
    traceId: '...',
    spanId: '...',
    timestamp: Date.now(),
    source: 'web-main',
    userId: 'usr_v1_...',
  },
  payload: {
    userId: 'usr_v1_abcd1234_f6e5d4c3',
  },
}
```

### 2. HTTP API 응답 형식

```typescript
/**
 * 모든 API 응답의 표준 Envelope
 */
export interface ApiResponse<TData = unknown> {
  // 응답 상태
  success: boolean
  code: string                // HTTP 코드가 아닌 비즈니스 코드 (SUCCESS, NOT_FOUND, ...)
  message: string             // 사람이 읽을 수 있는 메시지

  // 메타데이터
  context: {
    requestId: string         // 요청과 동일한 ID
    responseId: string        // 응답 ID
    timestamp: number
    processingTime: number    // 처리 시간 (ms)
  }

  // 데이터
  data?: TData
  errors?: ApiError[]         // 에러 배열
  warnings?: string[]         // 경고

  // 페이지네이션 (list 요청)
  pagination?: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

export interface ApiError {
  code: string                // 에러 코드
  message: string             // 에러 메시지
  field?: string              // 필드명 (검증 에러)
  details?: Record<string, unknown>  // 상세 정보
}

/**
 * 예시 - 성공
 */
const successResponse: ApiResponse<{ user: any }> = {
  success: true,
  code: 'SUCCESS',
  message: 'User retrieved successfully',
  context: {
    requestId: 'req_v1_abcd1234_a1b2c3d4',
    responseId: 'res_v1_abcd1234_x1y2z3w4',
    timestamp: Date.now(),
    processingTime: 45,
  },
  data: {
    user: {
      id: 'usr_v1_...',
      name: 'John Doe',
    },
  },
}

/**
 * 예시 - 실패
 */
const errorResponse: ApiResponse = {
  success: false,
  code: 'NOT_FOUND',
  message: 'User not found',
  context: {
    requestId: 'req_v1_abcd1234_a1b2c3d4',
    responseId: 'res_v1_abcd1234_x1y2z3w4',
    timestamp: Date.now(),
    processingTime: 12,
  },
  errors: [
    {
      code: 'USER_NOT_FOUND',
      message: 'The requested user does not exist',
      field: 'userId',
    },
  ],
}
```

---

## API 계약 (Contract)

### 1. 서비스 간 API 정의

```typescript
// packages/shared-types/src/contracts/user-service-contract.ts

/**
 * User 서비스 API 계약
 */
export namespace UserServiceContract {
  // ===== 요청 타입 =====
  export interface GetUserRequest {
    userId: string  // usr_v1_...
  }

  export interface CreateUserRequest {
    email: string
    name: string
    role: 'admin' | 'user' | 'viewer'
  }

  export interface UpdateUserRequest {
    userId: string
    email?: string
    name?: string
    role?: string
  }

  // ===== 응답 타입 =====
  export interface UserResponse {
    id: string  // usr_v1_...
    email: string
    name: string
    role: string
    createdAt: Date
    updatedAt: Date
    status: 'active' | 'inactive' | 'suspended'
  }

  export interface ListUsersRequest {
    page: number
    pageSize: number
    filter?: {
      role?: string
      status?: string
      search?: string
    }
  }

  export interface ListUsersResponse {
    users: UserResponse[]
    total: number
    page: number
    pageSize: number
  }

  // ===== 엔드포인트 정의 =====
  export const endpoints = {
    getUser: {
      method: 'GET',
      path: '/api/v1/users/:userId',
      timeout: 5000,
      retries: 3,
    },
    createUser: {
      method: 'POST',
      path: '/api/v1/users',
      timeout: 10000,
      retries: 1,
    },
    updateUser: {
      method: 'PUT',
      path: '/api/v1/users/:userId',
      timeout: 10000,
      retries: 1,
    },
    listUsers: {
      method: 'GET',
      path: '/api/v1/users',
      timeout: 5000,
      retries: 3,
    },
  } as const
}
```

### 2. API 클라이언트 자동 생성

```typescript
// packages/web-main/src/services/user-service-client.ts

/**
 * User 서비스 클라이언트
 * 계약 기반 자동 생성
 */
export class UserServiceClient {
  constructor(private baseUrl: string) {}

  /**
   * 사용자 조회
   */
  async getUser(
    request: UserServiceContract.GetUserRequest,
    context: RequestContext
  ): Promise<UserServiceContract.UserResponse> {
    const endpoint = UserServiceContract.endpoints.getUser
    const url = `${this.baseUrl}${endpoint.path.replace(':userId', request.userId)}`

    const response = await this.fetch<UserServiceContract.UserResponse>(
      url,
      'GET',
      undefined,
      context,
      endpoint.timeout,
      endpoint.retries
    )

    return response
  }

  /**
   * 사용자 생성
   */
  async createUser(
    request: UserServiceContract.CreateUserRequest,
    context: RequestContext
  ): Promise<UserServiceContract.UserResponse> {
    const endpoint = UserServiceContract.endpoints.createUser
    const url = `${this.baseUrl}${endpoint.path}`

    const response = await this.fetch<UserServiceContract.UserResponse>(
      url,
      'POST',
      request,
      context,
      endpoint.timeout,
      endpoint.retries
    )

    return response
  }

  /**
   * 내부 fetch 구현
   */
  private async fetch<T>(
    url: string,
    method: string,
    body: unknown,
    context: RequestContext,
    timeout: number,
    retries: number
  ): Promise<T> {
    let lastError: Error | null = null

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), timeout)

        const response = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            ...contextToHeaders(context),
          },
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const data = await response.json()
        return data.data as T
      } catch (error) {
        lastError = error as Error

        if (attempt < retries) {
          // Exponential backoff
          await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 100))
        }
      }
    }

    throw lastError || new Error('Request failed')
  }
}
```

---

## 메타데이터 관리

### 1. 서비스 메타데이터 레지스트리

```typescript
// packages/shared-types/src/service-registry.ts

/**
 * 서비스 정보
 */
export interface ServiceInfo {
  id: string                  // 서비스 식별자 (web-main, web-portal, ...)
  name: string               // 표시명
  version: string            // Semantic Versioning (1.0.0)
  baseUrl: string            // 기본 URL
  status: 'healthy' | 'degraded' | 'unhealthy'
  endpoints: ServiceEndpoint[]
  healthCheckUrl: string     // Health check 엔드포인트
  lastHealthCheck: number    // 마지막 health check 시간
}

export interface ServiceEndpoint {
  name: string
  method: string
  path: string
  description?: string
  requiredRoles?: string[]   // 필요한 역할
  timeout: number
  retries: number
}

/**
 * 서비스 레지스트리
 */
export class ServiceRegistry {
  private services: Map<string, ServiceInfo> = new Map()

  /**
   * 서비스 등록
   */
  register(service: ServiceInfo): void {
    this.services.set(service.id, service)
  }

  /**
   * 서비스 조회
   */
  get(serviceId: string): ServiceInfo | null {
    return this.services.get(serviceId) || null
  }

  /**
   * 모든 서비스 조회
   */
  getAll(): ServiceInfo[] {
    return Array.from(this.services.values())
  }

  /**
   * 건강한 서비스만 조회
   */
  getHealthy(): ServiceInfo[] {
    return this.getAll().filter(s => s.status === 'healthy')
  }

  /**
   * 서비스 URL 생성
   */
  getServiceUrl(serviceId: string, path: string): string | null {
    const service = this.get(serviceId)
    if (!service) return null
    return `${service.baseUrl}${path}`
  }
}
```

### 2. 에빅스 헬스 체크

각 서비스는 표준 health check 엔드포인트를 제공해야 합니다.

```typescript
// packages/web-main/src/pages/api/health.ts

interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy'
  service: {
    name: string
    version: string
    uptime: number          // ms
  }
  dependencies: {
    [serviceName: string]: {
      status: 'healthy' | 'unhealthy'
      responseTime: number  // ms
      lastCheck: number     // timestamp
    }
  }
  metrics: {
    requestCount: number
    errorCount: number
    averageResponseTime: number
    p99ResponseTime: number
  }
  timestamp: number
}

export async function GET(): Promise<Response> {
  const startTime = Date.now()

  // 의존성 체크
  const dependencies = await checkDependencies()

  // 전체 상태 결정
  const unhealthyDeps = Object.values(dependencies).filter(d => d.status === 'unhealthy')
  const status = unhealthyDeps.length > 0 ? 'degraded' : 'healthy'

  const response: HealthCheckResponse = {
    status,
    service: {
      name: 'web-main',
      version: '1.0.0',
      uptime: process.uptime() * 1000,
    },
    dependencies,
    metrics: {
      requestCount: getRequestCount(),
      errorCount: getErrorCount(),
      averageResponseTime: getAverageResponseTime(),
      p99ResponseTime: getP99ResponseTime(),
    },
    timestamp: Date.now(),
  }

  return new Response(JSON.stringify(response), {
    status: status === 'healthy' ? 200 : 503,
    headers: { 'Content-Type': 'application/json' },
  })
}

async function checkDependencies() {
  return {
    'web-portal': await checkService('http://localhost:8081/api/health'),
    'web-integration-astro': await checkService('http://localhost:8082/api/health'),
  }
}

async function checkService(url: string) {
  const startTime = Date.now()
  try {
    const response = await fetch(url, { timeout: 2000 })
    const responseTime = Date.now() - startTime
    return {
      status: response.ok ? 'healthy' : 'unhealthy',
      responseTime,
      lastCheck: Date.now(),
    }
  } catch (error) {
    return {
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      lastCheck: Date.now(),
    }
  }
}
```

---

## 에러 처리

### 1. 표준 에러 코드

```typescript
// packages/shared-types/src/error-codes.ts

export const ErrorCodes = {
  // 성공 (2xx)
  SUCCESS: 'SUCCESS',
  CREATED: 'CREATED',

  // 클라이언트 에러 (4xx)
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  VALIDATION_ERROR: 'VALIDATION_ERROR',

  // 서버 에러 (5xx)
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  TIMEOUT: 'TIMEOUT',

  // 비즈니스 에러
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  USER_NOT_ACTIVE: 'USER_NOT_ACTIVE',
  DUPLICATE_EMAIL: 'DUPLICATE_EMAIL',
  INVENTORY_SHORTAGE: 'INVENTORY_SHORTAGE',
} as const

export type ErrorCode = keyof typeof ErrorCodes

/**
 * HTTP 상태 코드 매핑
 */
export const ErrorCodeToHttpStatus: Record<ErrorCode, number> = {
  SUCCESS: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VALIDATION_ERROR: 422,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
  TIMEOUT: 504,
  INSUFFICIENT_FUNDS: 402,
  USER_NOT_ACTIVE: 403,
  DUPLICATE_EMAIL: 409,
  INVENTORY_SHORTAGE: 409,
}
```

### 2. Circuit Breaker Pattern

```typescript
// packages/shared-types/src/circuit-breaker.ts

export type CircuitBreakerState = 'closed' | 'open' | 'half-open'

export interface CircuitBreakerOptions {
  failureThreshold: number      // 실패 횟수 임계값 (기본값: 5)
  resetTimeout: number          // 복구 대기 시간 (ms, 기본값: 60000)
  halfOpenRequests: number      // Half-Open 상태에서 허용 요청 수 (기본값: 1)
}

export class CircuitBreaker<T> {
  private state: CircuitBreakerState = 'closed'
  private failureCount = 0
  private successCount = 0
  private lastFailureTime: number | null = null
  private options: Required<CircuitBreakerOptions>

  constructor(options: Partial<CircuitBreakerOptions> = {}) {
    this.options = {
      failureThreshold: options.failureThreshold ?? 5,
      resetTimeout: options.resetTimeout ?? 60000,
      halfOpenRequests: options.halfOpenRequests ?? 1,
    }
  }

  /**
   * 요청 실행
   */
  async execute<R>(
    fn: () => Promise<R>,
    fallback?: () => Promise<R>
  ): Promise<R> {
    if (this.state === 'open') {
      if (this.shouldAttemptReset()) {
        this.state = 'half-open'
        this.successCount = 0
      } else {
        throw new Error('Circuit breaker is open')
      }
    }

    try {
      const result = await fn()
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure()

      if (fallback) {
        return fallback()
      }
      throw error
    }
  }

  private onSuccess(): void {
    this.failureCount = 0
    this.lastFailureTime = null

    if (this.state === 'half-open') {
      this.successCount++
      if (this.successCount >= this.options.halfOpenRequests) {
        this.state = 'closed'
      }
    }
  }

  private onFailure(): void {
    this.failureCount++
    this.lastFailureTime = Date.now()

    if (this.failureCount >= this.options.failureThreshold) {
      this.state = 'open'
    }
  }

  private shouldAttemptReset(): boolean {
    return (
      this.lastFailureTime !== null &&
      Date.now() - this.lastFailureTime >= this.options.resetTimeout
    )
  }

  getState(): CircuitBreakerState {
    return this.state
  }
}

/**
 * 사용 예
 */
const breaker = new CircuitBreaker({
  failureThreshold: 5,
  resetTimeout: 60000,
})

async function callUserService() {
  return breaker.execute(
    async () => {
      return await userClient.getUser(...)
    },
    async () => {
      // Fallback: 캐시된 데이터 반환
      return getCachedUser(...)
    }
  )
}
```

---

## 보안 및 인증

### 1. 서비스 간 인증 (Service-to-Service Auth)

```typescript
// packages/shared-types/src/service-auth.ts

/**
 * 서비스 간 인증 토큰
 */
export interface ServiceToken {
  type: 'service'
  issuer: string              // 토큰 발행 서비스
  subject: string             // 토큰 주체 (일반적으로 발신 서비스)
  audience: string            // 토큰 대상 서비스
  issuedAt: number           // 발행 시간 (Unix timestamp)
  expiresAt: number          // 만료 시간
  scope: string[]             // 권한 범위
  signature: string           // HMAC 또는 RSA 서명
}

/**
 * 서비스 토큰 생성
 */
export class ServiceTokenIssuer {
  constructor(
    private serviceId: string,
    private secret: string
  ) {}

  issue(audience: string, scopes: string[] = []): string {
    const token: ServiceToken = {
      type: 'service',
      issuer: this.serviceId,
      subject: this.serviceId,
      audience,
      issuedAt: Math.floor(Date.now() / 1000),
      expiresAt: Math.floor(Date.now() / 1000) + 3600, // 1시간
      scope: scopes,
      signature: '', // 서명은 JWT로 처리
    }

    // JWT 형식으로 인코딩 (실제로는 jsonwebtoken 라이브러리 사용)
    return encodeToken(token, this.secret)
  }
}

/**
 * 서비스 토큰 검증
 */
export class ServiceTokenValidator {
  constructor(private secret: string) {}

  validate(token: string, expectedAudience: string): ServiceToken {
    const decoded = decodeToken(token, this.secret)

    if (decoded.audience !== expectedAudience) {
      throw new Error('Token audience mismatch')
    }

    if (decoded.expiresAt < Math.floor(Date.now() / 1000)) {
      throw new Error('Token expired')
    }

    return decoded
  }
}
```

### 2. CORS 및 Origin 검증

```typescript
// packages/shared-types/src/origin-policy.ts

/**
 * 신뢰할 수 있는 Origin 관리
 */
export class OriginPolicy {
  private trustedOrigins: Set<string>

  constructor(origins: string[]) {
    this.trustedOrigins = new Set(origins)
  }

  isTrusted(origin: string): boolean {
    // 개발 환경에서는 localhost 모두 허용
    if (process.env.NODE_ENV === 'development') {
      return origin.includes('localhost') || origin.includes('127.0.0.1')
    }

    return this.trustedOrigins.has(origin)
  }

  toCORSHeaders(origin: string): Record<string, string> {
    if (!this.isTrusted(origin)) {
      return {}
    }

    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Request-ID, X-Trace-ID',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Max-Age': '3600',
    }
  }
}
```

---

## 성능 및 타임아웃

### 1. 타임아웃 정책

```typescript
// packages/shared-types/src/timeout-policy.ts

export interface TimeoutPolicy {
  connect: number    // 연결 타임아웃 (ms)
  request: number    // 요청 타임아웃 (ms)
  idle: number       // 유휴 타임아웃 (ms)
}

/**
 * 서비스별 타임아웃 정책
 */
export const ServiceTimeoutPolicies: Record<string, TimeoutPolicy> = {
  'web-portal': {
    connect: 2000,
    request: 5000,
    idle: 30000,
  },
  'web-integration-astro': {
    connect: 2000,
    request: 5000,
    idle: 30000,
  },
  'web-main': {
    connect: 2000,
    request: 5000,
    idle: 30000,
  },
}

/**
 * 기본 타임아웃 정책
 */
export const DefaultTimeoutPolicy: TimeoutPolicy = {
  connect: 2000,
  request: 10000,
  idle: 60000,
}
```

### 2. Retry 정책

```typescript
// packages/shared-types/src/retry-policy.ts

export interface RetryPolicy {
  maxAttempts: number
  initialDelayMs: number
  maxDelayMs: number
  backoffMultiplier: number
  retryableStatusCodes: number[]
}

export const DefaultRetryPolicy: RetryPolicy = {
  maxAttempts: 3,
  initialDelayMs: 100,
  maxDelayMs: 10000,
  backoffMultiplier: 2,
  retryableStatusCodes: [408, 429, 500, 502, 503, 504],
}

/**
 * Retry 지연 계산 (Exponential backoff with jitter)
 */
export function calculateRetryDelay(
  attempt: number,
  policy: RetryPolicy
): number {
  const exponential = Math.min(
    policy.initialDelayMs * Math.pow(policy.backoffMultiplier, attempt),
    policy.maxDelayMs
  )

  // Jitter 추가 (±20%)
  const jitter = exponential * 0.2 * (Math.random() - 0.5)
  return Math.max(0, exponential + jitter)
}
```

---

## 추적 및 로깅

### 1. 구조화된 로깅

```typescript
// packages/shared-types/src/structured-logging.ts

export interface LogEntry {
  timestamp: number
  level: 'debug' | 'info' | 'warn' | 'error'
  service: string
  requestId: string
  traceId: string
  spanId: string
  message: string
  context?: Record<string, unknown>
  error?: {
    name: string
    message: string
    stack?: string
  }
}

/**
 * 로거 인터페이스
 */
export interface Logger {
  debug(message: string, context?: Record<string, unknown>): void
  info(message: string, context?: Record<string, unknown>): void
  warn(message: string, context?: Record<string, unknown>): void
  error(message: string, error?: Error, context?: Record<string, unknown>): void
}

/**
 * 표준 로거 구현
 */
export class StandardLogger implements Logger {
  constructor(
    private serviceName: string,
    private context: RequestContext
  ) {}

  private log(level: string, message: string, extra?: Record<string, unknown>): void {
    const entry: LogEntry = {
      timestamp: Date.now(),
      level: level as any,
      service: this.serviceName,
      requestId: this.context.requestId,
      traceId: this.context.traceId,
      spanId: this.context.spanId,
      message,
      context: extra,
    }

    // 구조화된 로그 출력 (JSON 형식)
    console.log(JSON.stringify(entry))
  }

  debug(message: string, context?: Record<string, unknown>): void {
    this.log('debug', message, context)
  }

  info(message: string, context?: Record<string, unknown>): void {
    this.log('info', message, context)
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.log('warn', message, context)
  }

  error(message: string, error?: Error, context?: Record<string, unknown>): void {
    this.log('error', message, {
      ...context,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : undefined,
    })
  }
}
```

### 2. 분산 추적 (Distributed Tracing)

```typescript
// packages/shared-types/src/distributed-tracing.ts

/**
 * Span 정보
 */
export interface Span {
  traceId: string
  spanId: string
  parentSpanId?: string
  operationName: string
  serviceName: string
  startTime: number
  endTime?: number
  duration?: number
  tags: Record<string, unknown>
  events: SpanEvent[]
  status: 'ok' | 'error' | 'unset'
  error?: {
    name: string
    message: string
    stack?: string
  }
}

export interface SpanEvent {
  name: string
  timestamp: number
  attributes?: Record<string, unknown>
}

/**
 * Span 빌더
 */
export class SpanBuilder {
  private span: Span

  constructor(
    traceId: string,
    serviceName: string,
    operationName: string,
    parentSpanId?: string
  ) {
    this.span = {
      traceId,
      spanId: generateSpanId(),
      parentSpanId,
      operationName,
      serviceName,
      startTime: Date.now(),
      tags: {},
      events: [],
      status: 'unset',
    }
  }

  tag(key: string, value: unknown): this {
    this.span.tags[key] = value
    return this
  }

  event(name: string, attributes?: Record<string, unknown>): this {
    this.span.events.push({
      name,
      timestamp: Date.now(),
      attributes,
    })
    return this
  }

  end(error?: Error): Span {
    this.span.endTime = Date.now()
    this.span.duration = this.span.endTime - this.span.startTime

    if (error) {
      this.span.status = 'error'
      this.span.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
      }
    } else {
      this.span.status = 'ok'
    }

    return this.span
  }
}

function generateSpanId(): string {
  return Math.random().toString(16).slice(2, 18)
}
```

---

## 체크리스트

### 새로운 서비스 추가 시

- [ ] `packages/shared-types`에 서비스 계약 (Contract) 정의
- [ ] ID 프리픽스 추가 (ENTITY_PREFIXES)
- [ ] API 엔드포인트 정의 (method, path, timeout, retries)
- [ ] 요청/응답 타입 정의 (RequestContract, ResponseContract)
- [ ] Health check 엔드포인트 구현 (`GET /api/health`)
- [ ] 에러 코드 정의 및 추가
- [ ] Circuit breaker 설정
- [ ] 타임아웃 및 retry 정책 정의
- [ ] 서비스 메타데이터 레지스트리에 등록
- [ ] 로깅 구현 (구조화된 로그)
- [ ] 분산 추적 (Span) 구현

### 서비스 간 통신 구현 시

- [ ] 요청 컨텍스트 생성 및 헤더에 포함
- [ ] 응답 포맷 검증
- [ ] 에러 처리 (circuit breaker, fallback)
- [ ] Retry 정책 적용
- [ ] Timeout 설정
- [ ] 로깅 및 추적 정보 기록
- [ ] Origin 검증 및 CORS 설정
- [ ] 서비스 토큰 검증

---

## 참고자료

- [W3C Trace Context](https://www.w3.org/TR/trace-context/)
- [OpenTelemetry](https://opentelemetry.io/)
- [JSON-RPC 2.0](https://www.jsonrpc.org/specification)
- [REST API Best Practices](https://restfulapi.net/)
- [Microservices Patterns](https://microservices.io/)
