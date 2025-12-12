import React from 'react'

interface Service {
  id: string
  name: string
  description: string
  port: number
  framework: string
  status: 'running' | 'pending' | 'error'
  url: string
  color: string
}

interface DashboardLink {
  id: string
  name: string
  description: string
  icon: string
  url: string
  category: 'monitoring' | 'documentation' | 'tools'
}

/**
 * 마이크로서비스 아키텍처 랜딩 페이지
 * 모든 서비스와 기능으로의 네비게이션을 제공합니다.
 */
export function LandingPage() {
  const services: Service[] = [
    {
      id: 'web-main',
      name: 'Web Main',
      description: '메인 통합 플랫폼 및 대시보드. 모든 서비스의 중앙 진입점입니다.',
      port: 8080,
      framework: 'React',
      status: 'running',
      url: 'http://localhost:8080',
      color: '#3b82f6',
    },
    {
      id: 'web-portal',
      name: 'Web Portal',
      description: '사용자 관리 포탈. 사용자 목록 관리 및 프로필 조회를 제공합니다.',
      port: 8081,
      framework: 'React',
      status: 'running',
      url: 'http://localhost:8081',
      color: '#10b981',
    },
    {
      id: 'web-integration-astro',
      name: 'Web Integration (Astro)',
      description: '상품 및 판매 관리 서비스. 고성능 정적 렌더링을 제공합니다.',
      port: 8082,
      framework: 'Astro',
      status: 'running',
      url: 'http://localhost:8082',
      color: '#f59e0b',
    },
  ]

  const dashboards: DashboardLink[] = [
    {
      id: 'metadata',
      name: '메타데이터 대시보드',
      description: '전체 시스템 상태, 서비스 헬스 체크, Circuit Breaker 모니터링',
      icon: '📊',
      url: '/metadata',
      category: 'monitoring',
    },
    {
      id: 'services',
      name: '서비스 관리',
      description: '등록된 서비스 목록 및 상세 정보',
      icon: '⚙️',
      url: '/services',
      category: 'monitoring',
    },
    {
      id: 'api-docs',
      name: 'API 문서',
      description: '서비스 간 API 계약 및 엔드포인트 문서',
      icon: '📚',
      url: '/api-docs',
      category: 'documentation',
    },
  ]

  const documentations = [
    {
      id: 'readme',
      name: 'README',
      description: '프로젝트 개요 및 빠른 시작 가이드',
      url: '/',
      icon: '📄',
    },
    {
      id: 'standards',
      name: '표준 문서',
      description: '서비스 통신, 명명 규칙, API 계약, DB 설계, 테스트 표준',
      url: '/',
      icon: '📋',
    },
    {
      id: 'architecture',
      name: '아키텍처',
      description: '마이크로서비스 구조, 개발 vs 운영, Kubernetes 설정',
      url: '/',
      icon: '🏗️',
    },
    {
      id: 'templates',
      name: '템플릿 & 도구',
      description: '서비스 템플릿, CLI 생성기, 시각화 대시보드',
      url: '/',
      icon: '🛠️',
    },
  ]

  return (
    <div style={{ background: '#f9fafb', minHeight: '100vh' }}>
      {/* 헤더 */}
      <header
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '60px 20px',
          textAlign: 'center',
          borderBottom: '4px solid #667eea',
        }}
      >
        <h1 style={{ margin: '0 0 10px 0', fontSize: '48px', fontWeight: 'bold' }}>
          🚀 프론트엔드 마이크로서비스
        </h1>
        <p style={{ margin: '0 0 20px 0', fontSize: '18px', opacity: 0.9 }}>
          TypeScript 기반 모노레포 프론트엔드 마이크로서비스 아키텍처
        </p>
        <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>
          개발: Concurrent 다중 포트 (8080-808X) | 운영: Kubernetes Gateway API 기반
        </p>
      </header>

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 20px' }}>
        {/* 프로젝트 목표 */}
        <section style={{ marginBottom: '60px' }}>
          <h2 style={{ fontSize: '28px', color: '#111827', marginBottom: '20px' }}>
            📌 프로젝트 목표
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            {[
              {
                title: '서비스 독립성',
                desc: '각 서비스는 독립적인 포트에서 실행되며 자체 도메인을 가집니다.',
              },
              {
                title: '개발/운영 분리',
                desc: 'Dev: 다중 포트 실행 | Prod: Kubernetes Gateway API 기반 라우팅',
              },
              {
                title: '표준화된 통신',
                desc: 'Envelope Pattern, Circuit Breaker, W3C Trace Context 사용',
              },
              {
                title: '공유 타입 시스템',
                desc: '@sample/shared-types로 엔티티 ID, API 계약, 에러 코드 표준화',
              },
              {
                title: '빠른 개발',
                desc: 'CLI 도구로 새 서비스를 1분 내에 생성',
              },
              {
                title: '실시간 모니터링',
                desc: '메타데이터 대시보드로 전체 시스템 상태 시각화',
              },
            ].map((goal, idx) => (
              <div
                key={idx}
                style={{
                  background: 'white',
                  padding: '20px',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                }}
              >
                <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#667eea' }}>
                  {goal.title}
                </h3>
                <p style={{ margin: 0, fontSize: '14px', color: '#6b7280', lineHeight: '1.6' }}>
                  {goal.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 활성 서비스 */}
        <section style={{ marginBottom: '60px' }}>
          <h2 style={{ fontSize: '28px', color: '#111827', marginBottom: '20px' }}>
            🎯 활성 서비스
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
              gap: '20px',
            }}
          >
            {services.map((service) => (
              <a
                key={service.id}
                href={service.url}
                style={{
                  display: 'block',
                  background: 'white',
                  border: `2px solid ${service.color}`,
                  borderRadius: '12px',
                  padding: '24px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)'
                  e.currentTarget.style.boxShadow = '0 12px 24px rgba(0, 0, 0, 0.15)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.07)'
                }}
              >
                {/* 헤더 */}
                <div style={{ marginBottom: '12px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <h3 style={{ margin: 0, fontSize: '20px', color: '#111827' }}>
                      {service.name}
                    </h3>
                    <span
                      style={{
                        display: 'inline-block',
                        background: '#dbeafe',
                        color: '#1e40af',
                        fontSize: '12px',
                        fontWeight: '600',
                        padding: '4px 12px',
                        borderRadius: '20px',
                      }}
                    >
                      {service.framework}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>
                    포트 {service.port}
                  </p>
                </div>

                {/* 설명 */}
                <p
                  style={{
                    margin: '0 0 16px 0',
                    fontSize: '14px',
                    color: '#4b5563',
                    lineHeight: '1.6',
                  }}
                >
                  {service.description}
                </p>

                {/* 상태 */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13px',
                    color: '#059669',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: '#10b981',
                    }}
                  />
                  정상 운영 중
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 모니터링 & 대시보드 */}
        <section style={{ marginBottom: '60px' }}>
          <h2 style={{ fontSize: '28px', color: '#111827', marginBottom: '20px' }}>
            📊 모니터링 & 대시보드
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '20px',
            }}
          >
            {dashboards.map((dashboard) => (
              <a
                key={dashboard.id}
                href={dashboard.url}
                style={{
                  display: 'block',
                  background: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '20px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f3f4f6'
                  e.currentTarget.style.borderColor = '#d1d5db'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'white'
                  e.currentTarget.style.borderColor = '#e5e7eb'
                }}
              >
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>{dashboard.icon}</div>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#111827' }}>
                  {dashboard.name}
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#6b7280', lineHeight: '1.5' }}>
                  {dashboard.description}
                </p>
              </a>
            ))}
          </div>
        </section>

        {/* 문서 및 가이드 */}
        <section style={{ marginBottom: '60px' }}>
          <h2 style={{ fontSize: '28px', color: '#111827', marginBottom: '20px' }}>
            📚 문서 및 가이드
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px',
            }}
          >
            {[
              {
                name: '빠른 시작',
                items: [
                  { icon: '📖', title: 'README.md', desc: '프로젝트 개요 및 설정' },
                  { icon: '⚡', title: 'QUICKSTART_TEMPLATES.md', desc: '템플릿 및 CLI 도구' },
                ],
              },
              {
                name: '표준 및 규칙',
                items: [
                  { icon: '📋', title: 'SERVICE_STANDARDS.md', desc: '서비스 통신 표준' },
                  { icon: '🏷️', title: 'NAMING_CONVENTIONS.md', desc: '명명 규칙' },
                  { icon: '📡', title: 'API_CONTRACT_STANDARDS.md', desc: 'API 계약' },
                ],
              },
              {
                name: '설계 및 구현',
                items: [
                  { icon: '🏗️', title: 'ARCHITECTURE.md', desc: '아키텍처 상세' },
                  { icon: '🗄️', title: 'DATABASE_SCHEMA_STANDARDS.md', desc: 'DB 설계' },
                  { icon: '🧪', title: 'TESTING_STANDARDS.md', desc: '테스트 표준' },
                ],
              },
              {
                name: '도구 및 템플릿',
                items: [
                  { icon: '🛠️', title: 'TEMPLATE_GUIDE.md', desc: '템플릿 가이드' },
                  { icon: '🔍', title: 'STANDARDIZATION_INDEX.md', desc: '표준화 지수' },
                ],
              },
            ].map((category, idx) => (
              <div
                key={idx}
                style={{
                  background: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '20px',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                }}
              >
                <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#111827' }}>
                  {category.name}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {category.items.map((item, itemIdx) => (
                    <div key={itemIdx}>
                      <div style={{ fontSize: '18px', marginBottom: '4px' }}>{item.icon}</div>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>
                        {item.title}
                      </div>
                      <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 시작하기 */}
        <section
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '40px',
            borderRadius: '12px',
            marginBottom: '40px',
            textAlign: 'center',
          }}
        >
          <h2 style={{ margin: '0 0 16px 0', fontSize: '24px' }}>🚀 지금 시작하기</h2>
          <p style={{ margin: '0 0 24px 0', fontSize: '16px', opacity: 0.9 }}>
            새로운 마이크로서비스를 1분 안에 생성하고 개발을 시작하세요!
          </p>
          <div
            style={{
              background: 'rgba(0, 0, 0, 0.2)',
              padding: '16px 24px',
              borderRadius: '8px',
              fontFamily: 'monospace',
              fontSize: '14px',
              marginBottom: '16px',
            }}
          >
            pnpm generate:service --name=my-service
          </div>
          <p style={{ margin: 0, fontSize: '13px', opacity: 0.8 }}>
            자세한 내용은{' '}
            <span style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
              QUICKSTART_TEMPLATES.md
            </span>
            를 참고하세요.
          </p>
        </section>

        {/* 기술 스택 */}
        <section>
          <h2 style={{ fontSize: '28px', color: '#111827', marginBottom: '20px' }}>
            🛠️ 기술 스택
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            {[
              { name: 'Node.js', version: 'v20.17.0' },
              { name: 'pnpm', version: 'v10.22.0' },
              { name: 'React', version: '18.2' },
              { name: 'Astro', version: 'v5.16.5' },
              { name: 'Vite', version: 'v5.4.21' },
              { name: 'TypeScript', version: '^5.3.3' },
              { name: 'Biome', version: '^2.3.3' },
              { name: 'Vitest', version: '^4.0.6' },
              { name: 'Playwright', version: '^1.56.1' },
              { name: 'Zod', version: 'latest' },
            ].map((tech, idx) => (
              <div
                key={idx}
                style={{
                  background: 'white',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#111827' }}>
                  {tech.name}
                </div>
                <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                  {tech.version}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 푸터 */}
      <footer
        style={{
          background: '#1f2937',
          color: '#9ca3af',
          padding: '40px 20px',
          textAlign: 'center',
          marginTop: '80px',
          borderTop: '1px solid #374151',
        }}
      >
        <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
          © 2024 Frontend Microservices Architecture
        </p>
        <p style={{ margin: 0, fontSize: '12px' }}>
          TypeScript 기반 모노레포 프론트엔드 마이크로서비스 아키텍처
        </p>
      </footer>
    </div>
  )
}

export default LandingPage
