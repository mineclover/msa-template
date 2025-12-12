import { generateId } from './identifiers'

/**
 * 요청 추적 컨텍스트
 */
export interface RequestContext {
  requestId: string // req_v1_... 형식
  traceId: string // 분산 추적 ID
  spanId: string // 현재 스팬 ID
  parentSpanId?: string // 부모 스팬 ID
  userId?: string // 요청 사용자 ID (usr_v1_...)
  timestamp: number // 요청 시작 시간 (ms)
  source: string // 요청 발신처 (web-main, web-portal, ...)
  correlationId?: string // 비즈니스 상관관계 ID
}

/**
 * 요청 컨텍스트 생성
 */
export function createRequestContext(source: string, userId?: string, parentContext?: RequestContext): RequestContext {
  const timestamp = Date.now()

  return {
    requestId: generateId('request'),
    traceId: parentContext?.traceId || generateTraceId(),
    spanId: generateSpanId(),
    parentSpanId: parentContext?.spanId,
    userId,
    timestamp,
    source,
  }
}

/**
 * W3C Trace Context 기반 ID 생성
 */
export function generateTraceId(): string {
  // 32자의 16진수 문자열
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
}

/**
 * Span ID 생성
 */
export function generateSpanId(): string {
  // 16자의 16진수 문자열
  return Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
}

/**
 * Baggage - 요청 컨텍스트를 헤더로 변환
 */
export function contextToHeaders(context: RequestContext): Record<string, string> {
  const headers: Record<string, string> = {
    'x-request-id': context.requestId,
    'x-trace-id': context.traceId,
    'x-span-id': context.spanId,
    'x-source': context.source,
    traceparent: `00-${context.traceId}-${context.spanId}-01`,
  }

  if (context.parentSpanId) {
    headers['x-parent-span-id'] = context.parentSpanId
  }

  if (context.userId) {
    headers['x-user-id'] = context.userId
  }

  if (context.correlationId) {
    headers['x-correlation-id'] = context.correlationId
  }

  return headers
}

/**
 * 헤더에서 컨텍스트 복원
 */
export function headersToContext(
  headers: Record<string, string | string[] | undefined>,
  source: string,
): RequestContext {
  const getString = (key: string): string | undefined => {
    const value = headers[key]
    return Array.isArray(value) ? value[0] : value
  }

  return {
    requestId: getString('x-request-id') || generateId('request'),
    traceId: getString('x-trace-id') || generateTraceId(),
    spanId: getString('x-span-id') || generateSpanId(),
    parentSpanId: getString('x-parent-span-id'),
    userId: getString('x-user-id'),
    timestamp: Date.now(),
    source,
    correlationId: getString('x-correlation-id'),
  }
}
