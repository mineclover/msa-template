export default function App() {
  const services = [
    {
      id: 'web-main',
      name: 'Web Main',
      port: 8080,
      url: 'http://localhost:8080',
      icon: '🚀',
      description: '메인 통합 플랫폼 및 대시보드',
    },
    {
      id: 'web-portal',
      name: 'Web Portal',
      port: 8081,
      url: 'http://localhost:8081',
      icon: '👤',
      description: '사용자 관리 포탈',
      current: true,
    },
    {
      id: 'web-integration-astro',
      name: 'Web Integration (Astro)',
      port: 8082,
      url: 'http://localhost:8082',
      icon: '🛍️',
      description: '상품 및 판매 관리 서비스',
    },
  ]

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '40px 20px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* 헤더 */}
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto 40px',
          color: 'white',
        }}
      >
        <h1 style={{ margin: '0 0 10px 0', fontSize: '32px' }}>👤 Web Portal Service</h1>
        <p style={{ margin: 0, fontSize: '16px', opacity: 0.9 }}>
          사용자 관리 및 권한 제어 서비스 (포트 8081)
        </p>
      </div>

      {/* 메인 컨텐츠 */}
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* 서비스 네비게이션 */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ color: 'white', marginBottom: '20px', fontSize: '20px' }}>
            📍 마이크로서비스 네비게이션
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '20px',
            }}
          >
            {services.map((service) => (
              <a
                key={service.id}
                href={service.url}
                target={service.current ? undefined : '_blank'}
                rel={service.current ? undefined : 'noopener noreferrer'}
                style={{
                  display: 'block',
                  background: service.current ? 'rgba(255,255,255, 0.95)' : 'white',
                  padding: '24px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  color: '#111827',
                  boxShadow: '0 4px 6px rgba(0,0,0, 0.1)',
                  transition: 'all 0.3s ease',
                  border: service.current ? '3px solid #667eea' : 'none',
                }}
                onMouseEnter={(e) => {
                  if (!service.current) {
                    e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0, 0.15)'
                    e.currentTarget.style.transform = 'translateY(-4px)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!service.current) {
                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0, 0.1)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'start', marginBottom: '12px' }}>
                  <span style={{ fontSize: '24px', marginRight: '12px' }}>{service.icon}</span>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
                      {service.name}
                    </h3>
                    {service.current && (
                      <span
                        style={{
                          display: 'inline-block',
                          fontSize: '11px',
                          background: '#667eea',
                          color: 'white',
                          padding: '2px 8px',
                          borderRadius: '3px',
                          marginTop: '4px',
                        }}
                      >
                        현재 서비스
                      </span>
                    )}
                  </div>
                </div>
                <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6b7280' }}>
                  {service.description}
                </p>
                <div style={{ fontSize: '12px', color: '#667eea', fontWeight: '600' }}>
                  포트: {service.port} →
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* 기능 소개 */}
        <div
          style={{
            background: 'white',
            padding: '30px',
            borderRadius: '12px',
            marginTop: '40px',
          }}
        >
          <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', color: '#111827' }}>
            🎯 주요 기능
          </h2>
          <ul
            style={{
              margin: 0,
              paddingLeft: '20px',
              listStyle: 'none',
              color: '#4b5563',
            }}
          >
            {[
              '사용자 계정 및 프로필 관리',
              '역할 및 권한 관리',
              '사용자 목록 및 검색',
              '접근 이력 및 감시 로그',
              '보안 정책 설정',
            ].map((feature, idx) => (
              <li
                key={idx}
                style={{
                  padding: '8px 0',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <span style={{ marginRight: '10px', color: '#667eea' }}>✓</span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* 정보 */}
        <div
          style={{
            background: 'rgba(255,255,255, 0.1)',
            padding: '20px',
            borderRadius: '8px',
            marginTop: '30px',
            color: 'white',
            fontSize: '14px',
          }}
        >
          <p style={{ margin: 0 }}>
            💡 <strong>팁:</strong> 메인 대시보드에서 모든 서비스를 한 곳에서 관리하고 모니터링할 수
            있습니다.
          </p>
        </div>
      </div>
    </div>
  )
}
