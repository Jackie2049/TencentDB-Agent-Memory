/**
 * Error handler middleware — catches unhandled exceptions and returns ApiResponseEnvelope.
 */

import type { Context } from "hono";
import { wrapError } from "../api-helpers.js";
import { createLogger } from "../logger.js";

const log = createLogger("error-handler");

/** 携带 HTTP 状态码的错误；errorHandler 据此返回对应状态，而不是一律 500。 */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message?: string,
  ) {
    super(message ?? `HTTP ${status}`);
    this.name = "HttpError";
  }
}

export function errorHandler(err: Error, c: Context) {
  const status = err instanceof HttpError ? err.status : 500;
  const msg = err instanceof Error ? err.message : String(err);
  if (status >= 500) {
    log.error(`unhandled error: ${msg}`);
  } else {
    log.warn(`request error (${status}): ${msg}`);
  }
  return c.json(wrapError(status, msg), status);
}
