// lib/errorHandler.ts

export interface ProcessedError {
  message: string;
  statusCode?: number;
  raw?: unknown;
}

/**
 * Standardized error handler for services, thunk calls, and API lifecycle listeners.
 */
export const handleServiceError = (error: unknown, context?: string): ProcessedError => {
  // Extract error message dynamically depending on shape
  let message = 'An unexpected error occurred. Please try again.';
  let statusCode: number | undefined = undefined;

  if (typeof error === 'object' && error !== null) {
    const err = error as Record<string, unknown>;

    // Handle RTK Query / Fetch baseQuery error shapes
    if (err.data && typeof err.data === 'object') {
      const data = err.data as Record<string, unknown>;
      if (typeof data.message === 'string') {
        message = data.message;
      } else if (typeof data.error === 'string') {
        message = data.error;
      }
      if (typeof err.status === 'number') {
        statusCode = err.status;
      } else if (typeof data.status_code === 'number') {
        statusCode = data.status_code;
      }
    } else if (typeof err.message === 'string') {
      message = err.message;
    }
  } else if (typeof error === 'string') {
    message = error;
  }

  // Only log detailed traces during development or server SSR
  if (process.env.NODE_ENV !== 'production') {
    console.error(`[Service Error${context ? ` - ${context}` : ''}]:`, {
      message,
      statusCode,
      raw: error,
    });
  }

  return { message, statusCode, raw: error };
};