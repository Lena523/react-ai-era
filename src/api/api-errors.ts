import type { Lang } from '@/translations';

export type ApiErrorCode =
  | 'NOT_FOUND'
  | 'NETWORK'
  | 'RATE_LIMIT'
  | 'BAD_REQUEST'
  | 'SERVER'
  | 'INVALID_RESPONSE';

export type ApiEndpoint = 'geocoding' | 'forecast';

export interface ApiErrorOptions {
  code: ApiErrorCode;
  message: string;
  endpoint?: ApiEndpoint;
  statusCode?: number;
  cause?: unknown;
  lang?: Lang;
}

export default class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly endpoint?: ApiEndpoint;
  readonly statusCode?: number;
  readonly lang?: Lang;

  constructor({ code, message, endpoint, statusCode, cause, lang }: ApiErrorOptions) {
    super(message, { cause });
    this.name = 'ApiError';
    this.code = code;
    this.endpoint = endpoint;
    this.statusCode = statusCode;
    this.lang = lang;
  }

  get isRetryable(): boolean {
    return this.code === 'NETWORK' || this.code === 'SERVER' || this.code === 'RATE_LIMIT';
  }

  static fromHttpStatus(statusCode: number, endpoint: ApiEndpoint, reason?: string): ApiError {
    if (statusCode === 429) {
      return new ApiError({
        code: 'RATE_LIMIT',
        message: reason || 'Too many requests',
        endpoint,
        statusCode,
      });
    }
    if (statusCode >= 400 && statusCode < 500) {
      return new ApiError({
        code: 'BAD_REQUEST',
        message: reason || `Client error (${statusCode})`,
        endpoint,
        statusCode,
      });
    }
    return new ApiError({
      code: 'SERVER',
      message: reason || `Server error (${statusCode})`,
      endpoint,
      statusCode,
    });
  }
}
