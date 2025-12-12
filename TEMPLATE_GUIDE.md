# 템플릿 가이드 (Template Guide)

> 새로운 서비스 및 기능을 표준화된 구조로 빠르게 생성하는 가이드입니다.

## 1. 서비스 템플릿 (Service Scaffold)

### 1.1 템플릿 위치

```
templates/service-scaffold/
├── package.json.template          # 패키지 정의
├── tsconfig.json.template         # TypeScript 설정
├── vite.config.ts.template        # Vite 설정
├── src/
│   ├── services/
│   │   └── example.service.ts.template    # 서비스 예제
│   ├── repositories/
│   │   └── example.repository.ts.template # 저장소 예제
│   └── __tests__/
│       ├── unit/
│       │   └── example.service.test.ts.template
│       └── integration/
│           └── example.service.integration.test.ts.template
└── README.template               # 서비스 README
```

### 1.2 템플릿 사용법

**템플릿 변수**:
- `{{serviceName}}` - 서비스 이름 (PascalCase, 예: UserService)
- `{{serviceNameKebab}}` - 서비스 이름 (kebab-case, 예: user-service)
- `{{serviceName}}` - 서비스 이름 (camelCase, 예: userService)
- `{{port}}` - 포트 번호 (예: 8080)
- `{{framework}}` - 프레임워크 (react, vue, svelte 등)
- `{{jsxSetting}}` - JSX 설정 (react-jsx, vue, etc)

**예제**:
```typescript
// services/user.service.ts
// 템플릿: services/example.service.ts.template
// 변수 치환:
// - {{ServiceName}} → UserService
// - {{serviceName}} → user-service
// - createRequestContext('{{serviceName}}') → createRequestContext('user-service')
```

### 1.3 수동 생성 단계 (Manual Creation Steps)

#### Step 1: 서비스 디렉토리 생성
```bash
# 포트: 8080 (main), 8081 (portal), 8082 (astro), 8083+ (new)
mkdir packages/web-new-service
cd packages/web-new-service
```

#### Step 2: 템플릿에서 파일 복사 및 변수 치환
```bash
# 1. package.json 복사
cp ../../templates/service-scaffold/package.json.template package.json

# 2. 변수 치환 ({{serviceName}} 등)
# - serviceName을 실제 서비스명으로 변경
# - port를 할당된 포트로 변경
# - framework를 선택된 프레임워크로 변경

# 3. tsconfig.json 복사
cp ../../templates/service-scaffold/tsconfig.json.template tsconfig.json
```

#### Step 3: 소스 코드 디렉토리 구조 생성
```bash
mkdir -p src/{services,repositories,utils,types,__tests__/{unit,integration}}
```

#### Step 4: 서비스 파일 생성
```bash
# 예제 서비스 복사 및 수정
cp ../../templates/service-scaffold/src/services/example.service.ts.template \
   src/services/your-service.service.ts
```

#### Step 5: 테스트 파일 생성
```bash
# 예제 테스트 복사 및 수정
cp ../../templates/service-scaffold/src/__tests__/unit/example.service.test.ts.template \
   src/__tests__/unit/your-service.service.test.ts
```

---

## 2. 기능 템플릿 (Feature Scaffold)

### 2.1 API 엔드포인트 템플릿

```typescript
// src/api/handlers/example.handler.ts

import type { Request, Response } from 'express'
import type { ApiRequest, ApiResponse } from '@sample/shared-types'
import { ApiResponseBuilder, headersToContext } from '@sample/shared-types'
import { {{ServiceName}}Service } from '../services/example.service'

const service = new {{ServiceName}}Service()

/**
 * GET /api/v1/examples/:id
 * 예제 데이터 조회
 */
export async function getExampleHandler(req: Request, res: Response) {
  try {
    const context = headersToContext(req.headers as Record<string, string>, '{{serviceName}}')
    const result = await service.getExample(req.params.id, context)

    res.status(200).json(result)
  } catch (error) {
    const responseBuilder = new ApiResponseBuilder(
      req.headers['x-request-id'] as string,
      Date.now()
    )
    res.status(500).json(responseBuilder.error('INTERNAL_ERROR', 'Failed to get example'))
  }
}

/**
 * POST /api/v1/examples
 * 예제 데이터 생성
 */
export async function createExampleHandler(req: Request, res: Response) {
  try {
    const context = headersToContext(req.headers as Record<string, string>, '{{serviceName}}')
    const result = await service.createExample(req.body, context)

    res.status(201).json(result)
  } catch (error) {
    const responseBuilder = new ApiResponseBuilder(
      req.headers['x-request-id'] as string,
      Date.now()
    )
    res.status(400).json(responseBuilder.error('BAD_REQUEST', 'Invalid request'))
  }
}

/**
 * PUT /api/v1/examples/:id
 * 예제 데이터 수정
 */
export async function updateExampleHandler(req: Request, res: Response) {
  try {
    const context = headersToContext(req.headers as Record<string, string>, '{{serviceName}}')
    const result = await service.updateExample(req.params.id, req.body, context)

    res.status(200).json(result)
  } catch (error) {
    const responseBuilder = new ApiResponseBuilder(
      req.headers['x-request-id'] as string,
      Date.now()
    )
    res.status(400).json(responseBuilder.error('BAD_REQUEST', 'Invalid request'))
  }
}

/**
 * DELETE /api/v1/examples/:id
 * 예제 데이터 삭제
 */
export async function deleteExampleHandler(req: Request, res: Response) {
  try {
    const context = headersToContext(req.headers as Record<string, string>, '{{serviceName}}')
    const result = await service.deleteExample(req.params.id, context)

    res.status(200).json(result)
  } catch (error) {
    const responseBuilder = new ApiResponseBuilder(
      req.headers['x-request-id'] as string,
      Date.now()
    )
    res.status(500).json(responseBuilder.error('INTERNAL_ERROR', 'Failed to delete example'))
  }
}
```

### 2.2 데이터베이스 스키마 템플릿

```sql
-- migrations/001_create_example_table.sql

CREATE TABLE example_data (
  -- Primary Key
  id VARCHAR(50) PRIMARY KEY,

  -- 기본 정보
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50),

  -- 상태
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_deleted BOOLEAN NOT NULL DEFAULT false,

  -- 감시
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL DEFAULT NULL,

  -- 인덱스
  KEY idx_type (type),
  KEY idx_created_at (created_at),
  KEY idx_is_active (is_active),
  KEY idx_deleted_at (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 2.3 Zod 스키마 템플릿

```typescript
// src/schemas/example.schema.ts

import { z } from 'zod'

/**
 * 예제 요청 스키마
 */
export const CreateExampleRequestSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  type: z.enum(['TYPE_A', 'TYPE_B', 'TYPE_C']),
})

export const UpdateExampleRequestSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  type: z.enum(['TYPE_A', 'TYPE_B', 'TYPE_C']).optional(),
})

/**
 * 예제 응답 스키마
 */
export const ExampleResponseSchema = z.object({
  id: z.string().startsWith('example_'),
  name: z.string(),
  description: z.string().optional(),
  type: z.string(),
  isActive: z.boolean(),
  createdAt: z.number(),
  updatedAt: z.number(),
})

// 타입 추론
export type CreateExampleRequest = z.infer<typeof CreateExampleRequestSchema>
export type UpdateExampleRequest = z.infer<typeof UpdateExampleRequestSchema>
export type ExampleResponse = z.infer<typeof ExampleResponseSchema>
```

---

## 3. 데이터 모델 템플릿 (Data Model Template)

```typescript
// src/models/example.model.ts

import type { EntityType } from '@sample/shared-types'
import { generateId } from '@sample/shared-types'

/**
 * 예제 데이터 엔티티
 */
export interface Example {
  // ID (prefix_v1_timestamp_uuid)
  id: string

  // 기본 정보
  name: string
  description?: string
  type: 'TYPE_A' | 'TYPE_B' | 'TYPE_C'

  // 상태
  isActive: boolean

  // 감시
  createdAt: Date
  updatedAt: Date

  // 추가 필드
  [key: string]: unknown
}

/**
 * 예제 데이터 생성
 */
export function createExample(data: Omit<Example, 'id' | 'createdAt' | 'updatedAt'>): Example {
  return {
    ...data,
    id: generateId('example' as EntityType),
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

/**
 * 예제 데이터 검증
 */
export function isValidExample(data: unknown): data is Example {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    'name' in data &&
    'type' in data &&
    typeof (data as any).id === 'string' &&
    typeof (data as any).name === 'string'
  )
}
```

---

## 4. 저장소 템플릿 (Repository Template)

```typescript
// src/repositories/example.repository.ts

import type { Example } from '../models/example.model'

/**
 * 예제 데이터 저장소
 * 데이터베이스 또는 다른 저장소 접근을 추상화합니다.
 */
export class ExampleRepository {
  /**
   * ID로 예제 조회
   */
  async findById(id: string): Promise<Example | null> {
    // TODO: 데이터베이스 쿼리 구현
    return null
  }

  /**
   * 모든 예제 조회
   */
  async findAll(
    filters?: Record<string, unknown>,
    pagination?: { page: number; pageSize: number }
  ): Promise<{ data: Example[]; total: number }> {
    // TODO: 데이터베이스 쿼리 구현
    return { data: [], total: 0 }
  }

  /**
   * 예제 저장
   */
  async save(example: Example): Promise<Example> {
    // TODO: 데이터베이스 저장 구현
    return example
  }

  /**
   * 예제 업데이트
   */
  async update(id: string, data: Partial<Example>): Promise<Example | null> {
    // TODO: 데이터베이스 업데이트 구현
    return null
  }

  /**
   * 예제 삭제
   */
  async delete(id: string): Promise<boolean> {
    // TODO: 데이터베이스 삭제 구현 (soft delete 권장)
    return true
  }

  /**
   * 예제 존재 확인
   */
  async exists(id: string): Promise<boolean> {
    const example = await this.findById(id)
    return example !== null
  }
}
```

---

## 5. 체크리스트

새로운 서비스 추가 시:

- [ ] 템플릿 파일 복사 및 변수 치환
- [ ] 디렉토리 구조 생성
- [ ] package.json 수정 (포트, 프레임워크 등)
- [ ] tsconfig.json 설정
- [ ] vite.config.ts 또는 astro.config.mjs 설정
- [ ] 서비스 클래스 구현
- [ ] 저장소 클래스 구현
- [ ] API 핸들러 구현
- [ ] 데이터베이스 스키마 생성
- [ ] Zod 스키마 정의
- [ ] 단위 테스트 작성 (80% 커버리지)
- [ ] 통합 테스트 작성 (필요시)
- [ ] README.md 작성
- [ ] pnpm scripts 업데이트 (root package.json)

---

## 6. 템플릿 확장

### 새로운 템플릿 추가

1. **파일 생성**: `templates/{category}/{name}.template`
2. **변수 정의**: `{{variableName}}` 형식 사용
3. **문서화**: TEMPLATE_GUIDE.md에 추가
4. **예제 제공**: 실제 사용 예제 포함

### 템플릿 버전 관리

```
templates/
├── v1/
│   ├── service-scaffold/
│   └── feature-scaffold/
└── v2/
    ├── service-scaffold/
    └── feature-scaffold/
```

---

## 참고 자료

- [NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md)
- [API_CONTRACT_STANDARDS.md](./API_CONTRACT_STANDARDS.md)
- [DATABASE_SCHEMA_STANDARDS.md](./DATABASE_SCHEMA_STANDARDS.md)
- [TESTING_STANDARDS.md](./TESTING_STANDARDS.md)
