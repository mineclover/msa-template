import React from 'react'
import Navigation from '../components/Navigation'
import MetadataVisualization from '../components/MetadataVisualization'

/**
 * 메타데이터 대시보드 페이지
 * 마이크로서비스 시스템의 전체 상태를 시각화합니다.
 */
export function MetadataPage() {
  return (
    <div style={{ background: '#ffffff', minHeight: '100vh' }}>
      <Navigation currentPage="/metadata" />
      <MetadataVisualization />
    </div>
  )
}

export default MetadataPage
