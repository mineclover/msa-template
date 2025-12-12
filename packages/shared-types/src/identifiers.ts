import { randomUUID } from 'node:crypto'

/**
 * 엔티티 타입 및 프리픽스 정의
 */
export const ENTITY_PREFIXES = {
  // User 서비스 (web-portal)
  user: 'usr',
  role: 'rol',
  permission: 'perm',

  // Product 서비스 (web-integration-astro)
  product: 'prd',
  category: 'cat',
  inventory: 'inv',

  // Order 서비스 (future)
  order: 'ord',
  orderItem: 'oit',
  payment: 'pmt',

  // Analytics 서비스 (future)
  analytics: 'ana',
  event: 'evt',
  metric: 'mtr',

  // System
  request: 'req',
  response: 'res',
  session: 'ses',
  batch: 'btc',
} as const

export type EntityType = keyof typeof ENTITY_PREFIXES

/**
 * ID 생성 함수
 * 형식: prefix_version_timestamp_uuid
 * 예: usr_v1_a1b2c3d4_f6e5d4c3
 */
export function generateId(type: EntityType, version = 'v1'): string {
  const prefix = ENTITY_PREFIXES[type]
  const timestamp = Date.now().toString(36)
  const uuid = randomUUID().replace(/-/g, '').slice(0, 8)
  return `${prefix}_${version}_${timestamp}_${uuid}`
}

/**
 * ID 파싱
 */
export interface ParsedId {
  prefix: string
  version: string
  timestamp: number
  uuid: string
  type: EntityType | null
}

export function parseId(id: string): ParsedId | null {
  const match = id.match(/^([a-z]+)_([v\d]+)_([a-z0-9]+)_([a-z0-9]+)$/)
  if (!match) return null

  const [, prefix, version, timestamp, uuid] = match

  const type = (Object.entries(ENTITY_PREFIXES).find(([, p]) => p === prefix)?.[0] as EntityType) || null

  return {
    prefix,
    version,
    timestamp: parseInt(timestamp, 36),
    uuid,
    type,
  }
}

/**
 * ID 검증
 */
export function isValidId(id: string, expectedType?: EntityType): boolean {
  const parsed = parseId(id)
  if (!parsed) return false

  if (expectedType && parsed.type !== expectedType) {
    return false
  }

  return true
}

/**
 * ID에서 타입 추출
 */
export function getIdType(id: string): EntityType | null {
  const parsed = parseId(id)
  return parsed?.type || null
}

/**
 * ID에서 생성 시간 추출
 */
export function getIdTimestamp(id: string): number | null {
  const parsed = parseId(id)
  return parsed?.timestamp || null
}
