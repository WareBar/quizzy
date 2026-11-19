import axios from "axios"

/**
 * Error payload returned by the Quizzy API.
 * Matches the shape produced by the backend's global error handler
 * (apps/server/src/app.ts -> setErrorHandler).
 */
export interface ApiErrorResponse {
  /** Machine-readable error code, e.g. 'INVALID_CREDENTIALS' */
  code: string
  /** Human-readable message */
  detail: string
  /** Fastify schema-validation issues — only present on 400 validation errors */
  issues?: unknown
}

export function isApiErrorResponse(data: unknown): data is ApiErrorResponse {
  if (typeof data !== "object" || data === null) return false
  const { code, detail } = data as Record<string, unknown>
  return typeof code === "string" && typeof detail === "string"
}

/**
 * Normalizes any thrown value into the API's error shape so call sites
 * never deal with `unknown`.
 */
export function getApiError(
  error: unknown,
  fallbackDetail = "An unexpected error occurred.",
): ApiErrorResponse {
  // The axios response interceptor rejects with the raw response body,
  // which is already in the API error shape.
  if (isApiErrorResponse(error)) return error

  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data
    if (isApiErrorResponse(data)) return data

    if (!error.response || error.code === "ERR_NETWORK") {
      return {
        code: "NETWORK_ERROR",
        detail: "Could not reach the server. Please check your connection.",
      }
    }

    return { code: "REQUEST_FAILED", detail: error.message || fallbackDetail }
  }

  if (error instanceof Error) {
    return { code: "UNKNOWN_ERROR", detail: error.message }
  }

  return { code: "UNKNOWN_ERROR", detail: fallbackDetail }
}
