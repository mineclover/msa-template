# 통신 규격과 메타데이터 보고 체계 구현 TODO

## 📋 개요
마이크로서비스 아키텍처의 실제 동작을 위해 통신 규격(API Contract)과 메타데이터 보고 체계를 구현하는 프로젝트입니다.

**목표:**
- React Router를 통한 실제 페이지 네비게이션 구현
- 각 서비스의 `/api/health` 엔드포인트 추가
- ServiceRegistry와 CircuitBreaker를 실제 데이터에 연결
- 실시간 health check 및 모니터링 대시보드 완성

---

## ✅ 완료된 작업

### Phase 1: 의존성 추가
- [x] `react-router-dom@^6.20.0` 추가 (packages/web-main/package.json)
- [x] `axios@^1.6.2` 추가 (packages/shared-types/package.json)
- [x] `pnpm install` 실행

### Phase 2: API Client 구현 (shared-types)

#### 2.1 API Client
- [x] `packages/shared-types/src/api-client.ts` 생성
  - CircuitBreaker 통합 HTTP 클라이언트
  - `healthCheck()` 메서드 구현
  - `getCircuitState()` 메서드 구현
  - 장애 시 graceful fallback

#### 2.2 Health Monitor
- [x] `packages/shared-types/src/health-monitor.ts` 생성
  - ServiceRegistry의 모든 서비스 모니터링
  - 10초마다 자동 폴링
  - Circuit Breaker 상태 추적
  - Health status 캐싱

#### 2.3 Export 업데이트
- [x] `packages/shared-types/src/index.ts` 수정
  - `export * from './api-client'`
  - `export * from './health-monitor'`

#### 2.4 빌드
- [x] `pnpm --filter @sample/shared-types build` 성공

### Phase 2 커밋
- [x] 커밋: 69e1dcf - "feat: Implement API Client and Health Monitor in shared-types"

---

## 🔄 진행 중인 작업

### Phase 3: Health Endpoints 구현

#### 3.1 web-main Health Endpoint (port 8080)
**파일:** `packages/web-main/vite-plugin-health.ts` (새로 생성)
```typescript
export function healthCheckPlugin(): Plugin {
  return {
    name: 'health-check',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/api/health') {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(handleHealthCheck()))
          return
        }
        next()
      })
    }
  }
}
```

**파일:** `packages/web-main/src/server/health.ts` (새로 생성)
```typescript
export function handleHealthCheck(): HealthCheckResponse {
  return {
    status: 'healthy',
    timestamp: Date.now(),
    service: 'web-main',
    version: '1.0.0',
    uptime: Date.now() - startTime
  }
}
```

**수정:** `packages/web-main/vite.config.ts`
- `healthCheckPlugin()` 추가

#### 3.2 web-portal Health Endpoint (port 8081)
**파일:** `packages/web-portal/vite-plugin-health.ts` (새로 생성)
- web-main과 동일한 패턴

**파일:** `packages/web-portal/src/server/health.ts` (새로 생성)
- 서비스명: 'web-portal'

**수정:** `packages/web-portal/vite.config.ts`
- `healthCheckPlugin()` 추가

#### 3.3 web-integration-astro Health Endpoint (port 8082)
**파일:** `packages/web-integration-astro/src/pages/api/health.ts` (새로 생성)
```typescript
export const GET: APIRoute = () => {
  return new Response(JSON.stringify({
    status: 'healthy',
    timestamp: Date.now(),
    service: 'web-integration-astro',
    version: '1.0.0',
    uptime: Date.now() - startTime
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  })
}
```

#### 3.4 테스트
```bash
# 각 엔드포인트 테스트
curl http://localhost:8080/api/health
curl http://localhost:8081/api/health
curl http://localhost:8082/api/health
```

---

## ⏳ 예정된 작업

### Phase 4: React Router 설정 (web-main)

#### 4.1 Router 구성
**파일:** `packages/web-main/src/router.tsx` (새로 생성)
```typescript
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'metadata', element: <MetadataPage /> },
      { path: 'services', element: <ServicesPage /> }
    ]
  }
])
```

#### 4.2 Layout 컴포넌트
**파일:** `packages/web-main/src/components/Layout.tsx` (새로 생성)
```typescript
export function Layout() {
  return (
    <div>
      <Navigation />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
```

#### 4.3 Navigation 업데이트
**수정:** `packages/web-main/src/components/Navigation.tsx`
- `<a href=` → `<Link to=` 변경
- `react-router-dom` import 추가

#### 4.4 App.tsx 업데이트
**수정:** `packages/web-main/src/App.tsx`
```typescript
import { Router } from './router'

function App() {
  return <Router />
}
```

### Phase 5: 실시간 Health Monitoring 연결

#### 5.1 Health Monitor Context
**파일:** `packages/web-main/src/contexts/HealthMonitorContext.tsx` (새로 생성)
```typescript
export function HealthMonitorProvider({ children }: { children: React.ReactNode }) {
  const [registry] = useState(() => {
    const reg = new ServiceRegistry()

    // 3개 서비스 등록
    reg.register({
      id: 'web-main',
      name: 'Web Main',
      baseUrl: 'http://localhost:8080',
      version: '1.0.0',
      status: 'healthy',
      endpoints: [],
      healthCheckUrl: '/api/health',
      lastHealthCheck: Date.now()
    })

    // web-portal, web-integration-astro도 동일하게 등록

    return reg
  })

  const [monitor] = useState(() => new HealthMonitor(registry, 10000))
  const [healthStatus, setHealthStatus] = useState<ServiceHealthStatus[]>([])

  useEffect(() => {
    monitor.checkAllServices().then(setHealthStatus)
    monitor.startMonitoring(setHealthStatus)

    return () => monitor.stopMonitoring()
  }, [monitor])

  return (
    <HealthMonitorContext.Provider value={{ healthStatus, registry }}>
      {children}
    </HealthMonitorContext.Provider>
  )
}

export function useHealthMonitor() {
  const context = useContext(HealthMonitorContext)
  if (!context) throw new Error('useHealthMonitor must be used within HealthMonitorProvider')
  return context
}
```

#### 5.2 App에 Provider 추가
**수정:** `packages/web-main/src/App.tsx`
```typescript
<HealthMonitorProvider>
  <Router />
</HealthMonitorProvider>
```

#### 5.3 MetadataVisualization 업데이트
**수정:** `packages/web-main/src/components/MetadataVisualization.tsx`
- mock 데이터 제거
- `useHealthMonitor()` hook 사용
- 실제 health status 표시
- Circuit Breaker 상태 표시

#### 5.4 ServicesPage 업데이트
**수정:** `packages/web-main/src/pages/Services.tsx`
- `useHealthMonitor()` hook 사용
- 실제 service data 표시

---

## 📊 파일 생성/수정 체크리스트

### 새로 생성할 파일 (10개)
- [ ] `packages/shared-types/src/api-client.ts` ✅ 완료
- [ ] `packages/shared-types/src/health-monitor.ts` ✅ 완료
- [ ] `packages/web-main/vite-plugin-health.ts`
- [ ] `packages/web-main/src/server/health.ts`
- [ ] `packages/web-portal/vite-plugin-health.ts`
- [ ] `packages/web-portal/src/server/health.ts`
- [ ] `packages/web-integration-astro/src/pages/api/health.ts`
- [ ] `packages/web-main/src/router.tsx`
- [ ] `packages/web-main/src/components/Layout.tsx`
- [ ] `packages/web-main/src/contexts/HealthMonitorContext.tsx`

### 수정할 파일 (9개)
- [ ] `packages/web-main/package.json` ✅ 완료
- [ ] `packages/shared-types/package.json` ✅ 완료
- [ ] `packages/shared-types/src/index.ts` ✅ 완료
- [ ] `packages/web-main/vite.config.ts`
- [ ] `packages/web-portal/vite.config.ts`
- [ ] `packages/web-main/src/App.tsx`
- [ ] `packages/web-main/src/components/Navigation.tsx`
- [ ] `packages/web-main/src/components/MetadataVisualization.tsx`
- [ ] `packages/web-main/src/pages/Services.tsx`

---

## 🧪 테스트 체크리스트

### Health Endpoints
- [ ] `curl http://localhost:8080/api/health` → 200 OK
- [ ] `curl http://localhost:8081/api/health` → 200 OK
- [ ] `curl http://localhost:8082/api/health` → 200 OK
- [ ] 응답 타입: HealthCheckResponse 일치

### Router 네비게이션
- [ ] http://localhost:8080/ 접근 가능
- [ ] http://localhost:8080/metadata 접근 가능
- [ ] http://localhost:8080/services 접근 가능
- [ ] Navigation 링크 클릭 시 페이지 이동
- [ ] 브라우저 뒤로가기/앞으로가기 동작

### 실시간 모니터링
- [ ] /metadata 페이지에서 3개 서비스 표시
- [ ] 모두 'healthy' 상태로 표시
- [ ] 서비스 중단 시 'unhealthy'로 변경
- [ ] 10초마다 자동 갱신

### Circuit Breaker
- [ ] 서비스 중단 시 실패 횟수 증가
- [ ] 3회 실패 후 Circuit OPEN
- [ ] 30초 후 HALF_OPEN으로 전환
- [ ] 서비스 복구 시 CLOSED로 전환

### 하드코딩 제거
- [ ] MetadataVisualization에서 mock 데이터 제거
- [ ] ServiceRegistry에서 데이터 가져옴
- [ ] HealthMonitor에서 Circuit 상태 가져옴

---

## 📝 표준 준수

이 구현은 다음 표준을 따릅니다:

- **SERVICE_STANDARDS.md** (lines 420-525): API 요청/응답 패턴
- **SERVICE_STANDARDS.md** (lines 534-693): Service Registry 패턴
- **SERVICE_STANDARDS.md** (lines 605-693): Health Check 엔드포인트
- **SERVICE_STANDARDS.md** (lines 755-862): Circuit Breaker 패턴
- **API_CONTRACT_STANDARDS.md** (lines 6-36): API Request/Response Envelope

---

## 🚀 다음 단계 (우선순위 순)

1. **Phase 3 완료** - Health Endpoints 구현 (모든 3개 서비스)
2. **Phase 4 완료** - React Router 설정
3. **Phase 5 완료** - HealthMonitor Context와 컴포넌트 연결
4. **테스트** - 전체 workflow 검증
5. **최종 커밋** - 모든 변경사항 커밋

---

## 📌 현재 상태

**완료율:** 25% (Phase 1-2 완료)

**마지막 업데이트:** 2025-12-12
**마지막 커밋:** 69e1dcf - "feat: Implement API Client and Health Monitor in shared-types"

**담당자:** Claude Code
**예상 완료 시간:** 약 2-3시간 (구현 + 테스트)
