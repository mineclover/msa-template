# 테스트 표준 (Testing Standards)

> 모든 마이크로서비스는 일관된 테스트 표준을 준수하여 높은 품질을 보장합니다.

## 1. 테스트 종류 (Test Types)

### 1.1 테스트 피라미드

```
        ╱╲
       ╱  ╲  E2E Tests (5%)
      ╱    ╲
     ╱──────╲
    ╱        ╲
   ╱  Integration╲  Integration Tests (15%)
  ╱      Tests   ╲
 ╱────────────────╲
╱                  ╲
Unit Tests (80%)  Unit Tests (80%)
```

### 1.2 테스트 정의

| 타입 | 목적 | 도구 | 범위 | 실행 시간 |
|-----|------|------|------|---------|
| **Unit** | 단일 함수/메서드 검증 | Vitest | 단일 모듈 | ~100ms |
| **Integration** | 여러 모듈 간 상호작용 | Vitest | 서비스 내부 | ~1s |
| **E2E** | 사용자 시나리오 검증 | Playwright | 전체 시스템 | ~30s |

---

## 2. 유닛 테스트 (Unit Tests)

### 2.1 테스트 파일 구조

```
packages/{service}/
├── src/
│   ├── services/
│   │   ├── user.service.ts
│   │   └── __tests__/
│   │       └── user.service.test.ts
│   ├── utils/
│   │   ├── validation.ts
│   │   └── __tests__/
│   │       └── validation.test.ts
│   └── ...
└── __tests__/
    ├── unit/
    │   ├── services/
    │   ├── utils/
    │   └── ...
    └── ...
```

### 2.2 유닛 테스트 작성

```typescript
// packages/shared-types/src/__tests__/unit/identifiers.test.ts

import { describe, it, expect } from 'vitest'
import { generateId, parseId, isValidId } from '../../identifiers'

describe('identifiers', () => {
  describe('generateId', () => {
    it('should generate valid user ID', () => {
      const id = generateId('user')

      expect(id).toMatch(/^usr_v1_[a-z0-9]+_[a-z0-9]+$/)
    })

    it('should generate valid product ID', () => {
      const id = generateId('product')

      expect(id).toMatch(/^prd_v1_[a-z0-9]+_[a-z0-9]+$/)
    })

    it('should generate unique IDs', () => {
      const id1 = generateId('user')
      const id2 = generateId('user')

      expect(id1).not.toBe(id2)
    })

    it('should generate IDs with correct format', () => {
      const id = generateId('user', 'v1')
      const parts = id.split('_')

      expect(parts).toHaveLength(4)
      expect(parts[0]).toBe('usr')
      expect(parts[1]).toBe('v1')
    })
  })

  describe('parseId', () => {
    it('should parse valid user ID', () => {
      const id = 'usr_v1_a1b2c3d4_f6e5d4c3'
      const parsed = parseId(id)

      expect(parsed).toEqual({
        type: 'user',
        version: 'v1',
        timestamp: expect.any(String),
        uuid: expect.any(String),
      })
    })

    it('should return null for invalid ID', () => {
      const parsed = parseId('invalid_id')

      expect(parsed).toBeNull()
    })

    it('should parse ID with correct prefix mapping', () => {
      const userIdParsed = parseId('usr_v1_a1b2c3d4_f6e5d4c3')
      const productIdParsed = parseId('prd_v1_a1b2c3d4_f6e5d4c3')

      expect(userIdParsed?.type).toBe('user')
      expect(productIdParsed?.type).toBe('product')
    })
  })

  describe('isValidId', () => {
    it('should validate correct ID format', () => {
      expect(isValidId('usr_v1_a1b2c3d4_f6e5d4c3')).toBe(true)
      expect(isValidId('prd_v1_a1b2c3d4_f6e5d4c3')).toBe(true)
    })

    it('should reject invalid format', () => {
      expect(isValidId('invalid')).toBe(false)
      expect(isValidId('usr_v1_abc')).toBe(false)
    })

    it('should validate specific type if provided', () => {
      const userId = 'usr_v1_a1b2c3d4_f6e5d4c3'

      expect(isValidId(userId, 'user')).toBe(true)
      expect(isValidId(userId, 'product')).toBe(false)
    })
  })
})
```

### 2.3 테스트 명명 규칙

**규칙**:
- describe: 테스트 대상 (함수명, 클래스명)
- it: 테스트 내용 (should + 예상 동작)

**예시**:
```typescript
describe('getUserById', () => {
  it('should return user when ID is valid', () => {})
  it('should throw error when user not found', () => {})
  it('should handle database connection error', () => {})
})

describe('validateEmail', () => {
  it('should validate correct email format', () => {})
  it('should reject invalid email format', () => {})
  it('should handle null email', () => {})
})
```

### 2.4 Mock 사용

```typescript
import { describe, it, expect, vi } from 'vitest'
import { UserService } from '../../services/user.service'
import { UserRepository } from '../../repositories/user.repository'

describe('UserService', () => {
  let userService: UserService
  let mockRepository: UserRepository

  beforeEach(() => {
    // Mock 생성
    mockRepository = {
      find: vi.fn(),
      save: vi.fn(),
      delete: vi.fn(),
    } as any

    userService = new UserService(mockRepository)
  })

  describe('getUser', () => {
    it('should return user from repository', async () => {
      const user = { id: 'usr_v1_...', email: 'user@example.com' }

      // Mock 설정
      mockRepository.find.mockResolvedValue(user)

      // 테스트 실행
      const result = await userService.getUser('usr_v1_...')

      // 검증
      expect(result).toEqual(user)
      expect(mockRepository.find).toHaveBeenCalledWith('usr_v1_...')
    })

    it('should throw error when user not found', async () => {
      mockRepository.find.mockResolvedValue(null)

      await expect(userService.getUser('usr_v1_...')).rejects.toThrow(
        'User not found'
      )
    })
  })
})
```

---

## 3. 통합 테스트 (Integration Tests)

### 3.1 통합 테스트 파일 구조

```
packages/{service}/__tests__/
├── integration/
│   ├── user.service.integration.test.ts
│   ├── order.service.integration.test.ts
│   └── ...
└── setup.ts
```

### 3.2 통합 테스트 작성

```typescript
// packages/web-main/__tests__/integration/user.service.integration.test.ts

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { setupTestDatabase, teardownTestDatabase } from '../setup'
import { UserService } from '../../src/services/user.service'
import { UserRepository } from '../../src/repositories/user.repository'

describe('UserService Integration', () => {
  let userService: UserService
  let repository: UserRepository
  let db: any

  beforeAll(async () => {
    // 테스트 DB 초기화
    db = await setupTestDatabase()
    repository = new UserRepository(db)
    userService = new UserService(repository)
  })

  afterAll(async () => {
    // 테스트 DB 정리
    await teardownTestDatabase(db)
  })

  describe('createUser', () => {
    it('should create user and persist to database', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      }

      const user = await userService.createUser(userData)

      expect(user.id).toMatch(/^usr_v1_/)
      expect(user.email).toBe('test@example.com')

      // DB에서 조회하여 검증
      const savedUser = await repository.find(user.id)
      expect(savedUser).toBeDefined()
      expect(savedUser.email).toBe('test@example.com')
    })

    it('should prevent duplicate email', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'password123',
        firstName: 'User',
        lastName: 'One',
      }

      await userService.createUser(userData)

      // 같은 이메일로 다시 생성 시도
      await expect(userService.createUser(userData)).rejects.toThrow(
        'User already exists'
      )
    })
  })

  describe('getUserWithOrders', () => {
    it('should load user with related orders', async () => {
      // 테스트 데이터 생성
      const user = await userService.createUser({
        email: 'orders@example.com',
        password: 'password123',
        firstName: 'Order',
        lastName: 'User',
      })

      // 주문 데이터 생성
      await db.orders.insert({
        id: 'ord_v1_...',
        user_id: user.id,
        total_amount: 50000,
      })

      // 관계 데이터 로드
      const userWithOrders = await userService.getUserWithOrders(user.id)

      expect(userWithOrders.orders).toHaveLength(1)
      expect(userWithOrders.orders[0].totalAmount).toBe(50000)
    })
  })
})
```

### 3.3 테스트 DB 설정

```typescript
// packages/{service}/__tests__/setup.ts

import { createConnection, getConnection, Connection } from 'typeorm'

let testConnection: Connection

export async function setupTestDatabase(): Promise<Connection> {
  testConnection = await createConnection({
    type: 'mysql',
    host: process.env.TEST_DB_HOST || 'localhost',
    port: parseInt(process.env.TEST_DB_PORT || '3306'),
    username: process.env.TEST_DB_USER || 'test',
    password: process.env.TEST_DB_PASSWORD || 'test',
    database: `${process.env.TEST_DB_NAME || 'msa_test'}_${Date.now()}`,
    entities: ['src/entities/**/*.ts'],
    synchronize: true,
    dropSchema: true,
  })

  return testConnection
}

export async function teardownTestDatabase(): Promise<void> {
  const connection = getConnection()
  await connection.dropDatabase()
  await connection.close()
}

export async function clearDatabase(): Promise<void> {
  const connection = getConnection()
  const entities = connection.entityMetadatas

  for (const entity of entities) {
    const repository = connection.getRepository(entity.name)
    await repository.query(`DELETE FROM ${entity.tableName}`)
  }
}
```

---

## 4. E2E 테스트 (End-to-End Tests)

### 4.1 E2E 테스트 파일 구조

```
packages/web-e2e-template/
├── e2e/
│   ├── user.spec.ts
│   ├── order.spec.ts
│   └── checkout.spec.ts
└── playwright.config.ts
```

### 4.2 E2E 테스트 작성

```typescript
// packages/web-e2e-template/e2e/user.spec.ts

import { test, expect } from '@playwright/test'

test.describe('User Portal', () => {
  test.beforeEach(async ({ page }) => {
    // 테스트 전 로그인
    await page.goto('http://localhost:8081')
  })

  test('should display user profile', async ({ page }) => {
    // 프로필 페이지로 이동
    await page.click('text=Profile')

    // 프로필 정보 확인
    await expect(page.locator('[data-testid="profile-name"]')).toContainText(
      'John Doe'
    )
    await expect(page.locator('[data-testid="profile-email"]')).toContainText(
      'john@example.com'
    )
  })

  test('should update user profile', async ({ page }) => {
    // 프로필 편집 클릭
    await page.click('text=Edit Profile')

    // 이름 변경
    await page.fill('[name="firstName"]', 'Johnny')
    await page.click('button:has-text("Save")')

    // 성공 메시지 확인
    await expect(page.locator('[role="alert"]')).toContainText('Profile updated')

    // 변경 사항 확인
    await expect(page.locator('[data-testid="profile-name"]')).toContainText(
      'Johnny Doe'
    )
  })

  test('should list user orders', async ({ page }) => {
    // 주문 목록 클릭
    await page.click('text=Orders')

    // 주문 목록 확인
    const orders = page.locator('[data-testid="order-item"]')
    await expect(orders).toHaveCount(3)

    // 첫 주문 클릭
    await orders.first().click()

    // 주문 상세 확인
    await expect(page.locator('[data-testid="order-status"]')).toContainText(
      'DELIVERED'
    )
  })
})
```

### 4.3 Playwright 설정

```typescript
// playwright.config.ts

import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:8080',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:8080',
    reuseExistingServer: !process.env.CI,
  },
})
```

---

## 5. 테스트 커버리지 (Test Coverage)

### 5.1 커버리지 목표

```
Overall Coverage
├── Statements: 80%
├── Branches: 75%
├── Functions: 80%
└── Lines: 80%

Critical Features: 100% (결제, 인증 등)
Utils & Helpers: 70% (일반 유틸)
```

### 5.2 커버리지 측정

```bash
# 단위 테스트 커버리지
pnpm test:coverage

# HTML 리포트 생성
vitest --coverage --coverage.reporter=html

# 특정 파일 커버리지
vitest --coverage --coverage.include="src/services/**"
```

### 5.3 커버리지 리포트

```bash
# 터미널 출력
PASS  src/services/user.service.test.ts
  UserService
    ✓ should create user (45ms)
    ✓ should get user (12ms)

----------|---------|---------|---------|---------|
File      | % Stmts | % Branch| % Funcs | % Lines |
----------|---------|---------|---------|---------|
All files |   82.5  |  78.2   |  85.0   |  82.1   |
----------|---------|---------|---------|---------|
```

---

## 6. 테스트 데이터 (Test Data)

### 6.1 테스트 데이터 팩토리

```typescript
// __tests__/factories/user.factory.ts

import { faker } from '@faker-js/faker'
import { User } from '../../src/entities/user'
import { generateId } from '@sample/shared-types'

export function createTestUser(overrides?: Partial<User>): User {
  return {
    id: generateId('user'),
    email: faker.internet.email(),
    password: 'testpassword123',
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    isActive: true,
    hasVerifiedEmail: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }
}

export function createTestUsers(count: number): User[] {
  return Array.from({ length: count }, () => createTestUser())
}

// 사용
describe('UserService', () => {
  it('should get user', () => {
    const testUser = createTestUser({ email: 'custom@example.com' })
    // ... 테스트
  })
})
```

### 6.2 테스트 데이터 Seeding

```typescript
// __tests__/seeds/seed.ts

import { Connection } from 'typeorm'
import { User } from '../../src/entities/user'
import { createTestUser } from '../factories/user.factory'

export async function seedTestData(connection: Connection): Promise<void> {
  const userRepository = connection.getRepository(User)

  // 테스트 사용자 생성
  const users = [
    createTestUser({ email: 'admin@example.com' }),
    createTestUser({ email: 'user@example.com' }),
    createTestUser({ email: 'guest@example.com' }),
  ]

  await userRepository.save(users)
}

// 사용
beforeEach(async () => {
  await seedTestData(connection)
})
```

---

## 7. 테스트 실행 스크립트 (Test Scripts)

### 7.1 package.json 스크립트

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:run": "vitest run",
    "test:watch": "vitest --watch",
    "test:coverage": "vitest run --coverage",
    "test:unit": "vitest run --exclude '**/integration/**' --exclude '**/e2e/**'",
    "test:integration": "vitest run --include '**/integration/**'",
    "test:e2e": "playwright test",
    "test:all": "pnpm test:run && pnpm test:e2e"
  }
}
```

### 7.2 CI/CD 파이프라인

```yaml
# .github/workflows/test.yml

name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: 20
          cache: 'pnpm'

      - run: pnpm install
      - run: pnpm test:unit
      - run: pnpm test:integration
      - run: pnpm test:e2e

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json
```

---

## 8. 모범 사례 (Best Practices)

### 8.1 테스트 작성 팁

```typescript
// ✓ 좋은 예

// 1. 명확한 테스트명
it('should return user when ID exists', () => {})

// 2. 작은 범위의 테스트
it('should validate email format', () => {
  expect(isValidEmail('user@example.com')).toBe(true)
})

// 3. Arrange-Act-Assert 패턴
it('should create user with email', () => {
  // Arrange
  const userData = { email: 'test@example.com' }

  // Act
  const user = userService.createUser(userData)

  // Assert
  expect(user.email).toBe('test@example.com')
})

// 4. 명확한 에러 메시지
expect(result).toEqual(expected, 'User should have email field')

// ✗ 나쁜 예

// 1. 모호한 테스트명
it('works', () => {})

// 2. 너무 많은 것을 테스트
it('should handle all user scenarios', () => {})

// 3. 매직 넘버 사용
expect(result.length).toBe(42)

// 4. 테스트 간 의존성
it('should do A', () => {
  // 이전 테스트에 의존
})
```

### 8.2 테스트 패턴

```typescript
// 1. Happy Path (성공 케이스)
it('should get user successfully', async () => {
  const user = await userService.getUser(userId)
  expect(user).toBeDefined()
})

// 2. Error Case (에러 케이스)
it('should throw error when user not found', async () => {
  await expect(userService.getUser('invalid')).rejects.toThrow()
})

// 3. Edge Cases (경계 케이스)
it('should handle empty email', () => {
  expect(isValidEmail('')).toBe(false)
})

// 4. Boundary Conditions (조건 경계)
it('should handle max user count', () => {
  expect(canCreateUser(9999)).toBe(false)
})
```

---

## 9. 체크리스트 (Checklist)

새로운 기능 추가 시:

- [ ] 단위 테스트 작성 (80% 커버리지)
  - [ ] Happy path 테스트
  - [ ] Error case 테스트
  - [ ] Edge case 테스트

- [ ] 통합 테스트 작성 (필요시)
  - [ ] DB 상호작용 테스트
  - [ ] 외부 서비스 Mock 테스트

- [ ] E2E 테스트 작성 (중요 사용자 플로우)
  - [ ] 전체 시나리오 테스트
  - [ ] 크로스 브라우저 테스트

- [ ] 테스트 데이터 준비
  - [ ] 팩토리 함수 작성
  - [ ] Seed 데이터 작성

- [ ] 테스트 실행 및 검증
  - [ ] `pnpm test` 실행
  - [ ] `pnpm test:coverage` 확인
  - [ ] CI/CD 통과 확인

---

## 참고 자료

- [Vitest Documentation](https://vitest.dev)
- [Playwright Documentation](https://playwright.dev)
- [Testing Library](https://testing-library.com)
- [SERVICE_STANDARDS.md](./SERVICE_STANDARDS.md) - 서비스 표준
- [NAMING_CONVENTIONS.md](./NAMING_CONVENTIONS.md) - 명명 규칙
