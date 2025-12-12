import React from 'react'

interface NavItem {
  label: string
  href: string
  icon: string
  isActive?: boolean
}

interface NavigationProps {
  currentPage?: string
  onNavigate?: (href: string) => void
}

/**
 * 공통 네비게이션 컴포넌트
 * 모든 페이지에서 사용할 수 있는 헤더 네비게이션
 */
export function Navigation({ currentPage = 'home', onNavigate }: NavigationProps) {
  const navItems: NavItem[] = [
    { label: '홈', href: '/', icon: '🏠' },
    { label: '메타데이터', href: '/metadata', icon: '📊' },
    { label: '서비스', href: '/services', icon: '⚙️' },
    { label: '문서', href: '/docs', icon: '📚' },
  ]

  return (
    <nav
      style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '64px',
          }}
        >
          {/* 로고 */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              onNavigate?.('/')
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              textDecoration: 'none',
              color: '#111827',
              fontSize: '18px',
              fontWeight: '700',
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: '24px' }}>🚀</span>
            MSA
          </a>

          {/* 네비게이션 아이템 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0',
            }}
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate?.(item.href)
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '12px 16px',
                  color: currentPage === item.href ? '#667eea' : '#6b7280',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: currentPage === item.href ? '600' : '500',
                  cursor: 'pointer',
                  borderBottom: currentPage === item.href ? '3px solid #667eea' : '3px solid transparent',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== item.href) {
                    e.currentTarget.style.color = '#111827'
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== item.href) {
                    e.currentTarget.style.color = '#6b7280'
                  }
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>

          {/* 우측 정보 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '13px',
              color: '#6b7280',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  display: 'inline-block',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#10b981',
                }}
              />
              운영 중
            </span>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navigation
