import { CircuitBreaker } from './circuit-breaker'

/**
 * Health check 응답 타입
 */
export interface HealthCheckResponse {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: number
  service: string
  version?: string
  uptime?: number
}

/**
 * Circuit Breaker와 통합된 API 클라이언트
 */
export class ApiClient {
  private circuitBreaker: CircuitBreaker
  private baseUrl: string
  private serviceName: string

  constructor(baseUrl: string, serviceName: string) {
    this.baseUrl = baseUrl
    this.serviceName = serviceName
    this.circuitBreaker = new CircuitBreaker({
      failureThreshold: 3,
      resetTimeout: 30000,
    })
  }

  /**
   * GET 요청 실행
   */
  async get<T = unknown>(path: string): Promise<T> {
    return this.circuitBreaker.executeSync(async () => {
      const url = `${this.baseUrl}${path}`
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return response.json() as Promise<T>
    })
  }

  /**
   * Health check 실행
   */
  async healthCheck(): Promise<HealthCheckResponse> {
    try {
      const response = await this.get<HealthCheckResponse>('/api/health')
      return response
    } catch (error) {
      console.error(`Health check failed for ${this.serviceName}:`, error)
      return {
        status: 'unhealthy',
        timestamp: Date.now(),
        service: this.serviceName,
      }
    }
  }

  /**
   * Circuit Breaker 상태 조회
   */
  getCircuitState(): string {
    return this.circuitBreaker.getState()
  }

  /**
   * Circuit Breaker 통계 조회
   */
  getCircuitStats() {
    return this.circuitBreaker.getStats()
  }

  /**
   * Circuit Breaker 리셋
   */
  resetCircuit(): void {
    this.circuitBreaker.reset()
  }
}
