import type {ErrorRequestHandler } from 'express';
import { ServerError } from '@nexusapp/shared';
import { logger } from '@/utils/logger';

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  logger.error({err}, "Unhandled error occurred during request processing");

  const error = err instanceof ServerError ? err : undefined;
  const statusCode = error?.statusCode ?? 500;
  const message = statusCode >= 500 ? "Internal Server Error" : error?.message ?? "unknown error";
  const payload = error?.details ? { error: { message, details: error.details } } : { error: { message } };

    res.status(statusCode).json(payload);
  }

 
