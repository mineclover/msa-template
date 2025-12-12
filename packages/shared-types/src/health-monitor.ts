import type { ServiceRegistry, ServiceInfo } from './service-registry'
import type { HealthCheckResponse } from './api-client'
import { ApiClient } from './api-client'

/**
 * 서비스 Health 상태 정보
 */
export interface ServiceHealthStatus {
  serviceId: string
  name: string
  url: string
  health: HealthCheckResponse
  circuitState: string
  lastChecked: number
}

/**
 * 모든 서비스의 health 상태를 모니터링하는 서비스
 */
export class HealthMonitor {
  private registry: ServiceRegistry
  private clients: Map<string, ApiClient>
  private healthStatus: Map<string, ServiceHealthStatus>
  private pollingInterval: number
  private intervalId?: NodeJS.Timeout

  constructor(registry: ServiceRegistry, pollingInterval = 10000) {
    this.registry = registry
    this.clients = new Map()
    this.healthStatus = new Map()
    this.pollingInterval = pollingInterval
    this.initializeClients()
  }

  /**
   * 모든 서비스를 위한 API 클라이언트 초기화
   */
  private initializeClients(): void {
    const services = this.registry.getAll()
    services.forEach((service) => {
      const client = new ApiClient(service.baseUrl, service.name)
      this.clients.set(service.id, client)
    })
  }

  /**
   * 새 서비스 등록 시 클라이언트 추가
   */
  registerService(service: ServiceInfo): void {
    if (!this.clients.has(service.id)) {
      const client = new ApiClient(service.baseUrl, service.name)
      this.clients.set(service.id, client)
    }
  }

  /**
   * 모든 서비스의 health check 실행
   */
  async checkAllServices(): Promise<ServiceHealthStatus[]> {
    const services = this.registry.getAll()
    const checks = services.map(async (service) => {
      const client = this.clients.get(service.id)
      if (!client) return null

      try {
        const health = await client.healthCheck()
        const status: ServiceHealthStatus = {
          serviceId: service.id,
          name: service.name,
          url: service.baseUrl,
          health,
          circuitState: client.getCircuitState(),
          lastChecked: Date.now(),
        }

        this.healthStatus.set(service.id, status)
        return status
      } catch (error) {
        console.error(`Failed to check health for ${service.id}:`, error)
        return null
      }
    })

    const results = await Promise.all(checks)
    return results.filter((r: ServiceHealthStatus | null): r is ServiceHealthStatus => r !== null)
  }

  /**
   * 모니터링 시작
   */
  startMonitoring(callback?: (status: ServiceHealthStatus[]) => void): void {
    // 초기 health check
    this.checkAllServices().then((status) => {
      callback?.(status)
    })

    // 주기적 모니터링
    this.intervalId = setInterval(async () => {
      const status = await this.checkAllServices()
      callback?.(status)
    }, this.pollingInterval)
  }

  /**
   * 모니터링 중지
   */
  stopMonitoring(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = undefined
    }
  }

  /**
   * 특정 서비스의 health 상태 조회
   */
  getHealthStatus(serviceId: string): ServiceHealthStatus | undefined {
    return this.healthStatus.get(serviceId)
  }

  /**
   * 모든 서비스의 health 상태 조회
   */
  getAllHealthStatus(): ServiceHealthStatus[] {
    return Array.from(this.healthStatus.values())
  }

  /**
   * Health 상태 초기화
   */
  clearHealthStatus(): void {
    this.healthStatus.clear()
  }
}
