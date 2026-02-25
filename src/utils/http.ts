import axios from "axios";

export function getAxiosErrorMessage(err: unknown, fallback = "Something went wrong") {
  if (axios.isAxiosError(err)) {
    const msg =
      (err.response?.data as { message?: string } | undefined)?.message ||
      err.message;
    return msg || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}