import React from 'react'
import Navigation from '../components/Navigation'

/**
 * 서비스 목록 페이지
 * 등록된 모든 마이크로서비스의 상세 정보를 표시합니다.
 */
export function ServicesPage() {
  const services = [
    {
      id: 'web-main',
      name: 'Web Main',
      version: '1.0.0',
      status: 'healthy',
      port: 8080,
      framework: 'React',
      description: '메인 통합 플랫폼 및 대시보드',
      endpoints: 5,
      url: 'http://localhost:8080',
      features: ['대시보드', 'iframe 통합', '서비스 모니터링', '메타데이터 시각화'],
    },
    {
      id: 'web-portal',
      name: 'Web Portal',
      version: '1.0.0',
      status: 'healthy',
      port: 8081,
      framework: 'React',
      description: '사용자 관리 포탈',
      endpoints: 8,
      url: 'http://localhost:8081',
      features: ['사용자 목록', '프로필 관리', '권한 관리', '감시 로그'],
    },
    {
      id: 'web-integration-astro',
      name: 'Web Integration (Astro)',
      version: '1.0.0',
      status: 'healthy',
      port: 8082,
      framework: 'Astro',
      description: '상품 및 판매 관리 서비스',
      endpoints: 12,
      url: 'http://localhost:8082',
      features: ['상품 관리', '재고 관리', '판매 분석', '고성능 렌더링'],
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return { bg: '#d1fae5', text: '#065f46', label: '정상' }
      case 'degraded':
        return { bg: '#fef3c7', text: '#92400e', label: '저하' }
      case 'unhealthy':
        return { bg: '#fee2e2', text: '#991b1b', label: '비정상' }
      default:
        return { bg: '#f3f4f6', text: '#374151', label: '미정' }
    }
  }

  return (
    <div>
      <Navigation currentPage="/services" />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      {/* 헤더 */}
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ margin: '0 0 10px 0', fontSize: '32px', color: '#111827' }}>
          🎯 서비스 목록
        </h1>
        <p style={{ margin: 0, fontSize: '16px', color: '#6b7280' }}>
          현재 실행 중인 모든 마이크로서비스의 상세 정보입니다.
        </p>
      </div>

      {/* 통계 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '40px',
        }}
      >
        {[
          { label: '전체 서비스', value: services.length },
          { label: '정상 서비스', value: services.filter((s) => s.status === 'healthy').length },
          {
            label: '전체 엔드포인트',
            value: services.reduce((sum, s) => sum + s.endpoints, 0),
          },
        ].map((stat, idx) => (
          <div
            key={idx}
            style={{
              background: '#f3f4f6',
              padding: '20px',
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
            }}
          >
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
              {stat.label}
            </div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* 서비스 카드 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: '24px',
        }}
      >
        {services.map((service) => {
          const statusColor = getStatusColor(service.status)
          return (
            <div
              key={service.id}
              style={{
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '24px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 12px 24px rgba(0, 0, 0, 0.15)'
                e.currentTarget.style.transform = 'translateY(-4px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.07)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {/* 헤더 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'start',
                  justifyContent: 'space-between',
                  marginBottom: '16px',
                }}
              >
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', color: '#111827' }}>
                    {service.name}
                  </h3>
                  <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>
                    v{service.version}
                  </p>
                </div>
                <span
                  style={{
                    background: statusColor.bg,
                    color: statusColor.text,
                    fontSize: '11px',
                    fontWeight: '600',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {statusColor.label}
                </span>
              </div>

              {/* 설명 */}
              <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#4b5563' }}>
                {service.description}
              </p>

              {/* 기본 정보 */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                  marginBottom: '16px',
                  padding: '16px',
                  background: '#f9fafb',
                  borderRadius: '8px',
                }}
              >
                <div>
                  <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>
                    포트
                  </div>
                  <div
                    style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#111827',
                      fontFamily: 'monospace',
                    }}
                  >
                    :{service.port}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>
                    프레임워크
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#111827' }}>
                    {service.framework}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>
                    엔드포인트
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#111827' }}>
                    {service.endpoints}개
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>
                    상태
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: statusColor.text }}>
                    {statusColor.label}
                  </div>
                </div>
              </div>

              {/* 기능 목록 */}
              <div style={{ marginBottom: '16px' }}>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6b7280',
                    marginBottom: '8px',
                  }}
                >
                  주요 기능
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {service.features.map((feature, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '12px',
                        background: '#dbeafe',
                        color: '#1e40af',
                        padding: '4px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              {/* 액션 버튼 */}
              <a
                href={service.url}
                style={{
                  display: 'block',
                  background: '#667eea',
                  color: 'white',
                  padding: '12px 16px',
                  borderRadius: '6px',
                  textAlign: 'center',
                  fontSize: '14px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#5568d3'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#667eea'
                }}
              >
                서비스 접속 →
              </a>
            </div>
          )
        })}
      </div>

      {/* 도움말 섹션 */}
      <div
        style={{
          marginTop: '60px',
          background: '#f0f9ff',
          border: '1px solid #bfdbfe',
          borderRadius: '8px',
          padding: '20px',
        }}
      >
        <h2 style={{ margin: '0 0 12px 0', fontSize: '16px', color: '#1e40af' }}>
          💡 새로운 서비스를 추가하고 싶으신가요?
        </h2>
        <p style={{ margin: 0, fontSize: '14px', color: '#1e40af' }}>
          다음 명령어를 사용하여 1분 안에 새로운 마이크로서비스를 생성할 수 있습니다:
        </p>
        <pre
          style={{
            margin: '12px 0 0 0',
            background: 'white',
            padding: '12px',
            borderRadius: '4px',
            fontSize: '13px',
            fontFamily: 'monospace',
            color: '#111827',
            border: '1px solid #bfdbfe',
            overflowX: 'auto',
          }}
        >
          pnpm generate:service --name=my-service --framework=react --port=8083
        </pre>
        <p style={{ margin: '12px 0 0 0', fontSize: '12px', color: '#1e40af' }}>
          자세한 내용은 <span style={{ fontWeight: 'bold' }}>QUICKSTART_TEMPLATES.md</span>를
          참고하세요.
        </p>
      </div>
      </div>
    </div>
  )
}

export default ServicesPage
