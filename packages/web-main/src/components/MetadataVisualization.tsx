import React, { useEffect, useState } from 'react'

interface CircuitBreakerStats {
  state: 'closed' | 'open' | 'half-open'
  failureCount: number
  successRate: number
  averageResponseTime: number
}

interface ServiceMetadata {
  id: string
  name: string
  version: string
  baseUrl: string
  status: 'healthy' | 'degraded' | 'unhealthy'
  port: number
  framework: string
  endpoints: number
  circuitBreaker: CircuitBreakerStats | null
}

interface SystemMetadata {
  totalServices: number
  healthyServices: number
  totalEndpoints: number
  uptime: number
  requestsPerSecond: number
}

/**
 * 메타데이터 시각화 컴포넌트
 * 마이크로서비스 시스템의 상태, 엔드포인트, Circuit Breaker 상태를 시각화합니다.
 */
export function MetadataVisualization() {
  const [services, setServices] = useState<ServiceMetadata[]>([])
  const [systemMetadata, setSystemMetadata] = useState<SystemMetadata>({
    totalServices: 0,
    healthyServices: 0,
    totalEndpoints: 0,
    uptime: 0,
    requestsPerSecond: 0,
  })
  const [selectedService, setSelectedService] = useState<ServiceMetadata | null>(null)
  const [refreshTime, setRefreshTime] = useState<Date>(new Date())

  // 메타데이터 로드
  useEffect(() => {
    const loadMetadata = () => {
      try {
        // 하드코딩된 서비스 데이터
        const mockServices: ServiceMetadata[] = [
          {
            id: 'web-main',
            name: 'Web Main',
            version: '1.0.0',
            baseUrl: 'http://localhost:8080',
            status: 'healthy',
            port: 8080,
            framework: 'React',
            endpoints: 5,
            circuitBreaker: {
              state: 'closed',
              failureCount: 0,
              successRate: 0.9999,
              averageResponseTime: 45,
            },
          },
          {
            id: 'web-portal',
            name: 'Web Portal',
            version: '1.0.0',
            baseUrl: 'http://localhost:8081',
            status: 'healthy',
            port: 8081,
            framework: 'React',
            endpoints: 8,
            circuitBreaker: {
              state: 'closed',
              failureCount: 0,
              successRate: 0.9998,
              averageResponseTime: 52,
            },
          },
          {
            id: 'web-integration-astro',
            name: 'Web Integration (Astro)',
            version: '1.0.0',
            baseUrl: 'http://localhost:8082',
            status: 'healthy',
            port: 8082,
            framework: 'Astro',
            endpoints: 12,
            circuitBreaker: {
              state: 'closed',
              failureCount: 0,
              successRate: 0.9997,
              averageResponseTime: 38,
            },
          },
        ]

        setServices(mockServices)

        // 시스템 메타데이터 계산
        const healthyCount = mockServices.filter(
          (s) => s.status === 'healthy'
        ).length
        const totalEndpoints = mockServices.reduce((sum, s) => sum + s.endpoints, 0)

        setSystemMetadata({
          totalServices: mockServices.length,
          healthyServices: healthyCount,
          totalEndpoints,
          uptime: Math.floor(performance.now() / 1000), // 초 단위
          requestsPerSecond: Math.floor(Math.random() * 100), // 예시 데이터
        })

        setRefreshTime(new Date())
      } catch (error) {
        console.error('Failed to load metadata:', error)
      }
    }

    loadMetadata()
    const interval = setInterval(loadMetadata, 5000) // 5초마다 갱신

    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return '#10b981' // green
      case 'degraded':
        return '#f59e0b' // amber
      case 'unhealthy':
        return '#ef4444' // red
      default:
        return '#6b7280' // gray
    }
  }

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* 헤더 */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ margin: '0 0 10px 0', fontSize: '28px', color: '#111827' }}>
          마이크로서비스 메타데이터 대시보드
        </h1>
        <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
          마지막 갱신: {refreshTime.toLocaleTimeString()}
        </p>
      </div>

      {/* 시스템 통계 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px',
          marginBottom: '30px',
        }}
      >
        {/* 전체 서비스 */}
        <div
          style={{
            background: '#f3f4f6',
            padding: '15px',
            borderRadius: '8px',
            border: '1px solid #e5e7eb',
          }}
        >
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>
            전체 서비스
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>
            {systemMetadata.totalServices}
          </div>
        </div>

        {/* 정상 서비스 */}
        <div
          style={{
            background: '#f0fdf4',
            padding: '15px',
            borderRadius: '8px',
            border: '1px solid #dcfce7',
          }}
        >
          <div style={{ fontSize: '12px', color: '#166534', marginBottom: '5px' }}>
            정상 서비스
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>
            {systemMetadata.healthyServices}
          </div>
        </div>

        {/* 전체 엔드포인트 */}
        <div
          style={{
            background: '#f0f9ff',
            padding: '15px',
            borderRadius: '8px',
            border: '1px solid #cffafe',
          }}
        >
          <div style={{ fontSize: '12px', color: '#164e63', marginBottom: '5px' }}>
            전체 엔드포인트
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0891b2' }}>
            {systemMetadata.totalEndpoints}
          </div>
        </div>

        {/* 시스템 가동 시간 */}
        <div
          style={{
            background: '#ede9fe',
            padding: '15px',
            borderRadius: '8px',
            border: '1px solid #ddd6fe',
          }}
        >
          <div style={{ fontSize: '12px', color: '#5b21b6', marginBottom: '5px' }}>
            가동 시간
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#7c3aed' }}>
            {formatUptime(systemMetadata.uptime)}
          </div>
        </div>
      </div>

      {/* 서비스 목록 */}
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ margin: '0 0 15px 0', fontSize: '18px', color: '#111827' }}>
          서비스 상태
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '15px',
          }}
        >
          {services.map((service) => (
            <div
              key={service.id}
              onClick={() => setSelectedService(service)}
              style={{
                background: 'white',
                border: selectedService?.id === service.id ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '15px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              {/* 서비스 헤더 */}
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                {/* 상태 표시 */}
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: getStatusColor(service.status),
                    marginRight: '10px',
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                    {service.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    {service.framework}
                  </div>
                </div>
              </div>

              {/* 서비스 정보 */}
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '10px' }}>
                <div>포트: {service.port}</div>
                <div>버전: {service.version}</div>
                <div>엔드포인트: {service.endpoints}개</div>
              </div>

              {/* 상태 배지 */}
              <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #e5e7eb' }}>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: '500',
                    background:
                      service.status === 'healthy'
                        ? '#d1fae5'
                        : service.status === 'degraded'
                          ? '#fef3c7'
                          : '#fee2e2',
                    color:
                      service.status === 'healthy'
                        ? '#065f46'
                        : service.status === 'degraded'
                          ? '#92400e'
                          : '#991b1b',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    textTransform: 'uppercase',
                  }}
                >
                  {service.status === 'healthy'
                    ? '정상'
                    : service.status === 'degraded'
                      ? '저하'
                      : '비정상'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 상세 정보 */}
      {selectedService && (
        <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px' }}>
          <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', color: '#111827' }}>
            {selectedService.name} - 상세 정보
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '15px',
              marginBottom: '20px',
            }}
          >
            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>
                서비스 ID
              </div>
              <div style={{ fontSize: '14px', color: '#111827', fontFamily: 'monospace' }}>
                {selectedService.id}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>
                Base URL
              </div>
              <div style={{ fontSize: '14px', color: '#0891b2', fontFamily: 'monospace' }}>
                {selectedService.baseUrl}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>
                상태
              </div>
              <div style={{ fontSize: '14px', color: getStatusColor(selectedService.status) }}>
                {selectedService.status}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>
                버전
              </div>
              <div style={{ fontSize: '14px', color: '#111827' }}>
                {selectedService.version}
              </div>
            </div>
          </div>

          {/* Circuit Breaker 상태 */}
          {selectedService.circuitBreaker && (
            <div
              style={{
                background: '#f9fafb',
                padding: '15px',
                borderRadius: '6px',
                border: '1px solid #e5e7eb',
              }}
            >
              <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#111827' }}>
                Circuit Breaker 상태
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>상태</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                    {selectedService.circuitBreaker.state}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>실패 횟수</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                    {selectedService.circuitBreaker.failureCount}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>성공률</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                    {(selectedService.circuitBreaker.successRate * 100).toFixed(1)}%
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>평균 응답 시간</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                    {selectedService.circuitBreaker.averageResponseTime.toFixed(0)}ms
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default MetadataVisualization
