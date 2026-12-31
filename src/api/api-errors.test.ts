import { describe, expect, it } from 'vitest';
import ApiError, { type ApiErrorCode } from './api-errors';

describe('ApiError', () => {
  it('stores error fields, cause, and language on the instance', () => {
    const cause = new Error('Socket closed');
    const error = new ApiError({
      code: 'NETWORK',
      message: 'Connection lost',
      endpoint: 'forecast',
      statusCode: 503,
      cause,
      lang: 'ru',
    });

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.name).toBe('ApiError');
    expect(error.code).toBe('NETWORK');
    expect(error.message).toBe('Connection lost');
    expect(error.endpoint).toBe('forecast');
    expect(error.statusCode).toBe(503);
    expect(error.cause).toBe(cause);
    expect(error.lang).toBe('ru');
  });

  it.each<[ApiErrorCode, boolean]>([
    ['NETWORK', true],
    ['SERVER', true],
    ['RATE_LIMIT', true],
    ['NOT_FOUND', false],
    ['BAD_REQUEST', false],
    ['INVALID_RESPONSE', false],
  ])('returns isRetryable = %s for code %s', (code, expected) => {
    const error = new ApiError({ code, message: 'Test error' });

    expect(error.isRetryable).toBe(expected);
  });

  describe('fromHttpStatus', () => {
    it('creates RATE_LIMIT error for status 429 with default and custom reason', () => {
      const defaultError = ApiError.fromHttpStatus(429, 'geocoding');
      expect(defaultError.code).toBe('RATE_LIMIT');
      expect(defaultError.message).toBe('Too many requests');
      expect(defaultError.endpoint).toBe('geocoding');
      expect(defaultError.statusCode).toBe(429);

      const customError = ApiError.fromHttpStatus(429, 'forecast', 'Quota exceeded');
      expect(customError.code).toBe('RATE_LIMIT');
      expect(customError.message).toBe('Quota exceeded');
      expect(customError.endpoint).toBe('forecast');
    });

    it('creates BAD_REQUEST error for 4xx statuses other than 429', () => {
      const defaultError = ApiError.fromHttpStatus(400, 'geocoding');
      expect(defaultError.code).toBe('BAD_REQUEST');
      expect(defaultError.message).toBe('Client error (400)');
      expect(defaultError.endpoint).toBe('geocoding');
      expect(defaultError.statusCode).toBe(400);

      const customError = ApiError.fromHttpStatus(404, 'geocoding', 'Missing city');
      expect(customError.code).toBe('BAD_REQUEST');
      expect(customError.message).toBe('Missing city');
      expect(customError.statusCode).toBe(404);
    });

    it('creates SERVER error for 5xx statuses with default and custom reason', () => {
      const defaultError = ApiError.fromHttpStatus(502, 'forecast');
      expect(defaultError.code).toBe('SERVER');
      expect(defaultError.message).toBe('Server error (502)');
      expect(defaultError.endpoint).toBe('forecast');
      expect(defaultError.statusCode).toBe(502);

      const customError = ApiError.fromHttpStatus(500, 'forecast', 'Upstream down');
      expect(customError.code).toBe('SERVER');
      expect(customError.message).toBe('Upstream down');
      expect(customError.statusCode).toBe(500);
    });
  });
});
