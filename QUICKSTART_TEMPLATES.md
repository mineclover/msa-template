# 빠른 시작: 템플릿 & 시각화 (Quick Start: Templates & Visualization)

> 새로운 서비스를 생성하고 메타데이터를 시각화하는 방법을 안내합니다.

## 1. 새 서비스 생성 (Creating New Service)

### 1.1 CLI 도구를 사용한 빠른 생성

```bash
# React 서비스 생성 (기본값)
pnpm generate:service --name=my-service

# Astro 서비스 생성
pnpm generate:service --name=my-service --framework=astro --port=8083

# Vue 서비스 생성
pnpm generate:service --name=analytics --framework=vue --port=8084

# 상세 옵션 포함
pnpm generate:service \
  --name=my-service \
  --framework=react \
  --port=8083 \
  --description="My custom service"
```

### 1.2 CLI 옵션

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|-------|------|
| `--name` | string | 필수 | 서비스 이름 (kebab-case) |
| `--framework` | enum | react | 프레임워크 (react, astro, vue, svelte) |
| `--port` | number | 8083+ | 포트 번호 |
| `--description` | string | "{name} service" | 서비스 설명 |

### 1.3 생성되는 파일 구조

```
packages/web-my-service/
├── package.json                 # 설정 및 스크립트
├── tsconfig.json               # TypeScript 설정
├── vite.config.ts             # Vite 설정 (React, Vue, Svelte)
├── astro.config.mjs           # Astro 설정 (Astro only)
├── src/
│   ├── services/
│   │   ├── my-service.service.ts       # 비즈니스 로직
│   │   └── my-service.service.ts       # (템플릿에서 생성)
│   ├── repositories/
│   ├── utils/
│   ├── types/
│   ├── components/
│   └── __tests__/
│       ├── unit/
│       │   └── my-service.service.test.ts  # 유닛 테스트
│       └── integration/
└── README.md
```

### 1.4 생성 후 다음 단계

```bash
# 1. 생성된 서비스 디렉토리로 이동
cd packages/web-my-service

# 2. 개발 서버 시작
pnpm dev

# 3. 브라우저에서 확인
# http://localhost:8083 (할당된 포트)

# 4. 코드 수정 및 테스트
pnpm test:watch

# 5. 빌드
pnpm build
```

---

## 2. 템플릿 커스터마이징

### 2.1 서비스 템플릿 위치

```
templates/service-scaffold/
├── package.json.template
├── tsconfig.json.template
├── vite.config.ts.template
└── src/
    ├── services/
    │   └── example.service.ts.template
    ├── repositories/
    │   └── example.repository.ts.template
    └── __tests__/
        ├── unit/
        │   └── example.service.test.ts.template
        └── integration/
            └── example.service.integration.test.ts.template
```

### 2.2 템플릿 변수 목록

| 변수 | 예제 | 설명 |
|------|------|------|
| `{{serviceName}}` | web-my-service | 서비스 이름 (kebab-case) |
| `{{ServiceName}}` | MyService | 서비스 이름 (PascalCase) |
| `{{serviceName}}` | myService | 서비스 이름 (camelCase) |
| `{{port}}` | 8083 | 포트 번호 |
| `{{framework}}` | react | 프레임워크 |
| `{{jsxSetting}}` | react-jsx | JSX 설정 |
| `{{devCommand}}` | vite --port 8083 | 개발 서버 명령어 |

### 2.3 템플릿 수정

```bash
# 1. 템플릿 파일 수정
vim templates/service-scaffold/src/services/example.service.ts.template

# 2. 변수 추가 (필요시)
# {{myCustomVariable}}를 템플릿에 추가

# 3. scripts/generate-service.ts 수정
# variables 객체에 새 변수 추가
const variables = {
  // ... 기존 변수
  myCustomVariable: 'value',
}

# 4. 테스트
pnpm generate:service --name=test-service
```

---

## 3. 메타데이터 시각화 대시보드

### 3.1 대시보드 접근

```bash
# 1. 개발 서버 시작
pnpm dev

# 2. web-main이 자동으로 실행됨 (http://localhost:8080)

# 3. 대시보드 페이지 접근
# http://localhost:8080/metadata
```

### 3.2 대시보드 기능

#### 시스템 통계 (System Statistics)
- **전체 서비스**: 등록된 모든 서비스 수
- **정상 서비스**: healthy 상태의 서비스 수
- **전체 엔드포인트**: 모든 서비스의 엔드포인트 합계
- **가동 시간**: 시스템 시작 후 경과 시간

#### 서비스 상태 (Service Status)
- **이름**: 서비스 명
- **상태**: healthy(녹색), degraded(노란색), unhealthy(빨간색)
- **포트**: 서비스 포트 번호
- **프레임워크**: 사용 프레임워크 (React, Astro 등)
- **엔드포인트**: 해당 서비스의 API 엔드포인트 수
- **버전**: 서비스 버전

#### 상세 정보 (Detailed Information)
서비스를 클릭하면 상세 정보가 표시됩니다:
- 서비스 ID
- Base URL
- 상태
- 버전
- Circuit Breaker 상태
  - 현재 상태 (closed, open, half-open)
  - 실패 횟수
  - 성공률
  - 평균 응답 시간

### 3.3 대시보드 컴포넌트 위치

```
packages/web-main/src/
├── components/
│   └── MetadataVisualization.tsx    # 메인 컴포넌트
└── pages/
    └── Metadata.tsx                  # 페이지 컴포넌트
```

### 3.4 자신의 서비스에 대시보드 임베드하기

```typescript
// 다른 서비스에서 사용하기

import MetadataVisualization from '@sample/web-main/components/MetadataVisualization'

export function MyComponent() {
  return (
    <div>
      <h1>시스템 현황</h1>
      <MetadataVisualization />
    </div>
  )
}
```

### 3.5 대시보드 갱신 주기

- 자동 갱신: 5초마다
- 수동 갱신: 페이지 새로고침 (F5)

---

## 4. 실제 사용 시나리오

### 시나리오 1: 새로운 백엔드 서비스 추가

```bash
# Step 1: 서비스 생성
pnpm generate:service --name=payment-service --framework=react --port=8083

# Step 2: 비즈니스 로직 구현
cd packages/web-payment-service
vim src/services/payment.service.ts

# Step 3: API 엔드포인트 작성
vim src/api/handlers/payment.handler.ts

# Step 4: 데이터베이스 스키마 작성
mkdir -p db/migrations
vim db/migrations/001_create_payment_table.sql

# Step 5: 테스트 작성
vim src/__tests__/unit/payment.service.test.ts
pnpm test

# Step 6: 서비스 시작
pnpm dev

# Step 7: 대시보드에서 확인
# http://localhost:8080/metadata
```

### 시나리오 2: 새로운 프론트엔드 서비스 추가

```bash
# Step 1: Astro 기반 서비스 생성
pnpm generate:service --name=blog --framework=astro --port=8084

# Step 2: 페이지 작성
cd packages/web-blog
vim src/pages/index.astro

# Step 3: 컴포넌트 작성
mkdir -p src/components
vim src/components/BlogCard.astro

# Step 4: 개발 및 테스트
pnpm dev

# Step 5: 빌드
pnpm build

# Step 6: 대시보드에서 확인
# http://localhost:8080/metadata
```

### 시나리오 3: 기존 서비스에 기능 추가

```bash
# Step 1: 서비스 구조 확인
ls packages/web-existing-service/src/

# Step 2: 기능 개발
vim packages/web-existing-service/src/services/new-feature.service.ts

# Step 3: 템플릿 사용 (선택)
# templates/에서 템플릿 파일을 복사하여 수정

# Step 4: 테스트
cd packages/web-existing-service
pnpm test

# Step 5: 개발 서버에서 확인
pnpm dev

# Step 6: 대시보드에서 상태 확인
# http://localhost:8080/metadata
```

---

## 5. 트러블슈팅

### Q: "서비스 이름이 필수입니다" 에러

```bash
# ❌ 잘못된 사용
pnpm generate:service

# ✓ 올바른 사용
pnpm generate:service --name=my-service
```

### Q: 포트가 이미 사용 중인 경우

```bash
# 다른 포트 지정
pnpm generate:service --name=my-service --port=8090

# 또는 기존 프로세스 종료
# macOS/Linux: lsof -i :8083
# Windows: netstat -ano | findstr :8083
```

### Q: 템플릿 파일이 없는 경우

```bash
# 확인할 것:
# 1. templates/service-scaffold/ 디렉토리 존재
# 2. 필요한 템플릿 파일 존재 (*.template)
# 3. 파일 권한 확인 (chmod +r)

# 템플릿 생성 (필요시)
mkdir -p templates/service-scaffold/src/services
touch templates/service-scaffold/package.json.template
```

### Q: 대시보드에 서비스가 표시되지 않는 경우

```bash
# 확인할 것:
# 1. web-main 서비스가 실행 중인가?
#    pnpm dev:main

# 2. 다른 서비스도 실행 중인가?
#    pnpm dev (모든 서비스)

# 3. ServiceRegistry에 등록했는가?
#    defaultRegistry.register({...})

# 4. 브라우저 콘솔에서 에러 확인
#    개발자 도구 (F12) > Console
```

---

## 6. 체크리스트

### 서비스 생성 완료 체크리스트

- [ ] `pnpm generate:service` 실행
- [ ] 디렉토리 구조 생성 확인
- [ ] package.json 수정 확인 (포트, 프레임워크)
- [ ] `pnpm dev` 또는 `pnpm dev:{serviceName}` 실행
- [ ] http://localhost:{port} 에서 서비스 확인
- [ ] 대시보드에 서비스 표시 확인 (http://localhost:8080/metadata)
- [ ] 기본 테스트 실행 (`pnpm test`)
- [ ] 커밋 및 PR 생성

### 대시보드 활용 체크리스트

- [ ] 시스템 통계 확인
- [ ] 모든 서비스 상태 확인
- [ ] Circuit Breaker 상태 확인
- [ ] 엔드포인트 수 확인
- [ ] 서비스 가용성 모니터링
- [ ] 필요시 대시보드 커스터마이징

---

## 7. 참고 자료

- [TEMPLATE_GUIDE.md](./TEMPLATE_GUIDE.md) - 상세 템플릿 가이드
- [NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md) - 명명 규칙
- [SERVICE_STANDARDS.md](./SERVICE_STANDARDS.md) - 서비스 표준
- [README.md](./README.md) - 프로젝트 개요
- [STANDARDIZATION_INDEX.md](./STANDARDIZATION_INDEX.md) - 전체 표준 색인

---

## 8. 다음 단계

1. **첫 번째 서비스 생성**
   ```bash
   pnpm generate:service --name=my-first-service
   ```

2. **대시보드 확인**
   ```bash
   pnpm dev
   # http://localhost:8080/metadata
   ```

3. **비즈니스 로직 구현**
   - 서비스 클래스 수정
   - API 엔드포인트 구현
   - 데이터베이스 스키마 작성

4. **테스트 작성**
   - 유닛 테스트 (최소 80%)
   - 통합 테스트
   - E2E 테스트

5. **배포**
   - 로컬 테스트 완료
   - PR 생성 및 리뷰
   - main 브랜치에 머지
   - 운영 환경 배포 (K8s)

행운을 빕니다! 🚀
