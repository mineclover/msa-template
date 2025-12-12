/**
 * 서비스 레지스트리
 */

export interface ServiceEndpoint {
  name: string
  method: string
  path: string
  description?: string
  requiredRoles?: string[]
  timeout: number
  retries: number
}

export interface ServiceInfo {
  id: string // 서비스 식별자 (web-main, web-portal, ...)
  name: string // 표시명
  version: string // Semantic Versioning (1.0.0)
  baseUrl: string // 기본 URL
  status: 'healthy' | 'degraded' | 'unhealthy'
  endpoints: ServiceEndpoint[]
  healthCheckUrl: string
  lastHealthCheck: number
  uptime?: number // 서비스 업타임 (ms)
  metrics?: ServiceMetrics
}

export interface ServiceMetrics {
  requestCount: number
  errorCount: number
  averageResponseTime: number
  p99ResponseTime: number
  lastUpdate: number
}

/**
 * Service Registry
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
    return this.getAll().filter((s) => s.status === 'healthy')
  }

  /**
   * 서비스 URL 생성
   */
  getServiceUrl(serviceId: string, path: string): string | null {
    const service = this.get(serviceId)
    if (!service) return null
    return `${service.baseUrl}${path}`
  }

  /**
   * 서비스 제거
   */
  unregister(serviceId: string): boolean {
    return this.services.delete(serviceId)
  }

  /**
   * 모든 서비스 제거
   */
  clear(): void {
    this.services.clear()
  }

  /**
   * 서비스 상태 업데이트
   */
  updateStatus(serviceId: string, status: 'healthy' | 'degraded' | 'unhealthy'): void {
    const service = this.get(serviceId)
    if (service) {
      service.status = status
      service.lastHealthCheck = Date.now()
    }
  }

  /**
   * 서비스 메트릭 업데이트
   */
  updateMetrics(serviceId: string, metrics: ServiceMetrics): void {
    const service = this.get(serviceId)
    if (service) {
      service.metrics = metrics
    }
  }
}

/**
 * 기본 서비스 레지스트리 인스턴스
 */
export const defaultRegistry = new ServiceRegistry()

/**
 * 서비스 레지스트리 초기화
 */
export function initializeRegistry(services: ServiceInfo[]): void {
  defaultRegistry.clear()
  for (const service of services) {
    defaultRegistry.register(service)
  }
}

/**
 * Development 환경용 기본 서비스 설정
 */
export function setupDevelopmentRegistry(): void {
  const services: ServiceInfo[] = [
    {
      id: 'web-main',
      name: 'Web Main',
      version: '1.0.0',
      baseUrl: 'http://localhost:8080',
      status: 'healthy',
      healthCheckUrl: '/api/health',
      lastHealthCheck: Date.now(),
      endpoints: [
        {
          name: 'getServices',
          method: 'GET',
          path: '/api/services',
          timeout: 5000,
          retries: 3,
        },
      ],
    },
    {
      id: 'web-portal',
      name: 'Web Portal',
      version: '1.0.0',
      baseUrl: 'http://localhost:8081',
      status: 'healthy',
      healthCheckUrl: '/api/health',
      lastHealthCheck: Date.now(),
      endpoints: [
        {
          name: 'listUsers',
          method: 'GET',
          path: '/api/v1/users',
          timeout: 5000,
          retries: 3,
        },
        {
          name: 'getUser',
          method: 'GET',
          path: '/api/v1/users/:userId',
          timeout: 5000,
          retries: 3,
        },
      ],
    },
    {
      id: 'web-integration-astro',
      name: 'Web Integration',
      version: '1.0.0',
      baseUrl: 'http://localhost:8082',
      status: 'healthy',
      healthCheckUrl: '/api/health',
      lastHealthCheck: Date.now(),
      endpoints: [
        {
          name: 'listProducts',
          method: 'GET',
          path: '/api/v1/products',
          timeout: 5000,
          retries: 3,
        },
        {
          name: 'getProduct',
          method: 'GET',
          path: '/api/v1/products/:productId',
          timeout: 5000,
          retries: 3,
        },
      ],
    },
  ]

  initializeRegistry(services)
}
