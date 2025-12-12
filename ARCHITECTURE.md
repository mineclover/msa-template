# Frontend Microservices Architecture

## 목차

1. [개요](#개요)
2. [아키텍처 설계](#아키텍처-설계)
3. [개발 환경](#개발-환경)
4. [운영 환경](#운영-환경)
5. [서비스 확장 가이드](#서비스-확장-가이드)
6. [포트 할당 규칙](#포트-할당-규칙)
7. [CORS 및 보안](#cors-및-보안)
8. [배포 전략](#배포-전략)
9. [문제 해결](#문제-해결)
10. [체크리스트](#체크리스트)

---

## 개요

이 프로젝트는 프론트엔드 마이크로서비스 아키텍처를 구현합니다.

- **개발 환경**: 각 서비스는 독립적인 포트(808X)에서 실행되며, `pnpm dev:all`로 concurrent 실행
- **운영 환경**: Kubernetes Gateway API를 통한 중앙 집중식 라우팅 및 로드 밸런싱
- **통신 인프라**: iframe PostMessage API, Server-Sent Events, Zod 기반 타입 검증
- **표준화된 ID**: 서비스별 프리픽스를 사용한 일관된 ID 생성 규칙

### 핵심 특징

- **서비스 독립성**: 각 서비스는 독립적으로 개발, 빌드, 배포 가능
- **환경별 분리**: 개발(다중 포트) vs 운영(K8s Gateway API) 분명한 구분
- **iframe 통합**: 브라우저 환경에서 PostMessage 기반 안전한 서비스 간 통신
- **K8s Gateway API**: 운영 환경에서 선언형 라우팅 및 advanced load balancing
- **타입 안전성**: Zod를 통한 서비스 간 데이터 검증
- **메타데이터 레지스트리**: 서비스 상태, 버전, Health check 표준화
- **확장 가능한 구조**: 새로운 서비스 추가를 위한 명확한 체크리스트

---

## 아키텍처 설계

### 계층 구조

```
┌─────────────────────────────────────────────────────┐
│                 User Browser                         │
│                 (127.0.0.1:8080)                     │
└──────────────────────┬──────────────────────────────┘
                       │
       ┌───────────────┼───────────────┐
       │               │               │
   web-main        web-portal    web-integration
   Port 8080       Port 8081       Port 8082
   ┌────────┐      ┌────────┐      ┌────────┐
   │Dashboard│      │Portal │      │Products│
   │(iframe) │      │(Astro)│      │(Astro) │
   │Next.js  │      │       │      │        │
   └────────┘      └────────┘      └────────┘
       │               │               │
       └───────────────┼───────────────┘
                       │
          (shared-types & Zod schemas)
```

### 서비스 정의

| 서비스 | 포트 | 프레임워크 | 목적 | 담당 |
|-------|------|---------|------|------|
| web-main | 8080 | Next.js | 메인 대시보드 + iframe 통합 | UI 통합 |
| web-portal | 8081 | Astro | 사용자 관리 포탈 | 사용자 관리 |
| web-integration-astro | 8082 | Astro | 상품/판매 관리 | 상품/판매 |

---

## 개발 환경

### 환경 구성

개발 환경에서는 모든 서비스가 다른 포트에서 독립적으로 실행됩니다.

```
localhost:8080 ←── web-main
localhost:8081 ←── web-portal
localhost:8082 ←── web-integration-astro
```

### 시작하기

#### 1. 모든 서비스 동시 실행

```bash
pnpm dev:all
```

이 명령어는 `concurrently`를 사용하여 3개 서비스를 동시에 실행합니다.

```json
{
  "scripts": {
    "dev:all": "concurrently \"pnpm dev:web-main\" \"pnpm dev:web-portal\" \"pnpm dev:web-integration\" --names \"web-main,web-portal,web-integration\" --kill-others-on-exit"
  }
}
```

**주요 옵션**:
- `--names`: 각 서비스의 이름 (로그에 표시)
- `--kill-others-on-exit`: 한 서비스 종료 시 모두 종료

#### 2. 개별 서비스 실행

```bash
# web-main만 실행
pnpm dev:web-main

# web-portal만 실행
pnpm dev:web-portal

# web-integration만 실행
pnpm dev:web-integration
```

### iframe 통합 (개발 환경)

web-main에서 다른 서비스를 iframe으로 로드합니다.

```typescript
// packages/web-main/src/app/page.tsx
const services: Service[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    url: 'http://localhost:8080/dashboard',
    description: 'Main analytics dashboard'
  },
  {
    id: 'portal',
    name: 'User Portal',
    url: 'http://localhost:8081',
    description: 'User management'
  },
  {
    id: 'products',
    name: 'Products',
    url: 'http://localhost:8082',
    description: 'Product and sales management'
  }
]

// iframe 렌더링
<iframe
  src={currentService.url}
  sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
  title={currentService.name}
  style={{ width: '100%', height: '800px', border: 'none' }}
/>
```

### 핫 리로드 (Hot Reload)

모든 서비스는 파일 변경을 감지하여 자동으로 리로드됩니다.

```bash
# web-main의 코드 변경 감지
packages/web-main/src/**/*.tsx → 자동 리로드

# web-portal의 코드 변경 감지
packages/web-portal/src/**/*.astro → 자동 리로드

# web-integration의 코드 변경 감지
packages/web-integration-astro/src/**/*.astro → 자동 리로드
```

---

## 운영 환경

### 아키텍처

운영 환경에서는 Kubernetes Gateway API가 모든 서비스 요청을 라우팅합니다. 로컬 개발과 달리 Gateway API는 K8s 네이티브 방식으로 선언형 설정을 통해 서비스를 통합합니다.

```
Internet
    │
    └──→ K8s Gateway (Port 80/443)
         │
         ├──→ HTTPRoute /web-main     → web-main Service (Replicas)
         ├──→ HTTPRoute /web-portal   → web-portal Service (Replicas)
         └──→ HTTPRoute /web-integration → web-integration Service (Replicas)
```

### Kubernetes Gateway API 설정

#### 1. GatewayClass 정의

```yaml
# infra/gateway/gatewayclass.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: frontend-gateway-class
spec:
  controllerName: gateway.networking.k8s.io/kubeproxy
  description: "Frontend microservices gateway"
```

#### 2. Gateway 리소스

```yaml
# infra/gateway/gateway.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: frontend-gateway
  namespace: default
spec:
  gatewayClassName: frontend-gateway-class
  listeners:
  - name: http
    port: 80
    protocol: HTTP
    allowedRoutes:
      namespaces:
        from: Same
  - name: https
    port: 443
    protocol: HTTPS
    tls:
      mode: Terminate
      certificateRefs:
      - name: frontend-tls-cert
    allowedRoutes:
      namespaces:
        from: Same
```

#### 3. HTTPRoute로 서비스 라우팅

```yaml
# infra/routes/web-main-route.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: web-main-route
  namespace: default
spec:
  parentRefs:
  - name: frontend-gateway
    sectionName: http
  hostnames:
  - "api.example.com"
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /web-main
    backendRefs:
    - name: web-main
      port: 8080
      weight: 100
    timeouts:
      request: 30s
      backendRequest: 30s
    retries:
      attempts: 3
      backoffPolicy: Exponential
```

```yaml
# infra/routes/web-portal-route.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: web-portal-route
  namespace: default
spec:
  parentRefs:
  - name: frontend-gateway
    sectionName: http
  hostnames:
  - "api.example.com"
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /web-portal
    backendRefs:
    - name: web-portal
      port: 8081
      weight: 100
```

```yaml
# infra/routes/web-integration-route.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: web-integration-route
  namespace: default
spec:
  parentRefs:
  - name: frontend-gateway
    sectionName: http
  hostnames:
  - "api.example.com"
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /web-integration
    backendRefs:
    - name: web-integration-astro
      port: 8082
      weight: 100
```

### 로드 밸런싱 전략

#### 1. Weight 기반 트래픽 분배

```yaml
backendRefs:
- name: web-main-v1
  port: 8080
  weight: 80
- name: web-main-v2
  port: 8080
  weight: 20  # Canary deployment
```

#### 2. SessionAffinity (Sticky Session)

```yaml
backendRefs:
- name: web-main
  port: 8080
sessionAffinity:
  type: ClientIP
  clientIP:
    timeoutSeconds: 3600
```

#### 3. Circuit Breaker & Retries

```yaml
rules:
- matches:
  - path:
      type: PathPrefix
      value: /web-main
  backendRefs:
  - name: web-main
    port: 8080
  retries:
    attempts: 3
    backoffPolicy: Exponential
    resetTimeout: 30s
  timeouts:
    request: 30s
    backendRequest: 30s
```

### 배포 전략

#### 1. Service & Deployment

```yaml
# infra/deployments/web-main-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-main
  namespace: default
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: web-main
  template:
    metadata:
      labels:
        app: web-main
        version: v1
    spec:
      containers:
      - name: web-main
        image: my-registry/web-main:latest
        ports:
        - containerPort: 8080
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8080
          initialDelaySeconds: 10
          periodSeconds: 5
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"

---
apiVersion: v1
kind: Service
metadata:
  name: web-main
  namespace: default
spec:
  type: ClusterIP
  selector:
    app: web-main
  ports:
  - port: 8080
    targetPort: 8080
```

### iframe URL 변환

운영 환경에서는 iframe URL을 Gateway API 경로로 변환합니다.

```typescript
// packages/web-main/src/utils/get-service-url.ts
export function getServiceUrl(serviceId: string): string {
  const isDev = process.env.NODE_ENV === 'development'
  const apiHost = process.env.REACT_APP_API_HOST || 'api.example.com'

  const urls = {
    portal: isDev ? 'http://localhost:8081' : `https://${apiHost}/web-portal/`,
    products: isDev ? 'http://localhost:8082' : `https://${apiHost}/web-integration/`,
  }

  return urls[serviceId] || urls[serviceId]
}
```

### 서비스 디스커버리

K8s DNS를 통한 자동 서비스 디스커버리:

```bash
# K8s 내부에서 다른 서비스 호출
curl http://web-portal.default.svc.cluster.local:8081/api/users

# Pod에서 환경 변수 사용
WEB_PORTAL_SERVICE_HOST=web-portal.default.svc.cluster.local
WEB_PORTAL_SERVICE_PORT=8081
```

---

## 서비스 확장 가이드

### 새 서비스 추가 절차

#### 단계 1: 서비스 생성

```bash
# Next.js 기반 서비스 생성
pnpm create next-app@latest packages/web-new-service \
  --typescript \
  --tailwind \
  --eslint

# 또는 Astro 기반 서비스 생성
pnpm create astro@latest packages/web-new-service
```

#### 단계 2: 포트 설정

포트는 808X 규칙을 따릅니다.
- 8080: web-main
- 8081: web-portal
- 8082: web-integration-astro
- **8083**: 첫 번째 새 서비스 ← 여기부터
- **8084**: 두 번째 새 서비스
- **808X**: 순차적으로 할당

**Next.js 포트 설정** (`packages/web-new-service/next.config.js`):
```javascript
module.exports = {
  // ...
  experimental: {
    // ...
  },
}
```

**Astro 포트 설정** (`packages/web-new-service/astro.config.mjs`):
```javascript
export default defineConfig({
  server: {
    port: 8083,
    host: true,
  }
})
```

#### 단계 3: pnpm scripts 추가

루트 `package.json`에 script 추가:

```json
{
  "scripts": {
    "dev:new-service": "pnpm --filter web-new-service dev"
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

#### 단계 5: shared-types 정의 (선택사항)

`packages/shared-types/src/index.ts`에 타입 추가:

```typescript
import { z } from 'zod'

export const NewServiceDataSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.date(),
})

export type NewServiceData = z.infer<typeof NewServiceDataSchema>
```

#### 단계 6: 의존성 추가

`packages/web-new-service/package.json`:

```json
{
  "dependencies": {
    "@sample/shared-types": "workspace:*"
  }
}
```

#### 단계 7: iframe 통합

web-main에서 새 서비스 추가:

```typescript
// packages/web-main/src/app/page.tsx
const services: Service[] = [
  // ... 기존 서비스들
  {
    id: 'new-service',
    name: 'New Service',
    url: isDev ? 'http://localhost:8083' : '/web-new-service/',
    icon: '🆕',
    color: 'from-green-500 to-green-600',
    description: 'New service description'
  }
]
```

#### 단계 8: Gateway API 설정 업데이트 (운영 환경)

```yaml
# infra/deployments/web-new-service-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-new-service
  namespace: default
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web-new-service
  template:
    metadata:
      labels:
        app: web-new-service
    spec:
      containers:
      - name: web-new-service
        image: my-registry/web-new-service:latest
        ports:
        - containerPort: 8083

---
apiVersion: v1
kind: Service
metadata:
  name: web-new-service
  namespace: default
spec:
  type: ClusterIP
  selector:
    app: web-new-service
  ports:
  - port: 8083
    targetPort: 8083

---
# infra/routes/web-new-service-route.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: web-new-service-route
  namespace: default
spec:
  parentRefs:
  - name: frontend-gateway
    sectionName: http
  hostnames:
  - "api.example.com"
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /web-new-service
    backendRefs:
    - name: web-new-service
      port: 8083
      weight: 100
```

---

## 포트 할당 규칙

### 규칙

- **808X**: 프론트엔드 서비스
- **X**: 서비스 번호 (0부터 시작)
- **예**:
  - 8080: web-main
  - 8081: web-portal
  - 8082: web-integration-astro
  - 8083: 첫 번째 새 서비스
  - 8084: 두 번째 새 서비스

### 현재 할당 현황

```
├── 8080 | web-main           | ✓ 할당됨
├── 8081 | web-portal         | ✓ 할당됨
├── 8082 | web-integration-astro | ✓ 할당됨
├── 8083 | [예약됨]           | 다음 서비스
├── 8084 | [예약됨]           | 다음다음 서비스
└── 808X | ...                | 추가 서비스
```

### 포트 변경 방법

임시로 포트를 변경하려면:

```bash
# 환경 변수로 포트 지정
PORT=3000 pnpm dev:web-main

# 또는 .env.local 파일 사용
echo "PORT=3000" > packages/web-main/.env.local
```

---

## CORS 및 보안

### 개발 환경 CORS

개발 환경에서는 각 서비스가 독립적인 포트에서 실행되므로 CORS 설정이 필요할 수 있습니다.

#### web-main에서 다른 서비스 호출 예시

```typescript
// packages/web-main/src/utils/api.ts
export async function fetchData(serviceId: string, endpoint: string) {
  const baseUrl = process.env.NODE_ENV === 'development'
    ? {
        portal: 'http://localhost:8081',
        products: 'http://localhost:8082',
      }[serviceId]
    : `/web-${serviceId}`

  const response = await fetch(`${baseUrl}${endpoint}`)
  return response.json()
}
```

#### CORS 헤더 설정 (web-portal)

```typescript
// packages/web-portal/src/pages/api/[...route].ts
export async function get(context: APIContext) {
  const response = new Response(JSON.stringify(data))

  // 개발 환경에서만 CORS 허용
  if (import.meta.env.DEV) {
    response.headers.set('Access-Control-Allow-Origin', '*')
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE')
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  }

  return response
}
```

### 운영 환경 보안

운영 환경에서는 Gateway API가 모든 요청을 처리하므로:

1. **CORS 불필요**: 같은 도메인에서 요청
2. **자동 헤더 관리**: Gateway API가 필요한 헤더 자동 추가
3. **TLS 종료**: Gateway에서 HTTPS 처리

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: web-main-route
spec:
  parentRefs:
  - name: frontend-gateway
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /web-main
    filters:
    - type: RequestHeaderModifier
      requestHeaderModifier:
        add:
        - name: X-Service-Name
          value: web-main
        - name: X-Request-ID
          value: ""  # 자동 생성
    backendRefs:
    - name: web-main
      port: 8080
```

K8s Service가 Pod 간 통신을 자동으로 처리:
```bash
# Pod A에서 Pod B로 통신
curl http://web-portal.default.svc.cluster.local:8081/api/users
```

### iframe 보안

```tsx
<iframe
  src={serviceUrl}
  sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
  title={serviceName}
  style={{ width: '100%', height: '800px', border: 'none' }}
/>
```

**Sandbox 속성**:
- `allow-same-origin`: CORS 요청 허용
- `allow-scripts`: JavaScript 실행 허용
- `allow-popups`: 팝업 창 열기 허용
- `allow-forms`: 폼 제출 허용

---

## 배포 전략

### 1. Docker 기반 배포

각 서비스는 독립적인 Docker 컨테이너로 배포됩니다.

#### Dockerfile 예시

```dockerfile
# Dockerfile (web-main)
FROM node:20-alpine

WORKDIR /app

# pnpm 설치
RUN npm install -g pnpm

# 소스 복사
COPY . .

# 의존성 설치
RUN pnpm install --frozen-lockfile

# 빌드
RUN pnpm --filter web-main build

# 실행
EXPOSE 8080
CMD ["pnpm", "--filter", "web-main", "start"]
```

#### Docker Compose 설정 (로컬 테스트용)

개발과 프로덕션 배포의 중간 단계로 Docker Compose를 사용할 수 있습니다.

```yaml
version: '3.8'

services:
  web-main:
    build:
      context: .
      dockerfile: packages/web-main/Dockerfile
    ports:
      - "8080:8080"
    environment:
      NODE_ENV: production
      PORT: 8080
    networks:
      - frontend

  web-portal:
    build:
      context: .
      dockerfile: packages/web-portal/Dockerfile
    ports:
      - "8081:8081"
    environment:
      NODE_ENV: production
      PORT: 8081
    networks:
      - frontend

  web-integration-astro:
    build:
      context: .
      dockerfile: packages/web-integration-astro/Dockerfile
    ports:
      - "8082:8082"
    environment:
      NODE_ENV: production
      PORT: 8082
    networks:
      - frontend

networks:
  frontend:
    driver: bridge
```

### 2. Kubernetes (K8s) 배포

#### 디렉토리 구조
```
infra/
├── gateway/
│   ├── gatewayclass.yaml
│   └── gateway.yaml
├── routes/
│   ├── web-main-route.yaml
│   ├── web-portal-route.yaml
│   └── web-integration-route.yaml
└── deployments/
    ├── web-main-deployment.yaml
    ├── web-portal-deployment.yaml
    └── web-integration-deployment.yaml
```

#### 배포 명령어
```bash
# 1. Gateway 설정
kubectl apply -f infra/gateway/

# 2. Services & Deployments
kubectl apply -f infra/deployments/

# 3. Routes
kubectl apply -f infra/routes/

# 상태 확인
kubectl get gateway,httproutes,services,deployments
```

### 3. Kubernetes 배포 상세

K8s 배포는 이미 위의 "운영 환경 > Kubernetes Gateway API 설정" 섹션에서 상세히 다루었습니다.

#### 핵심 리소스

**Deployment** (web-main-deployment.yaml)
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-main
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web-main
  template:
    metadata:
      labels:
        app: web-main
    spec:
      containers:
      - name: web-main
        image: my-registry/web-main:latest
        ports:
        - containerPort: 8080
        livenessProbe:
          httpGet:
            path: /
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
```

### 3. 배포 체계

```
Git Push
   ↓
CI/CD Pipeline (GitHub Actions / GitLab CI)
   ↓
  ├─ Build Images
  ├─ Run Tests
  ├─ Push to Registry
  └─ Deploy to K8s/Docker
```

---

## 서비스 간 통신 인프라

마이크로서비스 아키텍처에서 서비스 간 데이터 공유, 메타데이터 관리, ID 생성 규칙을 표준화합니다.

### 1. 공유 데이터 타입 (shared-types)

모든 서비스가 사용하는 공통 타입을 `packages/shared-types`에서 관리합니다.

```typescript
// packages/shared-types/src/index.ts
import { z } from 'zod'

// ============ User Types ============
export const UserSchema = z.object({
  id: z.string().startsWith('usr_'),  // ID 규칙
  email: z.string().email(),
  name: z.string(),
  role: z.enum(['admin', 'user', 'viewer']),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export type User = z.infer<typeof UserSchema>

// ============ Product Types ============
export const ProductSchema = z.object({
  id: z.string().startsWith('prd_'),
  name: z.string(),
  price: z.number().positive(),
  sku: z.string(),
  metadata: z.record(z.unknown()).optional(),
})

export type Product = z.infer<typeof ProductSchema>

// ============ Service Metadata ============
export const ServiceMetadataSchema = z.object({
  serviceId: z.string(),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  status: z.enum(['healthy', 'degraded', 'unhealthy']),
  lastCheck: z.date(),
  requestCount: z.number(),
})

export type ServiceMetadata = z.infer<typeof ServiceMetadataSchema>
```

### 2. ID 생성 규칙

서비스마다 고유한 ID 프리픽스를 사용합니다.

```typescript
// packages/shared-types/src/id-generator.ts
import { randomUUID } from 'crypto'

type IDPrefix = 'usr' | 'prd' | 'ord' | 'ana' | 'svc'

const prefixes: Record<IDPrefix, string> = {
  usr: 'usr',       // User
  prd: 'prd',       // Product
  ord: 'ord',       // Order
  ana: 'ana',       // Analytics
  svc: 'svc',       // Service
}

export function generateId(prefix: IDPrefix): string {
  const uuid = randomUUID().replace(/-/g, '').slice(0, 12)
  return `${prefixes[prefix]}_${uuid}`
}

// 사용 예
const userId = generateId('usr')      // usr_a1b2c3d4e5f6
const productId = generateId('prd')   // prd_f6e5d4c3b2a1
```

### 3. iframe 간 데이터 공유

#### 3.1 메시지 기반 통신 (PostMessage API)

```typescript
// packages/web-main/src/utils/iframe-bridge.ts
export interface IFrameMessage<T = unknown> {
  source: string        // 발신 서비스 (web-main, web-portal, ...)
  target: string        // 수신 서비스
  type: string          // 메시지 타입 (USER_CHANGED, PRODUCT_UPDATED, ...)
  payload: T
  timestamp: number
  requestId: string     // 추적용 ID
}

export class IFrameBridge {
  private listeners: Map<string, Set<(msg: IFrameMessage) => void>> = new Map()

  /**
   * iframe에 메시지 전송
   */
  sendToFrame(
    frameElement: HTMLIFrameElement,
    message: IFrameMessage
  ): void {
    frameElement.contentWindow?.postMessage(
      {
        ...message,
        timestamp: Date.now(),
        requestId: generateId('req'),
      },
      '*'  // 운영 환경에서는 특정 도메인으로 제한
    )
  }

  /**
   * iframe으로부터 메시지 수신
   */
  onMessage(type: string, callback: (msg: IFrameMessage) => void): void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set())
    }
    this.listeners.get(type)!.add(callback)
  }

  /**
   * 글로벌 postMessage 리스너 등록
   */
  registerListener(): void {
    window.addEventListener('message', (event) => {
      const message = event.data as IFrameMessage

      // 운영 환경에서는 origin 검증
      if (process.env.NODE_ENV === 'production') {
        if (!this.isValidOrigin(event.origin)) return
      }

      const callbacks = this.listeners.get(message.type)
      callbacks?.forEach(cb => cb(message))
    })
  }

  private isValidOrigin(origin: string): boolean {
    const allowedOrigins = [
      'https://api.example.com',
      'https://localhost',
    ]
    return allowedOrigins.includes(origin)
  }
}

export const iframeBridge = new IFrameBridge()
iframeBridge.registerListener()
```

#### 3.2 사용 예시

```typescript
// web-main에서 사용자 정보 변경
iframeBridge.sendToFrame(portalIFrame, {
  source: 'web-main',
  target: 'web-portal',
  type: 'USER_CHANGED',
  payload: {
    userId: 'usr_123',
    name: 'John Doe',
    role: 'admin',
  },
  timestamp: 0,
  requestId: '',
})

// web-portal에서 수신
iframeBridge.onMessage('USER_CHANGED', (msg) => {
  const { userId, name, role } = msg.payload as User
  updateUserProfile(userId, { name, role })
})
```

### 4. 서비스 메타데이터 레지스트리

각 서비스는 자신의 상태와 정보를 레지스트리에 등록합니다.

```typescript
// packages/shared-types/src/service-registry.ts
export interface ServiceRegistry {
  [serviceId: string]: ServiceMetadata
}

// 백엔드 API (각 서비스에 구현)
// GET /api/health
// {
//   status: 'healthy' | 'degraded' | 'unhealthy',
//   version: '1.0.0',
//   timestamp: 1234567890,
//   requestCount: 1000,
// }

// web-main에서 모든 서비스 상태 확인
export async function checkServiceHealth(): Promise<ServiceRegistry> {
  const services = ['web-portal', 'web-integration-astro']
  const registry: ServiceRegistry = {}

  for (const service of services) {
    const url = getServiceUrl(service)
    try {
      const res = await fetch(`${url}/api/health`, { timeout: 5000 })
      const data = await res.json()

      registry[service] = {
        serviceId: service,
        version: data.version,
        status: data.status,
        lastCheck: new Date(),
        requestCount: data.requestCount,
      }
    } catch (error) {
      registry[service] = {
        serviceId: service,
        version: '0.0.0',
        status: 'unhealthy',
        lastCheck: new Date(),
        requestCount: 0,
      }
    }
  }

  return registry
}
```

### 5. 데이터 동기화 패턴

#### 5.1 Event-Driven Synchronization

```typescript
// packages/web-portal/src/pages/api/events.ts
// Server-Sent Events (SSE)로 변경사항 푸시

export async function handleSSE(req: Request, res: Response) {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const sendEvent = (event: string, data: unknown) => {
    res.write(`event: ${event}\n`)
    res.write(`data: ${JSON.stringify(data)}\n\n`)
  }

  // 초기 상태 전송
  sendEvent('INIT', { timestamp: Date.now() })

  // 5초마다 하트비트
  const interval = setInterval(() => {
    sendEvent('HEARTBEAT', { timestamp: Date.now() })
  }, 5000)

  res.on('close', () => {
    clearInterval(interval)
  })
}
```

```typescript
// web-main에서 이벤트 수신
export function subscribeToServiceEvents(serviceId: string) {
  const url = getServiceUrl(serviceId)
  const eventSource = new EventSource(`${url}/api/events`)

  eventSource.on('USER_UPDATED', (event) => {
    const user = JSON.parse(event.data) as User
    updateLocalState(user)
  })

  eventSource.on('PRODUCT_UPDATED', (event) => {
    const product = JSON.parse(event.data) as Product
    updateProductCache(product)
  })

  return eventSource
}
```

#### 5.2 Request-Response Pattern

```typescript
// 간단한 동기식 데이터 조회
export async function fetchUserFromPortal(userId: string): Promise<User> {
  const portalUrl = getServiceUrl('web-portal')
  const response = await fetch(`${portalUrl}/api/users/${userId}`)

  if (!response.ok) {
    throw new Error(`Failed to fetch user: ${response.statusText}`)
  }

  const data = await response.json()
  return UserSchema.parse(data)  // Zod 검증
}
```

### 6. 운영 환경에서의 통신

K8s 환경에서는 Service DNS를 사용합니다.

```typescript
// packages/web-main/src/utils/service-discovery.ts
export function getServiceEndpoint(serviceName: string): string {
  if (process.env.NODE_ENV === 'development') {
    const ports: Record<string, number> = {
      'web-portal': 8081,
      'web-integration-astro': 8082,
    }
    return `http://localhost:${ports[serviceName] || 8080}`
  }

  // K8s에서는 DNS 기반 service discovery
  const namespace = process.env.K8S_NAMESPACE || 'default'
  return `http://${serviceName}.${namespace}.svc.cluster.local`
}
```

---

## 문제 해결

### 1. 포트 충돌

```bash
# 포트 확인 (macOS/Linux)
lsof -i :8080

# 포트 확인 (Windows)
netstat -ano | findstr :8080

# 프로세스 종료 (macOS/Linux)
kill -9 <PID>

# 프로세스 종료 (Windows)
taskkill /PID <PID> /F
```

### 2. 서비스 시작 실패

```bash
# 개별 서비스 실행으로 에러 확인
pnpm dev:web-main

# 의존성 재설치
pnpm install

# 캐시 초기화
pnpm store prune
```

### 3. iframe CORS 에러

**증상**: 개발자 도구에서 CORS 에러 표시

**해결책**:
1. 서비스가 올바른 포트에서 실행 중인지 확인
2. iframe URL이 정확한지 확인
3. 서비스가 CORS 헤더를 반환하는지 확인

```typescript
// web-portal/astro.config.mjs
export default defineConfig({
  server: {
    port: 8081,
    host: '0.0.0.0',
    cors: true,
  }
})
```

### 4. K8s Gateway API 문제

**증상**: HTTPRoute가 적용되지 않음

**원인**:
- GatewayClass가 설치되지 않음
- HTTPRoute의 parentRef가 잘못됨

**해결책**:
```bash
# Gateway API CRD 확인
kubectl get gatewayclasses

# HTTPRoute 상태 확인
kubectl describe httproute web-main-route

# Gateway 로그 확인
kubectl logs -f -l app=gateway-api
```

### 5. 서비스 디스커버리 실패

**증상**: Pod 간 통신 불가

**원인**:
- DNS 설정 오류
- 네트워크 정책 제한

**해결책**:
```bash
# DNS 테스트
kubectl run -it --rm debug --image=nicolaka/netshoot -- \
  nslookup web-main.default.svc.cluster.local

# 네트워크 정책 확인
kubectl get networkpolicies

# Pod 간 통신 테스트
kubectl exec -it <pod-name> -- curl http://web-portal.default.svc.cluster.local:8081
```

---

## 체크리스트

### 새 서비스 추가 체크리스트

**개발 환경**:
- [ ] 서비스 폴더 생성 (`packages/web-new-service`)
- [ ] 프레임워크 설정 (Next.js / Astro)
- [ ] 포트 설정 (808X 규칙 준수)
- [ ] `pnpm dev:new-service` 스크립트 추가
- [ ] `pnpm dev:all` 스크립트 업데이트
- [ ] `shared-types`에 타입 정의 추가
- [ ] ID 프리픽스 추가 (필요시)
- [ ] Health check 엔드포인트 구현
- [ ] web-main의 service 목록에 추가

**공유 인프라**:
- [ ] `iframeBridge` 메시지 타입 정의
- [ ] 이벤트 핸들러 등록
- [ ] README.md 업데이트
- [ ] E2E 테스트 추가 (web-e2e-template)

**운영 환경**:
- [ ] Dockerfile 생성
- [ ] K8s Deployment 작성
- [ ] K8s Service 작성
- [ ] Gateway API HTTPRoute 생성

### K8s 배포 체크리스트

**배포 전 준비**:
- [ ] 모든 서비스가 최신 코드로 빌드됨
- [ ] 환경 변수 설정 (NODE_ENV=production, K8S_NAMESPACE 등)
- [ ] Docker 이미지 빌드 및 레지스트리 푸시
- [ ] Health check 엔드포인트 동작 확인

**K8s 리소스 배포**:
- [ ] GatewayClass 설치 (Gateway API 구현체)
- [ ] Gateway 리소스 배포 (`infra/gateway/gateway.yaml`)
- [ ] Service & Deployment 배포 (`infra/deployments/*.yaml`)
- [ ] HTTPRoute 배포 (`infra/routes/*.yaml`)

**검증 및 모니터링**:
- [ ] Gateway/HTTPRoute 상태 확인
- [ ] Pod 간 DNS 디스커버리 작동 확인
- [ ] Service 상태 확인
- [ ] 로드 밸런싱 작동 확인
- [ ] TLS/HTTPS 설정 (cert-manager)
- [ ] 모니터링 및 로깅 설정 (Prometheus, ELK 등)
- [ ] 성능 테스트 완료
- [ ] 자동 스케일링 설정 (HPA)

---

## 참고자료

### Kubernetes & Gateway API
- [K8s Gateway API](https://gateway-api.sigs.k8s.io/)
- [K8s 시작 가이드](https://kubernetes.io/ko/docs/setup/)
- [K8s Service Discovery](https://kubernetes.io/ko/docs/concepts/services-networking/service/)
- [K8s DNS](https://kubernetes.io/ko/docs/concepts/services-networking/dns-pod-service/)

### 프레임워크
- [Next.js 배포](https://nextjs.org/docs/deployment)
- [Astro 배포](https://docs.astro.build/en/guides/deploy/)

### 배포 & 인프라
- [Docker 공식 가이드](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [cert-manager](https://cert-manager.io/) - TLS 인증서 관리

### 개발 도구
- [Zod - TypeScript 스키마 검증](https://zod.dev/)
- [pnpm - 패키지 매니저](https://pnpm.io/)
- [PostMessage API](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)
- [Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)
