# 표준화 지수 (Standardization Index)

> 마이크로서비스 아키텍처 프로젝트의 모든 표준을 한눈에 볼 수 있는 종합 가이드입니다.

## 📋 문서 네비게이션 (Document Navigation)

### 아키텍처 및 설계 문서

| 문서 | 목적 | 주요 내용 |
|------|------|---------|
| [README.md](./README.md) | 프로젝트 개요 | 기술 스택, 서비스 구조, 빠른 시작 |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | 상세 아키텍처 | K8s Gateway API, Load Balancing, Health Checks |
| [SERVICE_STANDARDS.md](./SERVICE_STANDARDS.md) | 서비스 통신 표준 | Envelope Pattern, Circuit Breaker, Service Registry |

### 개발 표준 문서

| 문서 | 목적 | 주요 내용 |
|------|------|---------|
| [NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md) | 명명 규칙 | 서비스, 엔티티, API, DB, TypeScript, Git |
| [API_CONTRACT_STANDARDS.md](./API_CONTRACT_STANDARDS.md) | API 계약 | Request/Response, 에러 코드, Zod 스키마 |
| [DATABASE_SCHEMA_STANDARDS.md](./DATABASE_SCHEMA_STANDARDS.md) | DB 설계 | 테이블 설계, 인덱싱, 마이그레이션 |
| [TESTING_STANDARDS.md](./TESTING_STANDARDS.md) | 테스트 표준 | Unit, Integration, E2E 테스트 |

---

## 🎯 빠른 참조 (Quick Reference)

### 서비스 추가 (Adding New Service)

1. **디렉토리 생성**
   ```bash
   mkdir packages/web-{domain}-{framework}
   ```
   - 규칙: [NAMING_CONVENTIONS.md#서비스-명명-규칙](./NAMING_CONVENTIONS.md#1-서비스-명명-규칙-service-naming)

2. **포트 할당**
   ```
   8080: web-main
   8081: web-portal
   8082: web-integration-astro
   8083+: 새로운 서비스 순차 할당
   ```

3. **package.json 작성**
   ```json
   {
     "name": "@sample/web-{domain}-{framework}",
     "dependencies": {
       "@sample/shared-types": "workspace:*"
     }
   }
   ```

4. **API 엔드포인트 구현**
   - 참조: [API_CONTRACT_STANDARDS.md#1-api-요청-구조](./API_CONTRACT_STANDARDS.md#1-api-요청-구조-api-request-structure)
   - Envelope Pattern 사용
   - Zod 스키마 정의

5. **DB 테이블 설계**
   - 참조: [DATABASE_SCHEMA_STANDARDS.md#3-테이블-구조-예시](./DATABASE_SCHEMA_STANDARDS.md#3-테이블-구조-예시-table-structure-examples)
   - 명명 규칙: `{domain}_{entity}`

6. **테스트 작성**
   - 참조: [TESTING_STANDARDS.md](./TESTING_STANDARDS.md)
   - 최소 80% Unit Test 커버리지

7. **pnpm scripts 업데이트**
   ```json
   {
     "scripts": {
       "dev:new-service": "pnpm --filter web-new-service dev",
       "dev": "concurrently ... \"pnpm dev:new-service\""
     }
   }
   ```

---

## 🔑 핵심 표준 요약 (Key Standards Summary)

### 엔티티 ID 형식 (Entity ID Format)

```
{prefix}_{version}_{timestamp}_{uuid}
예: usr_v1_a1b2c3d4_f6e5d4c3
```

**프리픽스 목록**:
```
usr: User          prd: Product      ord: Order
req: Request       res: Response     ses: Session
evt: Event         mtr: Metric       ana: Analytics
btc: Batch         rol: Role         perm: Permission
cat: Category      inv: Inventory
```

더 자세한 내용: [NAMING_CONVENTIONS.md#2-엔티티-id-명명-규칙](./NAMING_CONVENTIONS.md#2-엔티티-id-명명-규칙-entity-id-naming)

### API Request/Response 구조 (API Envelope Pattern)

**요청**:
```typescript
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
```

**응답**:
```typescript
{
  success: true,
  code: 'SUCCESS',
  message: '...',
  context: {
    requestId: 'req_v1_...',
    responseId: 'res_v1_...',
    processingTime: 45
  },
  data: {...},
  pagination?: {...},
  errors?: [...]
}
```

더 자세한 내용: [API_CONTRACT_STANDARDS.md#1-api-요청-구조](./API_CONTRACT_STANDARDS.md#1-api-요청-구조-api-request-structure)

### 에러 코드 표준 (Error Code Standards)

```typescript
// 성공
SUCCESS (200), CREATED (201)

// 클라이언트 에러
BAD_REQUEST (400), UNAUTHORIZED (401), FORBIDDEN (403)
NOT_FOUND (404), CONFLICT (409), VALIDATION_ERROR (422)

// 서버 에러
INTERNAL_ERROR (500), SERVICE_UNAVAILABLE (503), TIMEOUT (504)
```

더 자세한 내용: [SERVICE_STANDARDS.md#6-에러-코드-및-상태-맵핑](./SERVICE_STANDARDS.md#6-에러-코드-및-상태-맵핑-error-codes--status-mapping)

### 명명 규칙 (Naming Conventions)

**서비스**: `web-{domain}-{framework}` (예: web-main, web-portal)
**DB 테이블**: `{domain}_{entity}` (예: user_profile, product_info)
**API 경로**: `/api/v1/{resource-plural}` (예: /api/v1/users)
**TypeScript 타입**: `PascalCase` (예: UserResponse, CreateOrderRequest)
**함수**: `camelCase` (예: getUserById, createOrder)
**환경 변수**: `UPPERCASE_WITH_UNDERSCORES` (예: DB_HOST, PORT)

더 자세한 내용: [NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md)

---

## 🔄 개발 워크플로우 (Development Workflow)

### 1. 기능 개발 (Feature Development)

1. **브랜치 생성**
   ```bash
   git checkout -b feature/user-authentication
   ```
   규칙: [NAMING_CONVENTIONS.md#9-브랜치-명명-규칙](./NAMING_CONVENTIONS.md#9-브랜치-명명-규칙-branch-naming)

2. **코드 작성 및 테스트**
   ```bash
   pnpm dev                    # 개발 서버 시작
   pnpm test:watch            # 테스트 실행 (watch mode)
   ```
   참조: [TESTING_STANDARDS.md](./TESTING_STANDARDS.md)

3. **테스트 커버리지 확인**
   ```bash
   pnpm test:coverage         # 80% 이상 필요
   ```

4. **코드 포맷팅**
   ```bash
   pnpm lint                  # biome 자동 수정
   ```

5. **커밋**
   ```bash
   git commit -m "feat(user-service): Add email verification"
   ```
   규칙: [NAMING_CONVENTIONS.md#8-깃-커밋-메시지-규칙](./NAMING_CONVENTIONS.md#8-깃-커밋-메시지-규칙-git-commit-message)

6. **PR 생성 및 리뷰**

### 2. 배포 (Deployment)

**개발 환경**:
```bash
pnpm dev:all                # 모든 서비스 동시 실행
```

**운영 환경** (Kubernetes):
```bash
kubectl apply -f k8s/gateway-api.yaml
kubectl apply -f k8s/services.yaml
kubectl apply -f k8s/deployments.yaml
```
참조: [ARCHITECTURE.md#kubernetes-gateway-api](./ARCHITECTURE.md)

---

## 🛠️ 프로젝트 구조 (Project Structure)

```
msa-template/
├── packages/
│   ├── shared-types/              # 공유 타입 및 표준
│   ├── web-main/                  # 메인 서비스 (8080)
│   ├── web-portal/                # 포탈 서비스 (8081)
│   ├── web-integration-astro/     # 통합 서비스 (8082)
│   └── ...
├── docs/
│   └── STANDARDIZATION_INDEX.md    # 이 파일
├── README.md                       # 프로젝트 개요
├── ARCHITECTURE.md                 # 아키텍처 상세
├── SERVICE_STANDARDS.md            # 서비스 통신 표준
├── NAMING_CONVENTIONS.md           # 명명 규칙
├── API_CONTRACT_STANDARDS.md       # API 계약 표준
├── DATABASE_SCHEMA_STANDARDS.md    # DB 설계 표준
└── TESTING_STANDARDS.md            # 테스트 표준
```

---

## ✅ 체크리스트

### 프로젝트 시작 체크리스트

- [ ] README.md 읽기 (기술 스택, 서비스 구조)
- [ ] `pnpm install` 실행
- [ ] `pnpm dev:all` 로 서비스 시작
- [ ] http://localhost:8080 방문 확인
- [ ] 표준 문서 읽기 (NAMING_CONVENTIONS, API_CONTRACT_STANDARDS 등)

### 새 서비스 추가 체크리스트

- [ ] [NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md) 서비스 명명 규칙 확인
- [ ] [API_CONTRACT_STANDARDS.md](./API_CONTRACT_STANDARDS.md) API 계약 학습
- [ ] [DATABASE_SCHEMA_STANDARDS.md](./DATABASE_SCHEMA_STANDARDS.md) DB 설계 학습
- [ ] [TESTING_STANDARDS.md](./TESTING_STANDARDS.md) 테스트 표준 확인
- [ ] 새 서비스 스캐폴드 생성
- [ ] API 엔드포인트 구현 (Envelope Pattern 사용)
- [ ] 데이터베이스 테이블 설계
- [ ] 단위 테스트 작성 (80% 커버리지)
- [ ] pnpm scripts 업데이트
- [ ] 개발 서버에서 테스트

### 기능 추가 체크리스트

- [ ] [NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md) 명명 규칙 준수
- [ ] [API_CONTRACT_STANDARDS.md](./API_CONTRACT_STANDARDS.md) API 계약 준수
- [ ] [TESTING_STANDARDS.md](./TESTING_STANDARDS.md) 테스트 표준 준수
- [ ] Unit 테스트 작성 (80% 커버리지)
- [ ] Integration 테스트 작성 (필요시)
- [ ] 코드 포맷팅 (`pnpm lint`)
- [ ] 커밋 메시지 규칙 준수
- [ ] PR 작성 및 리뷰

---

## 🔗 관계도 (Relationship Diagram)

```
프로젝트 구조
├── README.md (개요)
│   └── ARCHITECTURE.md (상세 아키텍처)
│       └── SERVICE_STANDARDS.md (서비스 통신)
│
├── 개발 표준
│   ├── NAMING_CONVENTIONS.md (명명 규칙)
│   ├── API_CONTRACT_STANDARDS.md (API 계약)
│   ├── DATABASE_SCHEMA_STANDARDS.md (DB 설계)
│   └── TESTING_STANDARDS.md (테스트)
│
└── 실행
    ├── 개발: pnpm dev:all
    └── 운영: kubectl apply -f k8s/
```

---

## 📞 자주 묻는 질문 (FAQ)

### Q: 새 엔티티 타입을 추가하려면?
**A**: [NAMING_CONVENTIONS.md#2-1-엔티티-타입-프리픽스](./NAMING_CONVENTIONS.md#2-1-엔티티-타입-프리픽스) 참조

### Q: 새 에러 코드를 추가하려면?
**A**: [SERVICE_STANDARDS.md#6-에러-코드-및-상태-맵핑](./SERVICE_STANDARDS.md#6-에러-코드-및-상태-맵핑-error-codes--status-mapping) 참조

### Q: API 응답 형식은?
**A**: [API_CONTRACT_STANDARDS.md#2-api-응답-구조](./API_CONTRACT_STANDARDS.md#2-api-응답-구조-api-response-structure) 참조

### Q: 테스트 커버리지는 몇 %?
**A**: [TESTING_STANDARDS.md#5-테스트-커버리지](./TESTING_STANDARDS.md#5-테스트-커버리지-test-coverage) 참조

### Q: 데이터베이스 마이그레이션 방법?
**A**: [DATABASE_SCHEMA_STANDARDS.md#7-마이그레이션-관리](./DATABASE_SCHEMA_STANDARDS.md#7-마이그레이션-관리-migration-management) 참조

### Q: 새 서비스를 어떻게 추가?
**A**: 위의 [서비스 추가 (Adding New Service)](#서비스-추가-adding-new-service) 섹션 참조

---

## 🚀 다음 단계 (Next Steps)

1. **문서 읽기**: 관련 표준 문서를 읽고 이해
2. **코드 작성**: 표준을 따라 코드 구현
3. **테스트**: 최소 80% 커버리지로 테스트 작성
4. **리뷰**: PR을 통해 다른 개발자와 검토
5. **배포**: CI/CD 파이프라인으로 자동 배포

---

## 📞 연락 및 지원

표준에 대한 질문이나 개선 사항이 있으면:

1. 해당 문서 읽기
2. 팀과 토론
3. 표준 업데이트

모든 표준은 팀의 피드백을 통해 지속적으로 개선됩니다.

---

## 📝 문서 버전

| 버전 | 날짜 | 변경 사항 |
|------|------|---------|
| 1.0 | 2024-12-12 | 초기 표준화 문서 작성 |

마지막 업데이트: 2024-12-12
