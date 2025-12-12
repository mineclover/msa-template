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

이 프로젝트는 프론트엔드 마이크로서비스 아키텍처를 구현합니다. 각 서비스는 독립적인 포트에서 실행되며, 개발 환경에서는 다중 포트로 병렬 실행하고, 운영 환경에서는 Nginx reverse proxy를 통해 단일 포트로 통합됩니다.

### 핵심 특징

- **서비스 독립성**: 각 서비스는 독립적으로 개발, 빌드, 배포 가능
- **포트 기반 분리**: 개발 환경에서 명확한 포트 할당으로 서비스 구분
- **iframe 통합**: 브라우저 환경에서 안전한 서비스 간 통합
- **Nginx 기반 프록시**: 운영 환경에서 location 기반 라우팅
- **확장 가능한 구조**: 새로운 서비스 추가를 위한 표준화된 절차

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

운영 환경에서는 Nginx reverse proxy가 모든 서비스 요청을 라우팅합니다.

```
Internet
    │
    └──→ Nginx (Port 80)
         │
         ├──→ Location /web-main/     → web-main:8080 (Round Robin)
         ├──→ Location /web-portal/   → web-portal:8081 (Round Robin)
         └──→ Location /web-integration/ → web-integration:8082 (Round Robin)
```

### Nginx 설정

#### 기본 설정 (`nginx.conf`)

```nginx
upstream web_main {
  least_conn;
  server web-main-1:8080;
  server web-main-2:8080;
  server web-main-3:8080;
}

upstream web_portal {
  least_conn;
  server web-portal-1:8081;
  server web-portal-2:8081;
}

upstream web_integration {
  ip_hash;
  server web-integration-1:8082;
  server web-integration-2:8082;
}

server {
  listen 80;
  server_name _;

  # web-main 라우팅
  location /web-main/ {
    proxy_pass http://web_main/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 30s;
    proxy_connect_timeout 30s;
  }

  # web-portal 라우팅
  location /web-portal/ {
    proxy_pass http://web_portal/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  # web-integration 라우팅
  location /web-integration/ {
    proxy_pass http://web_integration/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

### 로드 밸런싱 전략

#### 1. Least Connections (least_conn)
- 활동 연결 수가 가장 적은 서버에 요청 전달
- **용도**: 연결 시간이 길거나 불균등한 요청에 적합
- **예**: 파일 다운로드, WebSocket 등

```nginx
upstream web_main {
  least_conn;
  server web-main-1:8080 weight=2;
  server web-main-2:8080;
  server web-main-3:8080 backup;
}
```

#### 2. Round Robin (기본)
- 순서대로 각 서버에 요청 전달
- **용도**: 모든 서버가 동일 성능일 때
- **예**: 일반 HTTP 요청

```nginx
upstream web_portal {
  server web-portal-1:8081;
  server web-portal-2:8081;
}
```

#### 3. IP Hash (ip_hash)
- 클라이언트 IP를 기반으로 같은 서버에 전달
- **용도**: 세션 유지, 상태 관리 필요시
- **예**: 사용자 세션, 캐시

```nginx
upstream web_integration {
  ip_hash;
  server web-integration-1:8082;
  server web-integration-2:8082;
}
```

#### 4. Weight (가중치)
- 성능이 다른 서버에 다른 가중치 할당
- **용도**: 고사양 서버에 더 많은 요청 전달

```nginx
upstream mixed {
  server web-main-1:8080 weight=3;
  server web-main-2:8080 weight=1;
}
```

### iframe URL 변환

운영 환경에서는 iframe URL을 Nginx proxy 경로로 변환해야 합니다.

```typescript
// packages/web-main/src/utils/get-service-url.ts
export function getServiceUrl(serviceId: string): string {
  const isDev = process.env.NODE_ENV === 'development'

  const urls = {
    portal: isDev ? 'http://localhost:8081' : '/web-portal/',
    products: isDev ? 'http://localhost:8082' : '/web-integration/',
  }

  return urls[serviceId] || urls[serviceId]
}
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

#### 단계 8: Nginx 설정 업데이트 (운영 환경)

```nginx
upstream web_new_service {
  least_conn;
  server web-new-service:8083;
}

server {
  # ... 기존 설정

  location /web-new-service/ {
    proxy_pass http://web_new_service/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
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

운영 환경에서는 Nginx가 모든 요청을 처리하므로:

1. **CORS 불필요**: 같은 도메인에서 요청
2. **Proxy Headers 관리**: X-Real-IP, X-Forwarded-For 등

```nginx
location /web-main/ {
  proxy_pass http://web_main/;

  # 클라이언트 정보 전달
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;

  # Host 헤더 유지
  proxy_set_header Host $host;
}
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

#### Docker Compose 설정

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
    restart: unless-stopped

  web-portal:
    build:
      context: .
      dockerfile: packages/web-portal/Dockerfile
    ports:
      - "8081:8081"
    environment:
      NODE_ENV: production
      PORT: 8081
    restart: unless-stopped

  web-integration-astro:
    build:
      context: .
      dockerfile: packages/web-integration-astro/Dockerfile
    ports:
      - "8082:8082"
    environment:
      NODE_ENV: production
      PORT: 8082
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - web-main
      - web-portal
      - web-integration-astro
    restart: unless-stopped
```

### 2. Kubernetes 배포

```yaml
# web-main-deployment.yaml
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

### 4. Nginx 502 Bad Gateway

**증상**: Nginx에서 502 에러 반환

**원인**:
- 업스트림 서버가 실행 중이 아님
- 잘못된 포트 설정

**해결책**:
```bash
# 업스트림 서버 상태 확인
curl http://localhost:8080

# Nginx 설정 검증
nginx -t

# Nginx 재시작
systemctl restart nginx
```

---

## 체크리스트

### 새 서비스 추가 체크리스트

- [ ] 서비스 폴더 생성 (`packages/web-new-service`)
- [ ] 프레임워크 설정 (Next.js / Astro)
- [ ] 포트 설정 (808X 규칙 준수)
- [ ] `pnpm dev:new-service` 스크립트 추가
- [ ] `pnpm dev:all` 스크립트 업데이트
- [ ] `shared-types`에 타입 정의 추가
- [ ] web-main의 service 목록에 추가
- [ ] README.md 업데이트
- [ ] Nginx 설정 업데이트 (운영 환경)
- [ ] Docker 설정 추가 (필요시)
- [ ] E2E 테스트 추가 (web-e2e-template)

### 운영 배포 체크리스트

- [ ] 모든 서비스가 최신 코드로 빌드됨
- [ ] 환경 변수 설정 (NODE_ENV=production)
- [ ] Docker 이미지 빌드 성공
- [ ] Docker Compose / Kubernetes 설정 검증
- [ ] Nginx 설정 검증 (`nginx -t`)
- [ ] 포트 할당 확인 (8080, 8081, 8082, ...)
- [ ] 헬스 체크 엔드포인트 설정
- [ ] 모니터링 및 로깅 설정
- [ ] SSL/TLS 설정 (HTTPS)
- [ ] 성능 테스트 완료

---

## 참고자료

- [Nginx 문서](https://nginx.org/en/docs/)
- [Docker 공식 가이드](https://docs.docker.com/)
- [Kubernetes 시작 가이드](https://kubernetes.io/ko/docs/setup/)
- [Next.js 프로덕션 배포](https://nextjs.org/docs/deployment)
- [Astro 배포 가이드](https://docs.astro.build/en/guides/deploy/)
