/**
 * Circuit Breaker Pattern 구현
 */

export type CircuitBreakerState = 'closed' | 'open' | 'half-open'

export interface CircuitBreakerOptions {
  failureThreshold?: number // 실패 횟수 임계값 (기본값: 5)
  resetTimeout?: number // 복구 대기 시간 (ms, 기본값: 60000)
  halfOpenRequests?: number // Half-Open 상태에서 허용 요청 수 (기본값: 1)
}

export interface CircuitBreakerStats {
  state: CircuitBreakerState
  failureCount: number
  successCount: number
  lastFailureTime: number | null
  totalRequests: number
  totalFailures: number
}

/**
 * Circuit Breaker 구현
 */
export class CircuitBreaker {
  private state: CircuitBreakerState = 'closed'
  private failureCount = 0
  private successCount = 0
  private lastFailureTime: number | null = null
  private totalRequests = 0
  private totalFailures = 0
  private options: Required<CircuitBreakerOptions>

  constructor(options: CircuitBreakerOptions = {}) {
    this.options = {
      failureThreshold: options.failureThreshold ?? 5,
      resetTimeout: options.resetTimeout ?? 60000,
      halfOpenRequests: options.halfOpenRequests ?? 1,
    }
  }

  /**
   * 요청 실행
   */
  async execute<T>(fn: () => Promise<T>, fallback?: () => Promise<T>): Promise<T> {
    this.totalRequests++

    if (this.state === 'open') {
      if (this.shouldAttemptReset()) {
        this.state = 'half-open'
        this.successCount = 0
      } else {
        const error = new Error(`Circuit breaker is open (${this.options.resetTimeout}ms timeout)`)
        if (fallback) {
          return fallback()
        }
        throw error
      }
    }

    try {
      const result = await fn()
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure()
      this.totalFailures++

      if (fallback) {
        return fallback()
      }
      throw error
    }
  }

  /**
   * 동기 요청 실행
   */
  executeSync<T>(fn: () => T, fallback?: () => T): T {
    this.totalRequests++

    if (this.state === 'open') {
      if (this.shouldAttemptReset()) {
        this.state = 'half-open'
        this.successCount = 0
      } else {
        if (fallback) {
          return fallback()
        }
        throw new Error(`Circuit breaker is open (${this.options.resetTimeout}ms timeout)`)
      }
    }

    try {
      const result = fn()
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure()
      this.totalFailures++

      if (fallback) {
        return fallback()
      }
      throw error
    }
  }

  private onSuccess(): void {
    this.failureCount = 0
    this.lastFailureTime = null

    if (this.state === 'half-open') {
      this.successCount++
      if (this.successCount >= this.options.halfOpenRequests) {
        this.state = 'closed'
      }
    }
  }

  private onFailure(): void {
    this.failureCount++
    this.lastFailureTime = Date.now()

    if (this.failureCount >= this.options.failureThreshold) {
      this.state = 'open'
    }
  }

  private shouldAttemptReset(): boolean {
    return this.lastFailureTime !== null && Date.now() - this.lastFailureTime >= this.options.resetTimeout
  }

  /**
   * 상태 반환
   */
  getState(): CircuitBreakerState {
    return this.state
  }

  /**
   * 통계 반환
   */
  getStats(): CircuitBreakerStats {
    return {
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
      totalRequests: this.totalRequests,
      totalFailures: this.totalFailures,
    }
  }

  /**
   * 상태 리셋
   */
  reset(): void {
    this.state = 'closed'
    this.failureCount = 0
    this.successCount = 0
    this.lastFailureTime = null
    this.totalRequests = 0
    this.totalFailures = 0
  }

  /**
   * 통계 리셋
   */
  resetStats(): void {
    this.totalRequests = 0
    this.totalFailures = 0
  }
}

/**
 * 서비스별 Circuit Breaker 풀
 */
export class CircuitBreakerPool {
  private breakers: Map<string, CircuitBreaker> = new Map()

  /**
   * Circuit Breaker 가져오기 (없으면 생성)
   */
  get(serviceName: string, options?: CircuitBreakerOptions): CircuitBreaker {
    if (!this.breakers.has(serviceName)) {
      this.breakers.set(serviceName, new CircuitBreaker(options))
    }
    return this.breakers.get(serviceName)!
  }

  /**
   * 모든 Circuit Breaker의 상태 확인
   */
  getStats(): Record<string, CircuitBreakerStats> {
    const stats: Record<string, CircuitBreakerStats> = {}
    for (const [name, breaker] of this.breakers.entries()) {
      stats[name] = breaker.getStats()
    }
    return stats
  }

  /**
   * Circuit Breaker 리셋
   */
  reset(serviceName: string): void {
    this.breakers.get(serviceName)?.reset()
  }

  /**
   * 모든 Circuit Breaker 리셋
   */
  resetAll(): void {
    for (const breaker of this.breakers.values()) {
      breaker.reset()
    }
  }
}
