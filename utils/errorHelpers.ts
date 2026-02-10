import { AxiosError } from "axios";

/**
 * Extracts a user-friendly error message from an API error.
 * Supports Axios errors, standard JavaScript errors, and custom message overrides.
 * 
 * @param error The caught error object
 * @param fallbackMessage Default message to return if none is found
 * @returns string
 */
export function getErrorMessage(error: unknown, fallbackMessage = "Ha ocurrido un error inesperado"): string {
  if (!error) return fallbackMessage;

  // Handle Axios Errors
  if (error instanceof AxiosError || (error as any).isAxiosError) {
    const axiosError = error as AxiosError<{ message?: string; error?: string }>;
    if (axiosError.response?.data) {
      if (axiosError.response.data.message) {
        return axiosError.response.data.message;
      }
      if (axiosError.response.data.error) {
        return axiosError.response.data.error;
      }
    }
  }

  // Handle standard JS errors
  if (error instanceof Error) {
    return error.message;
  }

  // Handle string errors
  if (typeof error === "string") {
    return error;
  }

  return fallbackMessage;
}
