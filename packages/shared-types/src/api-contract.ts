import { z } from 'zod'
import type { RequestContext } from './request-context'

/**
 * API 요청의 표준 Envelope
 */
export interface ApiRequest<TPayload = unknown> {
  version: '1.0'
  service: string
  operation: string
  context: RequestContext
  payload: TPayload
  metadata?: Record<string, unknown>
  timeout?: number
}

/**
 * API 응답의 표준 Envelope
 */
export interface ApiResponse<TData = unknown> {
  success: boolean
  code: string
  message: string
  context: {
    requestId: string
    responseId: string
    timestamp: number
    processingTime: number
  }
  data?: TData
  errors?: ApiError[]
  warnings?: string[]
  pagination?: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

/**
 * API 에러 상세
 */
export interface ApiError {
  code: string
  message: string
  field?: string
  details?: Record<string, unknown>
}

/**
 * 응답 생성 헬퍼
 */
export class ApiResponseBuilder<T = unknown> {
  constructor(
    private requestId: string,
    private startTime: number,
  ) {}

  /**
   * 성공 응답
   */
  success(data: T, message = 'Success', code = 'SUCCESS', pagination?: ApiResponse<T>['pagination']): ApiResponse<T> {
    return {
      success: true,
      code,
      message,
      context: {
        requestId: this.requestId,
        responseId: this.generateResponseId(),
        timestamp: Date.now(),
        processingTime: Date.now() - this.startTime,
      },
      data,
      pagination,
    }
  }

  /**
   * 실패 응답
   */
  error(code: string, message: string, errors?: ApiError[], warnings?: string[]): ApiResponse<T> {
    return {
      success: false,
      code,
      message,
      context: {
        requestId: this.requestId,
        responseId: this.generateResponseId(),
        timestamp: Date.now(),
        processingTime: Date.now() - this.startTime,
      },
      errors,
      warnings,
    }
  }

  /**
   * 페이지네이션이 있는 성공 응답
   */
  successWithPagination(
    data: T[],
    page: number,
    pageSize: number,
    total: number,
    message = 'Success',
  ): ApiResponse<T[]> {
    const totalPages = Math.ceil(total / pageSize)

    return {
      success: true,
      code: 'SUCCESS',
      message,
      context: {
        requestId: this.requestId,
        responseId: this.generateResponseId(),
        timestamp: Date.now(),
        processingTime: Date.now() - this.startTime,
      },
      data,
      pagination: {
        page,
        pageSize,
        total,
        totalPages,
      },
    }
  }

  private generateResponseId(): string {
    return `res_v1_${Date.now().toString(36)}_${Math.random().toString(16).slice(2, 10)}`
  }
}

/**
 * User 서비스 API 계약
 */
export namespace UserServiceContract {
  export const GetUserSchema = z.object({
    userId: z.string().startsWith('usr_'),
  })

  export type GetUserRequest = z.infer<typeof GetUserSchema>

  export const CreateUserSchema = z.object({
    email: z.string().email(),
    name: z.string().min(1),
    role: z.enum(['admin', 'user', 'viewer']),
  })

  export type CreateUserRequest = z.infer<typeof CreateUserSchema>

  export const UpdateUserSchema = z.object({
    userId: z.string().startsWith('usr_'),
    email: z.string().email().optional(),
    name: z.string().min(1).optional(),
    role: z.enum(['admin', 'user', 'viewer']).optional(),
  })

  export type UpdateUserRequest = z.infer<typeof UpdateUserSchema>

  export const UserResponseSchema = z.object({
    id: z.string().startsWith('usr_'),
    email: z.string().email(),
    name: z.string(),
    role: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
    status: z.enum(['active', 'inactive', 'suspended']),
  })

  export type UserResponse = z.infer<typeof UserResponseSchema>

  export const endpoints = {
    getUser: {
      method: 'GET',
      path: '/api/v1/users/:userId',
      timeout: 5000,
      retries: 3,
    },
    createUser: {
      method: 'POST',
      path: '/api/v1/users',
      timeout: 10000,
      retries: 1,
    },
    updateUser: {
      method: 'PUT',
      path: '/api/v1/users/:userId',
      timeout: 10000,
      retries: 1,
    },
    listUsers: {
      method: 'GET',
      path: '/api/v1/users',
      timeout: 5000,
      retries: 3,
    },
  } as const
}

/**
 * Product 서비스 API 계약
 */
export namespace ProductServiceContract {
  export const GetProductSchema = z.object({
    productId: z.string().startsWith('prd_'),
  })

  export type GetProductRequest = z.infer<typeof GetProductSchema>

  export const CreateProductSchema = z.object({
    name: z.string().min(1),
    sku: z.string().min(1),
    price: z.number().positive(),
    categoryId: z.string().startsWith('cat_').optional(),
  })

  export type CreateProductRequest = z.infer<typeof CreateProductSchema>

  export const ProductResponseSchema = z.object({
    id: z.string().startsWith('prd_'),
    name: z.string(),
    sku: z.string(),
    price: z.number(),
    categoryId: z.string().startsWith('cat_').optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
  })

  export type ProductResponse = z.infer<typeof ProductResponseSchema>

  export const endpoints = {
    getProduct: {
      method: 'GET',
      path: '/api/v1/products/:productId',
      timeout: 5000,
      retries: 3,
    },
    createProduct: {
      method: 'POST',
      path: '/api/v1/products',
      timeout: 10000,
      retries: 1,
    },
    listProducts: {
      method: 'GET',
      path: '/api/v1/products',
      timeout: 5000,
      retries: 3,
    },
  } as const
}
