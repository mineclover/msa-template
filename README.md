# 프론트엔드 마이크로서비스 아키텍처 (Frontend Microservices Architecture)

> TypeScript 기반 모노레포 프론트엔드 마이크로서비스 아키텍처 - [`pnpm`](https://pnpm.io), [`turborepo`](https://turborepo.org), [`vitest`](https://vitest.dev), [`Nginx`](https://nginx.org)

Tested with:
- **Node.js v20.17.0**
- **pnpm v9.15.0**
- **vitest v2.1.8**

---------------------------------------------

## 개요

이 템플릿은 프론트엔드 마이크로서비스 아키텍처를 구현하기 위한 실무형 모노레포입니다.
각 서비스는 독립적인 포트에서 실행되며, 개발 환경에서는 concurrent 실행, 운영 환경에서는 Nginx reverse proxy를 통한 라우팅으로 통합됩니다.

### 핵심 원칙

1. **서비스 독립성**: 각 서비스는 독립적인 포트(808X)에서 실행되고 자체 도메인을 가짐
2. **개발/운영 환경 분리**: Dev는 concurrent 다중 포트 실행, Prod는 Nginx reverse proxy 통합
3. **iframe 기반 통합**: 브라우저 환경에서 iframe을 통한 안전한 서비스 통합
4. **명확한 확장 가이드**: 새로운 서비스 추가를 위한 표준화된 절차와 포트 할당 규칙
5. **타입 시스템**: Zod를 통한 런타임 타입 검증 및 서비스 간 데이터 검증

---------------------------------------------

## Table of Contents

- [개요](#개요)
- [아키텍처](#아키텍처)
- [포함된 도구](#포함된-도구)
- [템플릿 패키지](#템플릿-패키지)
- [사용 가능한 스크립트](#사용-가능한-스크립트)
- [테스트 구조](#테스트-구조)
- [FAQ](#faq)
- [라이선스](#-라이선스)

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

운영 환경 (Production)
└── Nginx Reverse Proxy (Port 80)
    ├── Location /web-main → upstream web-main:8080
    ├── Location /web-portal → upstream web-portal:8081
    └── Location /web-integration → upstream web-integration:8082
```

### 포트 할당 규칙

- **8080**: web-main (메인 서비스)
- **8081**: web-portal (사용자 관리)
- **8082**: web-integration-astro (상품/판매)
- **808X**: 새로운 서비스 추가 시 순차적으로 할당

### 개발 vs 운영

| 항목 | 개발 환경 | 운영 환경 |
|------|---------|---------|
| **실행 방식** | pnpm dev:all (concurrent) | Docker Compose / Kubernetes |
| **포트 구조** | 다중 포트 (8080, 8081, ...) | 단일 포트 (80) + Nginx |
| **통합 방식** | iframe (direct port) | Nginx location-based routing |
| **CORS 설정** | 각 포트별 독립 | Nginx proxy header 관리 |
| **확장성** | pnpm workspace | Container orchestration |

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

### 개발 환경

- `pnpm dev:all`: 모든 마이크로서비스 동시 실행 (concurrent)
- `pnpm dev:web-main`: web-main 서비스만 실행
- `pnpm dev:web-portal`: web-portal 서비스만 실행
- `pnpm dev:web-integration`: web-integration-astro 서비스만 실행

### 빌드 및 린트

- `pnpm install`: 각 패키지에 필요한 의존성 설치
- `pnpm build`: TypeScript 패키지를 JavaScript로 트랜스파일
- `pnpm build:watch`: TypeScript 패키지를 JavaScript로 트랜스파일하고 변경 감지
- `pnpm lint:ci`: `biome` 가이드라인 준수 여부 확인
- `pnpm lint`: `biome` 가이드라인 준수 여부 확인 및 자동 수정

### 테스트

- `pnpm test:unit`: 단위 테스트 실행
- `pnpm test:integration`: 통합 테스트 실행
- `pnpm test`: 모든 테스트 실행
- `pnpm test:coverage`: 테스트 커버리지 측정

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

Nginx reverse proxy를 사용하여 모든 서비스를 포트 80으로 통합합니다:

```nginx
upstream web_main {
  server web-main:8080;
}

upstream web_portal {
  server web-portal:8081;
}

upstream web_integration {
  server web-integration-astro:8082;
}

server {
  listen 80;

  location /web-main/ {
    proxy_pass http://web_main/;
  }

  location /web-portal/ {
    proxy_pass http://web_portal/;
  }

  location /web-integration/ {
    proxy_pass http://web_integration/;
  }
}
```

자세한 내용은 [`ARCHITECTURE.md`](./ARCHITECTURE.md)를 참고하세요.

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
