/**
 * 표준 에러 코드
 */
export const ErrorCodes = {
  // 성공 (2xx)
  SUCCESS: 'SUCCESS',
  CREATED: 'CREATED',

  // 클라이언트 에러 (4xx)
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  VALIDATION_ERROR: 'VALIDATION_ERROR',

  // 서버 에러 (5xx)
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  TIMEOUT: 'TIMEOUT',

  // 비즈니스 에러
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  USER_NOT_ACTIVE: 'USER_NOT_ACTIVE',
  DUPLICATE_EMAIL: 'DUPLICATE_EMAIL',
  INVENTORY_SHORTAGE: 'INVENTORY_SHORTAGE',
} as const

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes]

/**
 * HTTP 상태 코드 매핑
 */
export const ErrorCodeToHttpStatus: Record<ErrorCode, number> = {
  SUCCESS: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VALIDATION_ERROR: 422,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
  TIMEOUT: 504,
  INSUFFICIENT_FUNDS: 402,
  USER_NOT_ACTIVE: 403,
  DUPLICATE_EMAIL: 409,
  INVENTORY_SHORTAGE: 409,
}

/**
 * 에러 코드의 HTTP 상태 가져오기
 */
export function getHttpStatus(code: ErrorCode): number {
  return ErrorCodeToHttpStatus[code] || 500
}

/**
 * HTTP 상태 코드가 성공인지 확인
 */
export function isSuccessCode(code: ErrorCode): boolean {
  const status = getHttpStatus(code)
  return status >= 200 && status < 300
}

/**
 * HTTP 상태 코드가 클라이언트 에러인지 확인
 */
export function isClientError(code: ErrorCode): boolean {
  const status = getHttpStatus(code)
  return status >= 400 && status < 500
}

/**
 * HTTP 상태 코드가 서버 에러인지 확인
 */
export function isServerError(code: ErrorCode): boolean {
  const status = getHttpStatus(code)
  return status >= 500 && status < 600
}

/**
 * 에러 코드 설명
 */
export const ErrorCodeDescriptions: Record<ErrorCode, string> = {
  SUCCESS: '요청이 성공적으로 처리되었습니다',
  CREATED: '리소스가 성공적으로 생성되었습니다',
  BAD_REQUEST: '요청이 유효하지 않습니다',
  UNAUTHORIZED: '인증이 필요합니다',
  FORBIDDEN: '이 리소스에 접근할 권한이 없습니다',
  NOT_FOUND: '요청한 리소스를 찾을 수 없습니다',
  CONFLICT: '요청이 현재 상태와 충돌합니다',
  VALIDATION_ERROR: '입력 데이터가 검증에 실패했습니다',
  INTERNAL_ERROR: '서버 내부 오류가 발생했습니다',
  SERVICE_UNAVAILABLE: '서비스를 사용할 수 없습니다',
  TIMEOUT: '요청 처리 시간이 초과되었습니다',
  INSUFFICIENT_FUNDS: '잔액이 부족합니다',
  USER_NOT_ACTIVE: '사용자 계정이 활성화되지 않았습니다',
  DUPLICATE_EMAIL: '이미 존재하는 이메일입니다',
  INVENTORY_SHORTAGE: '재고가 부족합니다',
}
