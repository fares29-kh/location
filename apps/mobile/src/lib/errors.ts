/**
 * Error handling utilities
 */

import axios from 'axios';

/**
 * Extract a user-facing message from unknown errors (Axios / Zod / Error).
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      { message?: string; code?: string; error?: string } | undefined;
    if (typeof data?.message === 'string' && data.message.length > 0) {
      return data.message;
    }
    if (typeof data?.error === 'string' && data.error.length > 0) {
      return data.error;
    }
    if (error.response?.status === 401) {
      return 'Identifiant ou mot de passe incorrect.';
    }
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      return 'API injoignable. Sur téléphone, utilise l’IP du PC dans .env.local (pas localhost) et vérifie que l’API tourne.';
    }
    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }

  if (typeof error === 'string' && error.length > 0) {
    return error;
  }

  return 'Une erreur est survenue';
}
