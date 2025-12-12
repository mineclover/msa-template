# 프론트엔드 마이크로서비스 아키텍처 (Frontend Microservices Architecture)

> TypeScript 기반 모노레포 프론트엔드 마이크로서비스 아키텍처
> - 개발: Concurrent 다중 포트 (8080-808X)
> - 운영: Kubernetes Gateway API 기반 라우팅
> - 표준화: 서비스 간 통신 표준 (SERVICE_STANDARDS.md)

Tested with:
- **Node.js v20.17.0**
- **pnpm v10.22.0**
- **Astro v5.16.5**
- **Vite v5.4.21**
- **React 18.2**

---------------------------------------------

## 개요

이 템플릿은 프론트엔드 마이크로서비스 아키텍처를 구현하기 위한 실무형 모노레포입니다.
각 서비스는 독립적인 포트에서 실행되며, 개발 환경에서는 concurrent 실행, 운영 환경에서는 Kubernetes Gateway API를 통한 라우팅으로 통합됩니다.

### 핵심 원칙

1. **서비스 독립성**: 각 서비스는 독립적인 포트(8080-808X)에서 실행되고 자체 도메인을 가짐
2. **개발/운영 환경 분리**:
   - Dev: concurrent 다중 포트 실행
   - Prod: Kubernetes Gateway API 기반 중앙 라우팅
3. **표준화된 통신**: SERVICE_STANDARDS.md에 정의된 표준 준수
   - 요청/응답 Envelope 패턴
   - 표준 에러 코드 및 HTTP 상태 매핑
   - W3C Trace Context 기반 분산 추적
   - Circuit Breaker 패턴으로 복원력 보장
4. **공유 타입 시스템**: @sample/shared-types 패키지
   - 엔티티 ID 생성 규칙 (prefix_version_timestamp_uuid)
   - API 계약 정의 (Zod 기반)
   - 서비스 레지스트리 및 헬스 체크
5. **iframe 기반 통합**: 브라우저 환경에서 iframe을 통한 안전한 서비스 통합

---------------------------------------------

## Table of Contents

- [개요](#개요)
- [아키텍처](#아키텍처)
- [포함된 도구](#포함된-도구)
- [마이크로서비스 패키지](#마이크로서비스-패키지)
- [사용 가능한 스크립트](#사용-가능한-스크립트)
- [서비스 표준화](#서비스-표준화)
- [새 서비스 추가](#새-서비스-추가)
- [테스트 구조](#테스트-구조)
- [표준화 문서](#표준화-문서)
- [FAQ](#faq)
- [라이선스](#-라이선스)

## 빠른 시작

### 새 서비스 생성 (자동)
```bash
# React 서비스 생성
pnpm generate:service --name=my-service

# Astro 서비스 생성
pnpm generate:service --name=my-service --framework=astro --port=8083
```

더 자세한 내용은 [QUICKSTART_TEMPLATES.md](./QUICKSTART_TEMPLATES.md)를 참고하세요.

### 메타데이터 시각화 대시보드
```bash
# 모든 서비스 시작
pnpm dev

# 대시보드 접근
# http://localhost:8080/metadata
```

## 표준화 문서

프로젝트의 모든 표준을 문서화하고 있습니다:

- **[SERVICE_STANDARDS.md](./SERVICE_STANDARDS.md)** - 서비스 간 통신 표준
  - 엔티티 ID 생성 규칙
  - Request/Response Envelope 패턴
  - 에러 코드 표준화
  - Circuit Breaker 패턴
  - 서비스 레지스트리
  - W3C Trace Context 구현

- **[NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md)** - 명명 규칙
  - 서비스 디렉토리 및 패키지 명명
  - 엔티티 ID 프리픽스 규칙
  - API 엔드포인트 경로 규칙
  - 데이터베이스 테이블/컬럼 명명
  - TypeScript 타입/함수/클래스 명명
  - 환경 변수 명명
  - Git 커밋 메시지 및 브랜치 규칙

- **[API_CONTRACT_STANDARDS.md](./API_CONTRACT_STANDARDS.md)** - API 계약 표준
  - API Request/Response Envelope 구조
  - HTTP 상태 코드 매핑
  - 에러 코드 목록
  - Zod 기반 스키마 정의
  - 페이징, 필터링, 정렬 표준
  - 타입 안전 API 클라이언트

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - 아키텍처 상세
  - 마이크로서비스 구조
  - 개발 vs 운영 환경
  - Kubernetes Gateway API 설정
  - Load Balancing 전략
  - Health Check 및 Service Registry

- **[DATABASE_SCHEMA_STANDARDS.md](./DATABASE_SCHEMA_STANDARDS.md)** - 데이터베이스 설계
  - 테이블/컬럼 명명 규칙
  - 데이터 타입 선택 가이드
  - 관계 설계 및 외래키
  - 인덱싱 전략
  - 마이그레이션 관리
  - 성능 최적화 및 모니터링

- **[TESTING_STANDARDS.md](./TESTING_STANDARDS.md)** - 테스트 표준
  - Unit, Integration, E2E 테스트
  - Vitest 및 Playwright 사용
  - 테스트 커버리지 목표
  - 테스트 데이터 팩토리
  - CI/CD 파이프라인
  - 테스트 베스트 프랙티스

## 템플릿 및 도구

- **[QUICKSTART_TEMPLATES.md](./QUICKSTART_TEMPLATES.md)** - 템플릿 빠른 시작
  - CLI 도구로 새 서비스 자동 생성
  - 템플릿 커스터마이징
  - 메타데이터 시각화 대시보드 사용법
  - 실제 사용 시나리오

- **[TEMPLATE_GUIDE.md](./TEMPLATE_GUIDE.md)** - 템플릿 상세 가이드
  - 서비스 템플릿 구조
  - API 엔드포인트 템플릿
  - 데이터베이스 스키마 템플릿
  - Zod 스키마 템플릿
  - 저장소 패턴 템플릿

- **CLI 명령어**: `pnpm generate:service`
  - 표준화된 서비스 자동 생성
  - 파일 및 디렉토리 자동 구성
  - root package.json 자동 업데이트

- **메타데이터 대시보드**: `http://localhost:8080/metadata`
  - 시스템 상태 시각화
  - 서비스 헬스 체크
  - Circuit Breaker 모니터링
  - 엔드포인트 통계

## 아키텍처

### 마이크로서비스 구조

```
개발 환경 (Development)
├── web-main (Port 8080)
│   └── 메인 대시보드 + iframe 통합 플랫폼
├── web-portal (Port 8081)
│   └── 사용자 관리 포탈
├── web-integration-astro (Port 8082)
│   └── 상품 및 판매 관리
└── 모든 서비스가 concurrent로 동시 실행

운영 환경 (Production - Kubernetes)
└── Gateway API (Central Load Balancer)
    ├── HTTPRoute /web-main → web-main Service (Port 8080)
    ├── HTTPRoute /web-portal → web-portal Service (Port 8081)
    └── HTTPRoute /web-integration-astro → web-integration Service (Port 8082)
    └── Circuit Breaker + Health Checks (서비스 레지스트리 기반)
```

### 포트 할당 규칙

- **8080**: web-main (메인 서비스)
- **8081**: web-portal (사용자 관리)
- **8082**: web-integration-astro (상품/판매)
- **808X**: 새로운 서비스 추가 시 순차적으로 할당

### 개발 vs 운영

| 항목 | 개발 환경 | 운영 환경 |
|------|---------|---------|
| **실행 방식** | `pnpm dev` (concurrently) | Kubernetes Deployments |
| **포트 구조** | 다중 포트 (8080, 8081, 8082) | 단일 진입점 (Gateway API) |
| **라우팅** | Direct port 접근 | HTTPRoute 기반 path routing |
| **로드 밸런싱** | N/A | Weight-based, SessionAffinity, IP Hash |
| **헬스 체크** | Manual testing | 자동화된 liveness/readiness probes |
| **서비스 통신** | HTTP (localhost) | HTTP (Kubernetes DNS + Circuit Breaker) |
| **추적** | 콘솔 로그 | W3C Trace Context (분산 추적) |
| **확장성** | pnpm workspace | Pod auto-scaling + HPA |

## 포함된 도구

- `pnpm` workspace ([`pnpm-workspace.yaml`](/pnpm-workspace.yaml))
- `tsup` 번들러 ([`tsup.config.ts`](./tsup.config.ts))
- `turborepo` ([`turbo.json`](./turbo.json))
- `vitest` 테스트 엔진 ([`vitest.workspace.ts`](./vitest.workspace.ts))
- `biome` 린터 ([`biome.jsonc`](./biome.jsonc))
- `zod` 타입 시스템 (런타임 검증 + TypeScript 타입 추론)
- `playwright` E2E 및 시각적 회귀 테스트

## 마이크로서비스 패키지

### 1. web-main (Port 8080)
**목적**: 메인 통합 플랫폼 및 대시보드

**기능**:
- iframe을 통한 다른 서비스 통합
- 실시간 서비스 상태 모니터링
- 분석 데이터 대시보드
- 서비스 간 데이터 동기화

**시작하기**:
```bash
pnpm dev:web-main
# 또는 http://localhost:8080 에서 확인
```

### 2. web-portal (Port 8081)
**목적**: 사용자 관리 포탈

**기능**:
- 사용자 목록 관리
- Astro 기반 정적 생성
- Tailwind CSS 스타일링
- iframe 호환 가능

**시작하기**:
```bash
pnpm dev:web-portal
# 또는 http://localhost:8081 에서 확인
```

### 3. web-integration-astro (Port 8082)
**목적**: 상품 및 판매 관리

**기능**:
- 상품 인벤토리 관리
- 판매 트렌드 분석
- Astro 기반 고성능 렌더링
- 모의 API 제공

**시작하기**:
```bash
pnpm dev:web-integration
# 또는 http://localhost:8082 에서 확인
```

### 4. 모든 서비스 동시 실행
```bash
pnpm dev:all
# web-main, web-portal, web-integration-astro가 동시에 실행됨
```

## 테스트 및 E2E

### Web E2E Template ([`packages/web-e2e-template`](packages/web-e2e-template))

**목적**: 마이크로서비스 통합 테스트

**포함 기능**:
- Playwright E2E - 실제 사용자 시나리오 테스트
- 시각적 회귀 테스트 - 스크린샷 비교
- 크로스 브라우저 테스트 (Chromium, Firefox, WebKit)
- 서비스 간 상호작용 테스트

**시작하기**:
```bash
cd packages/web-e2e-template
pnpm install
pnpm run playwright:install
pnpm test
```

## 사용 가능한 스크립트

### 개발 서버 시작

```bash
# 모든 마이크로서비스를 동시에 시작 (포트 8080, 8081, 8082)
pnpm dev

# 또는 concurrently 명령 사용
pnpm dev:all
```

**개별 서비스 시작**:
```bash
# web-main (포트 8080)
pnpm dev:main

# web-portal (포트 8081)
pnpm dev:portal

# web-integration-astro (포트 8082)
pnpm dev:astro
```

### 개발 서버 종료

**모든 서비스 종료**:
- **Windows**: `Ctrl + C` (PowerShell/CMD에서)
- **macOS/Linux**: `Ctrl + C`

`concurrently`는 모든 자식 프로세스를 자동으로 종료합니다.

**개별 서비스만 종료**:
- 터미널에서 `Ctrl + C`를 누르면 해당 서비스만 중지됩니다

### 빌드 및 테스트

```bash
# 전체 빌드
pnpm build

# 린트 및 포맷팅
pnpm lint              # 자동 수정과 함께 실행
pnpm lint:ci          # CI 검사만 (수정 없음)

# 테스트
pnpm test             # 모든 테스트 실행
pnpm test:unit        # 단위 테스트만
pnpm test:integration # 통합 테스트만
```

## 테스트 구조

테스트는 다음과 같은 컨벤션을 따릅니다:

- 모든 테스트는 각 패키지의 `__tests__` 디렉토리에 작성
- 단위 테스트: `__tests__/unit` 폴더
- 통합 테스트: `__tests__/integration` 폴더

이 구조를 통해 로컬에서는 단위 테스트만 실행하고, CI에서는 외부 서비스(Docker 등)가 필요한 통합 테스트를 실행하는 등의 유연한 테스트 전략을 구사할 수 있습니다.

## 서비스 표준화

### 공유 타입 패키지 (@sample/shared-types)

모든 마이크로서비스는 [`@sample/shared-types`](./packages/shared-types) 패키지를 통해 다음을 공유합니다:

#### 1. 엔티티 ID 생성 규칙

```
Format: {prefix}_{version}_{timestamp}_{uuid}
Example: usr_v1_a1b2c3d4_f6e5d4c3
```

**엔티티 타입**:
- `usr`: User (사용자)
- `prd`: Product (상품)
- `ord`: Order (주문)
- `req`: Request (요청)
- `res`: Response (응답)

#### 2. 요청/응답 Envelope 패턴

```typescript
// 요청
{
  version: '1.0',
  service: 'web-portal',
  operation: 'getUser',
  context: {
    requestId: 'req_v1_...',
    traceId: '...',
    userId: 'usr_v1_...'
  },
  payload: {...}
}

// 응답
{
  success: true,
  code: 'SUCCESS',
  context: {
    requestId: 'req_v1_...',
    responseId: 'res_v1_...',
    processingTime: 125
  },
  data: {...}
}
```

#### 3. 서비스 간 API 계약

[SERVICE_STANDARDS.md](./SERVICE_STANDARDS.md)에 정의된 API 계약을 따릅니다:

```typescript
// Zod 기반 런타임 검증
import { UserServiceContract } from '@sample/shared-types'

const { GetUserSchema, UserResponseSchema } = UserServiceContract
const userData = UserResponseSchema.parse(response.data)
```

#### 4. 에러 코드 표준화

표준 에러 코드와 HTTP 상태 코드 매핑:
- `SUCCESS` (200), `CREATED` (201)
- `BAD_REQUEST` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403)
- `NOT_FOUND` (404), `CONFLICT` (409), `VALIDATION_ERROR` (422)
- `INTERNAL_ERROR` (500), `SERVICE_UNAVAILABLE` (503), `TIMEOUT` (504)

### 새 서비스 추가

새로운 마이크로서비스를 추가할 때 다음 단계를 따릅니다:

#### 1단계: 서비스 스캐폴드 생성

```bash
# 포트 규칙: 8080 (main), 8081 (portal), 8082 (astro), 8083+ (new)
mkdir packages/web-new-service
cd packages/web-new-service

# React + Vite 기반 서비스
npm create vite@latest . -- --template react-ts

# 또는 Astro 기반 서비스
npm create astro@latest . -- --template minimal
```

#### 2단계: 필수 파일 작성

```
packages/web-new-service/
├── package.json                    # 포트 설정 (8083)
├── tsconfig.json                   # TypeScript 구성
├── vite.config.ts 또는 astro.config.mjs
└── src/
    ├── main.tsx 또는 pages/
    └── App.tsx
```

#### 3단계: shared-types 의존성 추가

```json
{
  "dependencies": {
    "@sample/shared-types": "workspace:*"
  }
}
```

#### 4단계: API 엔드포인트 구현

```typescript
// SERVICE_STANDARDS.md의 ApiRequest/ApiResponse 패턴 사용
import { ApiResponseBuilder } from '@sample/shared-types'

app.get('/api/v1/users/:userId', (req, res) => {
  const builder = new ApiResponseBuilder(req.id, Date.now())
  const user = await getUser(req.params.userId)
  res.json(builder.success(user))
})
```

#### 5단계: 서비스 레지스트리에 등록

```typescript
// 시작 시 레지스트리에 등록
import { defaultRegistry } from '@sample/shared-types'

defaultRegistry.register({
  id: 'web-new-service',
  name: 'New Service',
  version: '1.0.0',
  baseUrl: 'http://localhost:8083',
  status: 'healthy',
  healthCheckUrl: '/api/health',
  endpoints: [
    {
      name: 'getUser',
      method: 'GET',
      path: '/api/v1/users/:userId',
      timeout: 5000,
      retries: 3
    }
  ]
})
```

#### 6단계: 포트와 스크립트 업데이트

```json
{
  "scripts": {
    "dev:new-service": "pnpm --filter web-new-service dev",
    "dev": "concurrently ... \"pnpm dev:new-service\""
  }
}
```

## FAQ

### 1. 개발 환경에서 모든 서비스를 어떻게 실행하나요?

```bash
pnpm dev:all
```

이 명령어는 `concurrently`를 사용하여 web-main(8080), web-portal(8081), web-integration-astro(8082)를 동시에 실행합니다.

각 서비스는 독립적으로 실행되므로 한 서비스가 실패해도 다른 서비스는 계속 실행됩니다.

### 2. 새로운 마이크로서비스를 추가하려면?

#### 단계 1: 서비스 생성
```bash
# Next.js 서비스 생성
pnpm create next-app@latest packages/web-new-service --typescript

# 또는 Astro 서비스 생성
pnpm create astro@latest packages/web-new-service
```

#### 단계 2: 포트 설정 (808X 규칙)
- **8083**: 첫 번째 새 서비스
- **8084**: 두 번째 새 서비스
- **808X**: 순차적으로 할당

#### 단계 3: pnpm scripts 추가
`package.json`에 다음을 추가합니다:
```json
{
  "scripts": {
    "dev:new-service": "pnpm --filter web-new-service dev --port 8083"
  }
}
```

#### 단계 4: dev:all 스크립트 업데이트
```json
{
  "scripts": {
    "dev:all": "concurrently \"pnpm dev:web-main\" \"pnpm dev:web-portal\" \"pnpm dev:web-integration\" \"pnpm dev:new-service\" --names \"web-main,web-portal,web-integration,web-new\" --kill-others-on-exit"
  }
}
```

#### 단계 5: iframe 통합 (선택사항)
web-main에서 새 서비스를 iframe으로 추가합니다:
```typescript
const services = [
  // ... 기존 서비스
  {
    id: 'new-service',
    name: 'New Service',
    url: 'http://localhost:8083',
    // ...
  }
]
```

### 3. 운영 환경에서는 어떻게 배포하나요?

Kubernetes Gateway API를 사용하여 모든 서비스를 중앙에서 라우팅합니다:

**개발 환경**:
- 각 서비스는 독립적인 포트(8080, 8081, 8082)에서 실행
- `pnpm dev:all`로 모든 서비스를 동시에 실행
- 브라우저에서 각 포트로 직접 접속

**운영 환경** (Kubernetes):
- Kubernetes Gateway API를 사용하여 모든 요청을 단일 진입점으로 라우팅
- HTTPRoute로 path 기반 라우팅 설정
- Circuit Breaker, Health Checks, Load Balancing 자동 관리
- 자세한 내용은 [`ARCHITECTURE.md`](./ARCHITECTURE.md)를 참고하세요.

**배포 명령어**:
```bash
# 개발 환경
pnpm dev:all

# 운영 환경 (Kubernetes)
kubectl apply -f k8s/gateway-api.yaml
kubectl apply -f k8s/services.yaml
kubectl apply -f k8s/deployments.yaml
```

### 4. 서비스 간에 데이터를 어떻게 공유하나요?

#### shared-types 패키지 사용
```typescript
// packages/shared-types/src/index.ts
import { z } from 'zod';

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
});

export type Product = z.infer<typeof ProductSchema>;
```

다른 서비스에서 사용:
```json
{
  "dependencies": {
    "@sample/shared-types": "workspace:*"
  }
}
```

### 5. iframe 보안은 어떻게 설정하나요?

iframe sandbox 속성으로 보안을 관리합니다:

```tsx
<iframe
  src={serviceUrl}
  sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
  title={serviceName}
/>
```

- `allow-same-origin`: 같은 출처 요청 허용
- `allow-scripts`: 스크립트 실행 허용
- `allow-popups`: 팝업 허용
- `allow-forms`: 폼 제출 허용

### 6. 포트가 충돌하면 어떻게 하나요?

`pnpm dev:web-main --port 3000` 형식으로 포트를 변경할 수 있습니다.

또는 `.env` 파일에서 포트를 설정하세요:
```bash
PORT=3000
```

## 📝 라이선스

[MIT](LICENSE) Licensed.
