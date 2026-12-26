import axios from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  results?: T[];
}

export interface ApiErrorBody {
  success?: boolean;
  errorCode?: string;
  errorMessage?: string;
}

export function getApiErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError<ApiErrorBody>(err)) {
    return err.response?.data?.errorMessage || err.message || fallback;
  }
  return err instanceof Error ? err.message : fallback;
}
